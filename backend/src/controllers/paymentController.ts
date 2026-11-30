import { Request, Response } from 'express';
import { z } from 'zod';
import { Payment } from '../models/Payment';
import { Loan } from '../models/Loan';
import { Customer } from '../models/Customer';
import { Installment } from '../models/Installment';
import { Penalty } from '../models/Penalty';
import { CapitalTransaction } from '../models/CapitalTransaction';
import { Notification } from '../models/Notification';
import { generateId } from '../utils/idGenerator';
import { roundToTwo } from '../utils/currency';
import { AuthRequest } from '../middleware/authMiddleware';
import { getDateRangeFilter } from '../utils/dateUtils';

const paymentSchema = z.object({
  loanId: z.string().min(1, 'Loan is required'),
  amountReceived: z.number().min(1, 'Payment amount must be greater than 0'),
  paymentDate: z.string().optional(),
  paymentMethod: z.enum(['CASH', 'UPI', 'BANK_TRANSFER', 'OTHER']).default('CASH'),
  transactionReference: z.string().optional(),
  remarks: z.string().optional(),
  collectedBy: z.string().optional(),
  manualBreakdown: z
    .object({
      principal: z.number().min(0),
      interest: z.number().min(0),
      penalty: z.number().min(0),
    })
    .optional(),
});

export const collectPayment = async (req: AuthRequest, res: Response): Promise<void> => {
  const validated = paymentSchema.parse(req.body);

  const loan = await Loan.findOne({
    $or: [
      { _id: validated.loanId.match(/^[0-9a-fA-F]{24}$/) ? validated.loanId : null },
      { loanId: validated.loanId },
    ],
    isDeleted: false,
  });

  if (!loan) {
    res.status(404).json({ success: false, message: 'Loan not found' });
    return;
  }

  if (loan.status === 'COMPLETED') {
    res.status(400).json({ success: false, message: 'Loan is already fully repaid' });
    return;
  }

  if (loan.status === 'CANCELLED' || loan.status === 'PENDING_APPROVAL') {
    res.status(400).json({ success: false, message: `Cannot accept payment for loan with status ${loan.status}` });
    return;
  }

  const customer = await Customer.findById(loan.customerId);
  const paymentDate = validated.paymentDate ? new Date(validated.paymentDate) : new Date();

  // Find all unpaid or partially paid installments in order
  const installments = await Installment.find({
    loanId: loan._id,
    status: { $in: ['UNPAID', 'PARTIALLY_PAID', 'OVERDUE'] },
  }).sort({ installmentNumber: 1 });

  // Find pending penalties
  const pendingPenalties = await Penalty.find({
    loanId: loan._id,
    status: { $in: ['PENDING', 'PARTIALLY_PAID'] },
  }).sort({ installmentNumber: 1 });

  let remainingToAllocate = validated.amountReceived;
  let penaltyPaidTotal = 0;
  let interestPaidTotal = 0;
  let principalPaidTotal = 0;

  if (validated.manualBreakdown) {
    // Admin specified explicit breakdown
    const { principal, interest, penalty } = validated.manualBreakdown;
    if (roundToTwo(principal + interest + penalty) !== roundToTwo(validated.amountReceived)) {
      res.status(400).json({
        success: false,
        message: 'Sum of principal, interest, and penalty must equal total amount received',
      });
      return;
    }
    principalPaidTotal = principal;
    interestPaidTotal = interest;
    penaltyPaidTotal = penalty;

    // Distribute across installments
    let pRem = principal;
    let iRem = interest;
    for (const inst of installments) {
      if (iRem > 0) {
        const iNeeded = Math.max(0, inst.interestDue - inst.interestPaid);
        const iPay = Math.min(iRem, iNeeded);
        inst.interestPaid = roundToTwo(inst.interestPaid + iPay);
        iRem = roundToTwo(iRem - iPay);
      }
      if (pRem > 0) {
        const pNeeded = Math.max(0, inst.principalDue - inst.principalPaid);
        const pPay = Math.min(pRem, pNeeded);
        inst.principalPaid = roundToTwo(inst.principalPaid + pPay);
        pRem = roundToTwo(pRem - pPay);
      }
      if (inst.principalPaid >= inst.principalDue && inst.interestPaid >= inst.interestDue) {
        inst.status = 'PAID';
        inst.paidAt = paymentDate;
      } else if (inst.principalPaid > 0 || inst.interestPaid > 0) {
        inst.status = 'PARTIALLY_PAID';
      }
      await inst.save();
    }
  } else {
    // Auto-allocation:
    // 1. Penalties first
    for (const pen of pendingPenalties) {
      if (remainingToAllocate <= 0) break;
      const penDue = Math.max(0, pen.penaltyAmount - pen.penaltyPaid - pen.penaltyWaived);
      const pay = Math.min(remainingToAllocate, penDue);
      pen.penaltyPaid = roundToTwo(pen.penaltyPaid + pay);
      penaltyPaidTotal = roundToTwo(penaltyPaidTotal + pay);
      remainingToAllocate = roundToTwo(remainingToAllocate - pay);

      if (pen.penaltyPaid + pen.penaltyWaived >= pen.penaltyAmount) {
        pen.status = 'PAID';
        pen.actualPaymentDate = paymentDate;
      } else {
        pen.status = 'PARTIALLY_PAID';
      }
      await pen.save();
    }

    // 2. Installments: pay interest then principal sequentially
    for (const inst of installments) {
      if (remainingToAllocate <= 0) break;

      // Interest component
      const interestNeeded = Math.max(0, inst.interestDue - inst.interestPaid);
      const interestPay = Math.min(remainingToAllocate, interestNeeded);
      inst.interestPaid = roundToTwo(inst.interestPaid + interestPay);
      interestPaidTotal = roundToTwo(interestPaidTotal + interestPay);
      remainingToAllocate = roundToTwo(remainingToAllocate - interestPay);

      // Principal component
      if (remainingToAllocate > 0) {
        const principalNeeded = Math.max(0, inst.principalDue - inst.principalPaid);
        const principalPay = Math.min(remainingToAllocate, principalNeeded);
        inst.principalPaid = roundToTwo(inst.principalPaid + principalPay);
        principalPaidTotal = roundToTwo(principalPaidTotal + principalPay);
        remainingToAllocate = roundToTwo(remainingToAllocate - principalPay);
      }

      if (inst.principalPaid >= inst.principalDue && inst.interestPaid >= inst.interestDue) {
        inst.status = 'PAID';
        inst.paidAt = paymentDate;
      } else if (inst.principalPaid > 0 || inst.interestPaid > 0) {
        inst.status = 'PARTIALLY_PAID';
      }
      await inst.save();
    }

    // If still surplus remains (advance overpayment beyond scheduled total), add to principal
    if (remainingToAllocate > 0) {
      principalPaidTotal = roundToTwo(principalPaidTotal + remainingToAllocate);
      remainingToAllocate = 0;
    }
  }

  // Update loan metrics
  loan.totalPrincipalPaid = roundToTwo(loan.totalPrincipalPaid + principalPaidTotal);
  loan.totalInterestPaid = roundToTwo(loan.totalInterestPaid + interestPaidTotal);
  loan.totalPenaltyPaid = roundToTwo(loan.totalPenaltyPaid + penaltyPaidTotal);

  loan.outstandingPrincipal = roundToTwo(Math.max(0, loan.principalAmount - loan.totalPrincipalPaid));
  loan.outstandingInterest = roundToTwo(Math.max(0, loan.totalInterest - loan.totalInterestPaid));
  loan.outstandingPenalty = roundToTwo(Math.max(0, loan.outstandingPenalty - penaltyPaidTotal));
  loan.outstandingTotal = roundToTwo(
    loan.outstandingPrincipal + loan.outstandingInterest + loan.outstandingPenalty
  );

  if (loan.outstandingPrincipal <= 0 && loan.outstandingInterest <= 0) {
    loan.status = 'COMPLETED';
    await Notification.create({
      title: 'Loan Completed',
      message: `Loan ${loan.loanId} for ${loan.customerName} has been fully paid off!`,
      type: 'LOAN_COMPLETED',
      severity: 'success',
      link: `/loans/${loan._id}`,
    });
  } else {
    loan.status = 'PARTIALLY_PAID';
  }

  await loan.save();

  // Create Payment record
  const paymentId = await generateId('PAY');
  const payment = new Payment({
    paymentId,
    loanId: loan._id,
    customerId: loan.customerId,
    paymentDate,
    amountReceived: validated.amountReceived,
    principalComponent: principalPaidTotal,
    interestComponent: interestPaidTotal,
    penaltyComponent: penaltyPaidTotal,
    paymentMethod: validated.paymentMethod,
    transactionReference: validated.transactionReference,
    collectedBy: validated.collectedBy || req.admin?.name || 'Admin',
    remarks: validated.remarks,
  });

  await payment.save();

  // Record Capital Transaction for Collections
  const capId = await generateId('CAP');
  await CapitalTransaction.create({
    transactionId: capId,
    type: 'LOAN_COLLECTION',
    amount: validated.amountReceived,
    date: paymentDate,
    source: 'Loan Repayment',
    referenceId: payment.paymentId,
    paymentMethod: validated.paymentMethod,
    description: `Collection for Loan ${loan.loanId} (Prin: ₹${principalPaidTotal}, Int: ₹${interestPaidTotal}, Pen: ₹${penaltyPaidTotal})`,
  });

  // Notification for payment
  await Notification.create({
    title: 'Payment Received',
    message: `Received ₹${validated.amountReceived.toLocaleString()} for Loan ${loan.loanId} (${loan.customerName})`,
    type: 'PAYMENT_RECEIVED',
    severity: 'success',
    link: `/payments/${payment._id}`,
  });

  res.status(201).json({
    success: true,
    message: `Payment of ₹${validated.amountReceived.toLocaleString()} recorded successfully`,
    data: {
      payment,
      loan: {
        loanId: loan.loanId,
        outstandingPrincipal: loan.outstandingPrincipal,
        outstandingInterest: loan.outstandingInterest,
        outstandingTotal: loan.outstandingTotal,
        status: loan.status,
      },
      customer: customer ? { fullName: customer.fullName, mobile: customer.mobile } : null,
    },
  });
};

export const getPayments = async (req: Request, res: Response): Promise<void> => {
  const page = parseInt(req.query.page as string, 10) || 1;
  const limit = parseInt(req.query.limit as string, 10) || 10;
  const loanId = req.query.loanId as string;
  const customerId = req.query.customerId as string;
  const paymentMethod = req.query.paymentMethod as string;
  const dateFilter = req.query.dateFilter as string;
  const startDate = req.query.startDate as string;
  const endDate = req.query.endDate as string;
  const search = (req.query.search as string || '').trim();

  const query: any = {};

  if (loanId) {
    const loan = await Loan.findOne({
      $or: [{ _id: loanId.match(/^[0-9a-fA-F]{24}$/) ? loanId : null }, { loanId }],
    });
    if (loan) query.loanId = loan._id;
  }

  if (customerId) {
    const customer = await Customer.findOne({
      $or: [{ _id: customerId.match(/^[0-9a-fA-F]{24}$/) ? customerId : null }, { customerId }],
    });
    if (customer) query.customerId = customer._id;
  }

  if (paymentMethod && paymentMethod !== 'ALL') {
    query.paymentMethod = paymentMethod;
  }

  if (dateFilter && dateFilter !== 'All') {
    const { start, end } = getDateRangeFilter(dateFilter, startDate, endDate);
    query.paymentDate = { $gte: start, $lte: end };
  }

  if (search) {
    query.$or = [
      { paymentId: { $regex: search, $options: 'i' } },
      { transactionReference: { $regex: search, $options: 'i' } },
      { remarks: { $regex: search, $options: 'i' } },
    ];
  }

  const skip = (page - 1) * limit;
  const [payments, total] = await Promise.all([
    Payment.find(query)
      .populate('loanId', 'loanId principalAmount customerName status')
      .populate('customerId', 'customerId fullName mobile')
      .sort({ paymentDate: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Payment.countDocuments(query),
  ]);

  res.json({
    success: true,
    data: payments,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  });
};

export const getPaymentById = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;

  const payment = await Payment.findOne({
    $or: [{ _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null }, { paymentId: id }],
  })
    .populate('loanId')
    .populate('customerId');

  if (!payment) {
    res.status(404).json({ success: false, message: 'Payment receipt not found' });
    return;
  }

  res.json({
    success: true,
    data: payment,
  });
};

export const reversePayment = async (req: AuthRequest, res: Response): Promise<void> => {
  const { id } = req.params;
  const { reason } = req.body;

  if (!reason || reason.trim().length < 5) {
    res.status(400).json({
      success: false,
      message: 'A mandatory reason of at least 5 characters is required for payment reversal',
    });
    return;
  }

  const payment = await Payment.findOne({
    $or: [{ _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null }, { paymentId: id }],
  });

  if (!payment) {
    res.status(404).json({ success: false, message: 'Payment record not found' });
    return;
  }

  if (payment.isReversed) {
    res.status(400).json({ success: false, message: 'This payment has already been reversed' });
    return;
  }

  const loan = await Loan.findById(payment.loanId);
  if (!loan) {
    res.status(404).json({ success: false, message: 'Associated loan not found' });
    return;
  }

  // Reverse loan balances
  loan.totalPrincipalPaid = roundToTwo(Math.max(0, loan.totalPrincipalPaid - payment.principalComponent));
  loan.totalInterestPaid = roundToTwo(Math.max(0, loan.totalInterestPaid - payment.interestComponent));
  loan.totalPenaltyPaid = roundToTwo(Math.max(0, loan.totalPenaltyPaid - payment.penaltyComponent));

  loan.outstandingPrincipal = roundToTwo(Math.max(0, loan.principalAmount - loan.totalPrincipalPaid));
  loan.outstandingInterest = roundToTwo(Math.max(0, loan.totalInterest - loan.totalInterestPaid));
  loan.outstandingTotal = roundToTwo(
    loan.outstandingPrincipal + loan.outstandingInterest + loan.outstandingPenalty
  );

  if (loan.status === 'COMPLETED') {
    loan.status = 'ACTIVE';
  }
  await loan.save();

  // Mark payment reversed
  payment.isReversed = true;
  payment.reversalReason = reason;
  payment.reversedAt = new Date();
  payment.reversedBy = req.admin?.name || req.admin?.username || 'Admin';
  await payment.save();

  // Create a compensatory Capital Transaction
  const capId = await generateId('CAP');
  await CapitalTransaction.create({
    transactionId: capId,
    type: 'CAPITAL_WITHDRAWAL',
    amount: payment.amountReceived,
    date: new Date(),
    source: 'Payment Reversal Correction',
    referenceId: payment.paymentId,
    paymentMethod: payment.paymentMethod,
    description: `Reversal of Payment ${payment.paymentId} (Reason: ${reason})`,
  });

  res.json({
    success: true,
    message: `Payment ${payment.paymentId} reversed successfully`,
    data: payment,
  });
};
