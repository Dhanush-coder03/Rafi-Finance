import { Request, Response } from 'express';
import { z } from 'zod';
import mongoose from 'mongoose';
import { Loan, LoanStatus } from '../models/Loan';
import { Customer } from '../models/Customer';
import { Guarantor } from '../models/Guarantor';
import { Installment } from '../models/Installment';
import { Payment } from '../models/Payment';
import { Penalty } from '../models/Penalty';
import { CapitalTransaction } from '../models/CapitalTransaction';
import { Notification } from '../models/Notification';
import { calculateLoan } from '../services/loanCalculator';
import { generateId } from '../utils/idGenerator';
import { AuthRequest } from '../middleware/authMiddleware';
import { getDateRangeFilter } from '../utils/dateUtils';

const loanCreationSchema = z.object({
  customerId: z.string().min(1, 'Customer is required'),
  principalAmount: z.number().min(100, 'Principal must be at least ₹100'),
  interestType: z.enum(['FLAT', 'REDUCING_BALANCE', 'SIMPLE']),
  interestRate: z.number().min(0, 'Interest rate cannot be negative'),
  interestCalculationFrequency: z.enum(['Daily', 'Weekly', 'Monthly', 'Annual']).default('Annual'),
  durationMonths: z.number().min(1, 'Duration must be at least 1 month'),
  repaymentFrequency: z.enum(['DAILY', 'WEEKLY', 'MONTHLY', 'CUSTOM']).default('MONTHLY'),
  firstDueDate: z.string().min(1, 'First due date is required'),
  guarantorIds: z.array(z.string()).optional().default([]),
  purpose: z.string().optional(),
  notes: z.string().optional(),
  autoApprove: z.boolean().optional().default(false),
  disbursementMethod: z.enum(['CASH', 'BANK_TRANSFER', 'UPI']).default('CASH'),
});

export const previewLoanCalculation = async (req: Request, res: Response): Promise<void> => {
  const {
    principalAmount,
    interestType,
    interestRate,
    durationMonths,
    repaymentFrequency,
    firstDueDate,
    roundToWholeRupee,
  } = req.body;

  if (!principalAmount || !interestType || interestRate === undefined || !durationMonths) {
    res.status(400).json({ success: false, message: 'Missing required parameters for calculation' });
    return;
  }

  const result = calculateLoan({
    principalAmount: Number(principalAmount),
    interestType,
    interestRate: Number(interestRate),
    durationMonths: Number(durationMonths),
    repaymentFrequency: repaymentFrequency || 'MONTHLY',
    firstDueDate: firstDueDate ? new Date(firstDueDate) : new Date(),
    roundToWholeRupee: Boolean(roundToWholeRupee),
  });

  res.json({
    success: true,
    data: result,
  });
};

export const createLoan = async (req: AuthRequest, res: Response): Promise<void> => {
  const validated = loanCreationSchema.parse(req.body);

  const customer = await Customer.findOne({
    $or: [
      { _id: validated.customerId.match(/^[0-9a-fA-F]{24}$/) ? validated.customerId : null },
      { customerId: validated.customerId },
    ],
    isDeleted: false,
  });

  if (!customer) {
    res.status(404).json({ success: false, message: 'Customer not found' });
    return;
  }

  const firstDueDate = new Date(validated.firstDueDate);
  const calculation = calculateLoan({
    principalAmount: validated.principalAmount,
    interestType: validated.interestType,
    interestRate: validated.interestRate,
    durationMonths: validated.durationMonths,
    repaymentFrequency: validated.repaymentFrequency,
    firstDueDate,
  });

  const loanId = await generateId('LOAN');

  // Guarantors handling
  const validGuarantorObjectIds: mongoose.Types.ObjectId[] = [];
  if (validated.guarantorIds && validated.guarantorIds.length > 0) {
    const guarantors = await Guarantor.find({
      $or: [
        { _id: { $in: validated.guarantorIds.filter((id) => id.match(/^[0-9a-fA-F]{24}$/)) } },
        { guarantorId: { $in: validated.guarantorIds } },
      ],
      isDeleted: false,
    });
    for (const g of guarantors) {
      validGuarantorObjectIds.push(g._id as mongoose.Types.ObjectId);
    }
  }

  const initialStatus: LoanStatus = validated.autoApprove ? 'ACTIVE' : 'PENDING_APPROVAL';

  const loan = new Loan({
    loanId,
    customerId: customer._id,
    customerName: customer.fullName,
    customerMobile: customer.mobile,
    guarantorIds: validGuarantorObjectIds,
    issueDate: new Date(),
    principalAmount: validated.principalAmount,
    interestType: validated.interestType,
    interestRate: validated.interestRate,
    interestCalculationFrequency: validated.interestCalculationFrequency,
    durationMonths: validated.durationMonths,
    repaymentFrequency: validated.repaymentFrequency,
    firstDueDate,
    maturityDate: calculation.maturityDate,
    purpose: validated.purpose,
    notes: validated.notes,

    totalInterest: calculation.totalInterest,
    totalRepayment: calculation.totalRepayment,
    installmentAmount: calculation.installmentAmount,
    totalInstallments: calculation.totalInstallments,

    totalPrincipalPaid: 0,
    totalInterestPaid: 0,
    totalPenaltyPaid: 0,
    outstandingPrincipal: validated.principalAmount,
    outstandingInterest: calculation.totalInterest,
    outstandingPenalty: 0,
    outstandingTotal: calculation.totalRepayment,

    status: initialStatus,
    approvedBy: validated.autoApprove && req.admin ? req.admin._id : undefined,
    disbursedAt: validated.autoApprove ? new Date() : undefined,
    disbursementMethod: validated.disbursementMethod,
  });

  await loan.save();

  // Create Installments
  const installmentsToInsert = calculation.schedule.map((s) => ({
    loanId: loan._id,
    customerId: customer._id,
    installmentNumber: s.installmentNumber,
    dueDate: s.dueDate,
    principalDue: s.principalDue,
    interestDue: s.interestDue,
    totalDue: s.totalDue,
    principalPaid: 0,
    interestPaid: 0,
    penaltyDue: 0,
    penaltyPaid: 0,
    status: 'UNPAID',
    daysOverdue: 0,
  }));

  await Installment.insertMany(installmentsToInsert);

  // Link to guarantors
  if (validGuarantorObjectIds.length > 0) {
    await Guarantor.updateMany(
      { _id: { $in: validGuarantorObjectIds } },
      { $addToSet: { supportedLoans: loan._id } }
    );
  }

  // If auto-approved, record capital disbursement transaction
  if (validated.autoApprove) {
    const capId = await generateId('CAP');
    await CapitalTransaction.create({
      transactionId: capId,
      type: 'LOAN_DISBURSEMENT',
      amount: validated.principalAmount,
      date: new Date(),
      source: 'Loan Fund',
      referenceId: loan.loanId,
      paymentMethod: validated.disbursementMethod,
      description: `Disbursed Principal for Loan ${loan.loanId} to ${customer.fullName}`,
    });
  }

  // Notification
  await Notification.create({
    title: 'New Loan Created',
    message: `Loan ${loan.loanId} for ₹${validated.principalAmount.toLocaleString()} created for ${customer.fullName}`,
    type: 'NEW_LOAN',
    severity: 'info',
    link: `/loans/${loan._id}`,
  });

  res.status(201).json({
    success: true,
    message: `Loan ${loan.loanId} created successfully`,
    data: loan,
  });
};

export const getLoans = async (req: Request, res: Response): Promise<void> => {
  const page = parseInt(req.query.page as string, 10) || 1;
  const limit = parseInt(req.query.limit as string, 10) || 10;
  const search = (req.query.search as string || '').trim();
  const status = req.query.status as string;
  const dateFilter = req.query.dateFilter as string;
  const startDate = req.query.startDate as string;
  const endDate = req.query.endDate as string;
  const customerId = req.query.customerId as string;

  const query: any = { isDeleted: false };

  if (status && status !== 'ALL') {
    query.status = status;
  }

  if (customerId) {
    query.customerId = customerId;
  }

  if (dateFilter && dateFilter !== 'All') {
    const { start, end } = getDateRangeFilter(dateFilter, startDate, endDate);
    query.issueDate = { $gte: start, $lte: end };
  }

  if (search) {
    query.$or = [
      { loanId: { $regex: search, $options: 'i' } },
      { customerName: { $regex: search, $options: 'i' } },
      { customerMobile: { $regex: search, $options: 'i' } },
      { purpose: { $regex: search, $options: 'i' } },
    ];
  }

  const skip = (page - 1) * limit;
  const [loans, total] = await Promise.all([
    Loan.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Loan.countDocuments(query),
  ]);

  res.json({
    success: true,
    data: loans,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  });
};

export const getLoanById = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;

  const loan = await Loan.findOne({
    $or: [{ _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null }, { loanId: id }],
    isDeleted: false,
  })
    .populate('customerId')
    .populate('guarantorIds');

  if (!loan) {
    res.status(404).json({ success: false, message: 'Loan not found' });
    return;
  }

  const [installments, payments, penalties] = await Promise.all([
    Installment.find({ loanId: loan._id }).sort({ installmentNumber: 1 }).lean(),
    Payment.find({ loanId: loan._id, isReversed: false }).sort({ paymentDate: -1 }).lean(),
    Penalty.find({ loanId: loan._id }).sort({ installmentNumber: 1 }).lean(),
  ]);

  res.json({
    success: true,
    data: {
      ...loan.toObject(),
      installments,
      payments,
      penalties,
    },
  });
};

export const approveLoan = async (req: AuthRequest, res: Response): Promise<void> => {
  const { id } = req.params;
  const { disbursementMethod = 'CASH' } = req.body;

  const loan = await Loan.findOne({
    $or: [{ _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null }, { loanId: id }],
    isDeleted: false,
  });

  if (!loan) {
    res.status(404).json({ success: false, message: 'Loan not found' });
    return;
  }

  if (loan.status !== 'PENDING_APPROVAL') {
    res.status(400).json({
      success: false,
      message: `Cannot approve loan with current status: ${loan.status}`,
    });
    return;
  }

  loan.status = 'ACTIVE';
  loan.approvedBy = req.admin?._id;
  loan.disbursedAt = new Date();
  loan.disbursementMethod = disbursementMethod;
  await loan.save();

  // Create disbursement transaction
  const capId = await generateId('CAP');
  await CapitalTransaction.create({
    transactionId: capId,
    type: 'LOAN_DISBURSEMENT',
    amount: loan.principalAmount,
    date: new Date(),
    source: 'Loan Fund',
    referenceId: loan.loanId,
    paymentMethod: disbursementMethod,
    description: `Disbursed Principal for Loan ${loan.loanId} to ${loan.customerName}`,
  });

  res.json({
    success: true,
    message: `Loan ${loan.loanId} approved and disbursed successfully`,
    data: loan,
  });
};

export const updateLoanStatus = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  const { status } = req.body;

  const validStatuses: LoanStatus[] = [
    'PENDING_APPROVAL',
    'APPROVED',
    'ACTIVE',
    'OVERDUE',
    'PARTIALLY_PAID',
    'COMPLETED',
    'DEFAULTED',
    'CANCELLED',
  ];

  if (!validStatuses.includes(status)) {
    res.status(400).json({ success: false, message: 'Invalid status supplied' });
    return;
  }

  const loan = await Loan.findOne({
    $or: [{ _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null }, { loanId: id }],
    isDeleted: false,
  });

  if (!loan) {
    res.status(404).json({ success: false, message: 'Loan not found' });
    return;
  }

  loan.status = status;
  await loan.save();

  res.json({
    success: true,
    message: `Loan status changed to ${status}`,
    data: loan,
  });
};
