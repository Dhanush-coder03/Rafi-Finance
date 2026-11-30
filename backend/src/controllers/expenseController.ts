import { Request, Response } from 'express';
import { z } from 'zod';
import { Expense } from '../models/Expense';
import { CapitalTransaction } from '../models/CapitalTransaction';
import { generateId } from '../utils/idGenerator';
import { roundToTwo } from '../utils/currency';
import { getDateRangeFilter } from '../utils/dateUtils';
import { AuthRequest } from '../middleware/authMiddleware';

const expenseSchema = z.object({
  category: z.enum([
    'OFFICE_RENT',
    'EMPLOYEE_SALARY',
    'TRANSPORT',
    'ELECTRICITY',
    'MAINTENANCE',
    'OTHER_EXPENSES',
  ]),
  date: z.string().optional(),
  amount: z.number().min(1, 'Expense amount must be at least ₹1'),
  paymentMethod: z.enum(['CASH', 'UPI', 'BANK_TRANSFER', 'OTHER']).default('CASH'),
  description: z.string().min(3, 'Description is required'),
  notes: z.string().optional(),
});

export const createExpense = async (req: AuthRequest, res: Response): Promise<void> => {
  const validated = expenseSchema.parse(req.body);
  const expenseId = await generateId('EXP');
  const expenseDate = validated.date ? new Date(validated.date) : new Date();

  const expense = new Expense({
    ...validated,
    expenseId,
    date: expenseDate,
    supportingDocument: req.file ? `/uploads/${req.file.filename}` : undefined,
  });

  await expense.save();

  // Create corresponding Capital Transaction
  const capId = await generateId('CAP');
  await CapitalTransaction.create({
    transactionId: capId,
    type: 'BUSINESS_EXPENSE',
    amount: validated.amount,
    date: expenseDate,
    source: 'Operational Expense',
    referenceId: expense.expenseId,
    paymentMethod: validated.paymentMethod,
    description: `Expense [${validated.category}]: ${validated.description}`,
  });

  res.status(201).json({
    success: true,
    message: 'Expense recorded successfully',
    data: expense,
  });
};

export const getExpenses = async (req: Request, res: Response): Promise<void> => {
  const page = parseInt(req.query.page as string, 10) || 1;
  const limit = parseInt(req.query.limit as string, 10) || 10;
  const category = req.query.category as string;
  const dateFilter = req.query.dateFilter as string;
  const startDate = req.query.startDate as string;
  const endDate = req.query.endDate as string;
  const search = (req.query.search as string || '').trim();

  const query: any = {};
  if (category && category !== 'ALL') {
    query.category = category;
  }
  if (dateFilter && dateFilter !== 'All') {
    const { start, end } = getDateRangeFilter(dateFilter, startDate, endDate);
    query.date = { $gte: start, $lte: end };
  }
  if (search) {
    query.$or = [
      { expenseId: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
      { notes: { $regex: search, $options: 'i' } },
    ];
  }

  const skip = (page - 1) * limit;
  const [expenses, total] = await Promise.all([
    Expense.find(query).sort({ date: -1, createdAt: -1 }).skip(skip).limit(limit).lean(),
    Expense.countDocuments(query),
  ]);

  res.json({
    success: true,
    data: expenses,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  });
};

export const getExpenseSummary = async (req: Request, res: Response): Promise<void> => {
  const dateFilter = req.query.dateFilter as string;
  const startDate = req.query.startDate as string;
  const endDate = req.query.endDate as string;

  const query: any = {};
  if (dateFilter && dateFilter !== 'All') {
    const { start, end } = getDateRangeFilter(dateFilter, startDate, endDate);
    query.date = { $gte: start, $lte: end };
  }

  const expenses = await Expense.find(query).lean();
  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);

  const categoryMap: Record<string, number> = {};
  for (const e of expenses) {
    categoryMap[e.category] = (categoryMap[e.category] || 0) + e.amount;
  }

  const categoryBreakdown = Object.entries(categoryMap).map(([category, amount]) => ({
    category,
    amount: roundToTwo(amount),
    percentage: totalExpenses > 0 ? roundToTwo((amount / totalExpenses) * 100) : 0,
  }));

  res.json({
    success: true,
    data: {
      totalExpenses: roundToTwo(totalExpenses),
      categoryBreakdown,
      count: expenses.length,
    },
  });
};

export const deleteExpense = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  const expense = await Expense.findById(id);

  if (!expense) {
    res.status(404).json({ success: false, message: 'Expense not found' });
    return;
  }

  // Remove corresponding capital ledger transaction
  await CapitalTransaction.deleteMany({ referenceId: expense.expenseId });
  await Expense.findByIdAndDelete(id);

  res.json({
    success: true,
    message: 'Expense deleted successfully',
  });
};

export const updateExpense = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  const updateData = req.body;

  const expense = await Expense.findById(id);
  if (!expense) {
    res.status(404).json({ success: false, message: 'Expense not found' });
    return;
  }

  if (updateData.category) expense.category = updateData.category;
  if (updateData.amount !== undefined) expense.amount = Number(updateData.amount);
  if (updateData.paymentMethod) expense.paymentMethod = updateData.paymentMethod;
  if (updateData.description) expense.description = updateData.description;
  if (updateData.notes !== undefined) expense.notes = updateData.notes;
  if (updateData.date) expense.date = new Date(updateData.date);

  await expense.save();

  // Also synchronize corresponding capital transaction
  await CapitalTransaction.updateMany(
    { referenceId: expense.expenseId },
    {
      $set: {
        amount: expense.amount,
        date: expense.date,
        description: `Expense [${expense.category}]: ${expense.description}`,
        paymentMethod: expense.paymentMethod,
      },
    }
  );

  res.json({
    success: true,
    message: 'Expense updated successfully',
    data: expense,
  });
};
