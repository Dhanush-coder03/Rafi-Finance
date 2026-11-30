import { Request, Response } from 'express';
import { z } from 'zod';
import { CapitalTransaction, CapitalTransactionType } from '../models/CapitalTransaction';
import { generateId } from '../utils/idGenerator';
import { roundToTwo } from '../utils/currency';
import { getDateRangeFilter } from '../utils/dateUtils';

const capitalTransactionSchema = z.object({
  type: z.enum([
    'INITIAL_CAPITAL',
    'ADDITIONAL_CAPITAL',
    'CAPITAL_WITHDRAWAL',
    'OTHER_INCOME',
  ]),
  amount: z.number().min(1, 'Amount must be greater than 0'),
  date: z.string().optional(),
  source: z.string().min(2, 'Source is required (e.g., Partner Equity, Bank Loan, Investor)'),
  paymentMethod: z.enum(['CASH', 'BANK_TRANSFER', 'UPI', 'CHEQUE', 'OTHER']).default('BANK_TRANSFER'),
  description: z.string().min(3, 'Description is required'),
  notes: z.string().optional(),
});

export const addCapitalTransaction = async (req: Request, res: Response): Promise<void> => {
  const validated = capitalTransactionSchema.parse(req.body);
  const transactionId = await generateId('CAP');

  const transaction = new CapitalTransaction({
    ...validated,
    transactionId,
    date: validated.date ? new Date(validated.date) : new Date(),
  });

  await transaction.save();

  res.status(201).json({
    success: true,
    message: 'Capital transaction recorded successfully',
    data: transaction,
  });
};

export const getCapitalSummary = async (req: Request, res: Response): Promise<void> => {
  const dateFilter = req.query.dateFilter as string;
  const startDate = req.query.startDate as string;
  const endDate = req.query.endDate as string;

  const query: any = {};
  if (dateFilter && dateFilter !== 'All') {
    const { start, end } = getDateRangeFilter(dateFilter, startDate, endDate);
    query.date = { $gte: start, $lte: end };
  }

  const transactions = await CapitalTransaction.find(query).lean();

  let totalInitialCapital = 0;
  let totalAdditionalCapital = 0;
  let totalCapitalWithdrawals = 0;
  let totalLoanDisbursements = 0;
  let totalLoanCollections = 0;
  let totalBusinessExpenses = 0;
  let totalOtherIncome = 0;

  for (const t of transactions) {
    switch (t.type) {
      case 'INITIAL_CAPITAL':
        totalInitialCapital += t.amount;
        break;
      case 'ADDITIONAL_CAPITAL':
        totalAdditionalCapital += t.amount;
        break;
      case 'CAPITAL_WITHDRAWAL':
        totalCapitalWithdrawals += t.amount;
        break;
      case 'LOAN_DISBURSEMENT':
        totalLoanDisbursements += t.amount;
        break;
      case 'LOAN_COLLECTION':
        totalLoanCollections += t.amount;
        break;
      case 'BUSINESS_EXPENSE':
        totalBusinessExpenses += t.amount;
        break;
      case 'OTHER_INCOME':
        totalOtherIncome += t.amount;
        break;
    }
  }

  const totalCapitalIntroduced = roundToTwo(totalInitialCapital + totalAdditionalCapital);
  // Available Cash formula from spec:
  // Available Cash = Total Capital Introduced + Cash Collections + Other Income - Loan Disbursements - Expenses - Withdrawals
  const availableCash = roundToTwo(
    totalCapitalIntroduced +
      totalLoanCollections +
      totalOtherIncome -
      totalLoanDisbursements -
      totalBusinessExpenses -
      totalCapitalWithdrawals
  );

  res.json({
    success: true,
    data: {
      totalCapitalIntroduced,
      totalInitialCapital: roundToTwo(totalInitialCapital),
      totalAdditionalCapital: roundToTwo(totalAdditionalCapital),
      totalCapitalWithdrawals: roundToTwo(totalCapitalWithdrawals),
      totalLoanDisbursements: roundToTwo(totalLoanDisbursements),
      totalLoanCollections: roundToTwo(totalLoanCollections),
      totalBusinessExpenses: roundToTwo(totalBusinessExpenses),
      totalOtherIncome: roundToTwo(totalOtherIncome),
      availableCash,
    },
  });
};

export const getCapitalLedger = async (req: Request, res: Response): Promise<void> => {
  const page = parseInt(req.query.page as string, 10) || 1;
  const limit = parseInt(req.query.limit as string, 10) || 15;
  const type = req.query.type as string;
  const dateFilter = req.query.dateFilter as string;
  const startDate = req.query.startDate as string;
  const endDate = req.query.endDate as string;

  const query: any = {};
  if (type && type !== 'ALL') {
    query.type = type;
  }
  if (dateFilter && dateFilter !== 'All') {
    const { start, end } = getDateRangeFilter(dateFilter, startDate, endDate);
    query.date = { $gte: start, $lte: end };
  }

  const skip = (page - 1) * limit;
  const [transactions, total] = await Promise.all([
    CapitalTransaction.find(query).sort({ date: -1, createdAt: -1 }).skip(skip).limit(limit).lean(),
    CapitalTransaction.countDocuments(query),
  ]);

  res.json({
    success: true,
    data: transactions,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  });
};

export const deleteCapitalTransaction = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  const transaction = await CapitalTransaction.findOne({
    $or: [{ _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null }, { transactionId: id }],
  });

  if (!transaction) {
    res.status(404).json({ success: false, message: 'Capital transaction not found' });
    return;
  }

  // Prevent deleting automated loan transactions from the capital screen to preserve ledger integrity
  if (['LOAN_DISBURSEMENT', 'LOAN_COLLECTION'].includes(transaction.type)) {
    res.status(400).json({
      success: false,
      message: 'Automated loan disbursement or collection records cannot be directly deleted from capital ledger.',
    });
    return;
  }

  await CapitalTransaction.findByIdAndDelete(transaction._id);

  res.json({
    success: true,
    message: 'Capital transaction voided and deleted successfully',
  });
};
