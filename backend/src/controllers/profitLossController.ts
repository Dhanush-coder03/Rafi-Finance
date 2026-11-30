import { Request, Response } from 'express';
import { Payment } from '../models/Payment';
import { Expense } from '../models/Expense';
import { CapitalTransaction } from '../models/CapitalTransaction';
import { roundToTwo } from '../utils/currency';
import { getDateRangeFilter } from '../utils/dateUtils';

export const getProfitLossStatement = async (req: Request, res: Response): Promise<void> => {
  const dateFilter = (req.query.dateFilter as string) || 'All';
  const startDate = req.query.startDate as string;
  const endDate = req.query.endDate as string;

  const { start, end } = getDateRangeFilter(dateFilter, startDate, endDate);
  const isFiltered = dateFilter !== 'All';

  // Realized Interest & Penalty Collections
  const paymentQuery: any = { isReversed: false };
  if (isFiltered) paymentQuery.paymentDate = { $gte: start, $lte: end };
  const payments = await Payment.find(paymentQuery).lean();

  let interestIncomeCollected = 0;
  let penaltyIncomeCollected = 0;
  for (const p of payments) {
    interestIncomeCollected += p.interestComponent || 0;
    penaltyIncomeCollected += p.penaltyComponent || 0;
  }

  // Other Business Income
  const otherIncomeQuery: any = { type: 'OTHER_INCOME' };
  if (isFiltered) otherIncomeQuery.date = { $gte: start, $lte: end };
  const otherIncomeTransactions = await CapitalTransaction.find(otherIncomeQuery).lean();
  const otherBusinessIncome = otherIncomeTransactions.reduce((sum, o) => sum + o.amount, 0);

  // Operating Expenses
  const expenseQuery: any = {};
  if (isFiltered) expenseQuery.date = { $gte: start, $lte: end };
  const expenses = await Expense.find(expenseQuery).lean();
  const totalOperatingExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);

  const totalGrossIncome = roundToTwo(
    interestIncomeCollected + penaltyIncomeCollected + otherBusinessIncome
  );
  const netOperatingProfit = roundToTwo(totalGrossIncome - totalOperatingExpenses);

  // Category breakdown for expenses
  const expenseBreakdown: Record<string, number> = {};
  for (const e of expenses) {
    expenseBreakdown[e.category] = (expenseBreakdown[e.category] || 0) + e.amount;
  }

  res.json({
    success: true,
    data: {
      interestIncomeCollected: roundToTwo(interestIncomeCollected),
      penaltyIncomeCollected: roundToTwo(penaltyIncomeCollected),
      otherBusinessIncome: roundToTwo(otherBusinessIncome),
      totalGrossIncome,
      totalOperatingExpenses: roundToTwo(totalOperatingExpenses),
      netOperatingProfit,
      expenseBreakdown: Object.entries(expenseBreakdown).map(([category, amount]) => ({
        category,
        amount: roundToTwo(amount),
      })),
      dateRange: {
        filter: dateFilter,
        start,
        end,
      },
    },
  });
};
