import { Request, Response } from 'express';
import { Loan } from '../models/Loan';
import { Customer } from '../models/Customer';
import { Payment } from '../models/Payment';
import { CapitalTransaction } from '../models/CapitalTransaction';
import { Expense } from '../models/Expense';
import { Installment } from '../models/Installment';
import { Penalty } from '../models/Penalty';
import { roundToTwo } from '../utils/currency';
import { getDateRangeFilter } from '../utils/dateUtils';

export const getDashboardSummary = async (req: Request, res: Response): Promise<void> => {
  const dateFilter = (req.query.dateFilter as string) || 'All';
  const startDate = req.query.startDate as string;
  const endDate = req.query.endDate as string;

  const { start, end } = getDateRangeFilter(dateFilter, startDate, endDate);
  const isFiltered = dateFilter !== 'All';

  // 1. Total Capital Invested
  const capitalQuery: any = {
    type: { $in: ['INITIAL_CAPITAL', 'ADDITIONAL_CAPITAL'] },
  };
  if (isFiltered) capitalQuery.date = { $gte: start, $lte: end };
  const capitalRecords = await CapitalTransaction.find(capitalQuery).lean();
  const totalCapitalInvested = capitalRecords.reduce((sum, c) => sum + c.amount, 0);

  // 2. Total Loans Disbursed
  const loanQuery: any = {
    isDeleted: false,
    status: { $nin: ['CANCELLED', 'PENDING_APPROVAL'] },
  };
  if (isFiltered) loanQuery.issueDate = { $gte: start, $lte: end };
  const disbursedLoans = await Loan.find(loanQuery).lean();
  const totalLoansDisbursed = disbursedLoans.reduce((sum, l) => sum + l.principalAmount, 0);

  // 3, 4, 5. Collections (Principal, Interest, Penalty)
  const paymentQuery: any = { isReversed: false };
  if (isFiltered) paymentQuery.paymentDate = { $gte: start, $lte: end };
  const payments = await Payment.find(paymentQuery).lean();

  let totalPrincipalCollected = 0;
  let totalInterestCollected = 0;
  let totalPenaltyCollected = 0;

  for (const p of payments) {
    totalPrincipalCollected += p.principalComponent || 0;
    totalInterestCollected += p.interestComponent || 0;
    totalPenaltyCollected += p.penaltyComponent || 0;
  }

  // 6, 7, 8. Outstanding (Principal, Interest, Total)
  // Outstanding reflects current portfolio balance
  const activeLoans = await Loan.find({
    isDeleted: false,
    status: { $in: ['ACTIVE', 'PARTIALLY_PAID', 'OVERDUE', 'APPROVED'] },
  }).lean();

  let totalOutstandingPrincipal = 0;
  let totalOutstandingInterest = 0;
  let totalOutstandingAmount = 0;

  for (const l of activeLoans) {
    totalOutstandingPrincipal += l.outstandingPrincipal || 0;
    totalOutstandingInterest += l.outstandingInterest || 0;
    totalOutstandingAmount += l.outstandingTotal || 0;
  }

  // 9. Total Active Customers
  const totalActiveCustomers = await Customer.countDocuments({
    isDeleted: false,
    status: 'active',
  });

  // 10. Total Active Loans
  const totalActiveLoans = activeLoans.length;

  // 11. Overdue Loans
  const overdueLoansCount = activeLoans.filter((l) => l.status === 'OVERDUE').length;

  // 12. Operating Expenses & Other Income for Net Profit
  const expenseQuery: any = {};
  if (isFiltered) expenseQuery.date = { $gte: start, $lte: end };
  const expenses = await Expense.find(expenseQuery).lean();
  const totalOperatingExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);

  const otherIncomeQuery: any = { type: 'OTHER_INCOME' };
  if (isFiltered) otherIncomeQuery.date = { $gte: start, $lte: end };
  const otherIncomes = await CapitalTransaction.find(otherIncomeQuery).lean();
  const totalOtherIncome = otherIncomes.reduce((sum, o) => sum + o.amount, 0);

  // Net Operating Profit = Interest Collected + Penalty Collected + Other Income - Operating Expenses
  const totalNetProfit = roundToTwo(
    totalInterestCollected + totalPenaltyCollected + totalOtherIncome - totalOperatingExpenses
  );

  res.json({
    success: true,
    data: {
      totalCapitalInvested: roundToTwo(totalCapitalInvested),
      totalLoansDisbursed: roundToTwo(totalLoansDisbursed),
      totalPrincipalCollected: roundToTwo(totalPrincipalCollected),
      totalInterestCollected: roundToTwo(totalInterestCollected),
      totalPenaltyCollected: roundToTwo(totalPenaltyCollected),
      totalOutstandingPrincipal: roundToTwo(totalOutstandingPrincipal),
      totalOutstandingInterest: roundToTwo(totalOutstandingInterest),
      totalOutstandingAmount: roundToTwo(totalOutstandingAmount),
      totalActiveCustomers,
      totalActiveLoans,
      overdueLoans: overdueLoansCount,
      totalNetProfit,
      // Supplemental metrics
      totalOperatingExpenses: roundToTwo(totalOperatingExpenses),
      totalOtherIncome: roundToTwo(totalOtherIncome),
      totalCollections: roundToTwo(
        totalPrincipalCollected + totalInterestCollected + totalPenaltyCollected
      ),
    },
  });
};

export const getDashboardCharts = async (req: Request, res: Response): Promise<void> => {
  const monthsBack = 6;
  const now = new Date();
  const monthLabels: string[] = [];
  const monthDates: { start: Date; end: Date; label: string }[] = [];

  for (let i = monthsBack - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const label = d.toLocaleString('en-US', { month: 'short', year: '2-digit' });
    const start = new Date(d.getFullYear(), d.getMonth(), 1, 0, 0, 0, 0);
    const end = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59, 999);
    monthDates.push({ start, end, label });
    monthLabels.push(label);
  }

  // Monthly disbursements & collections
  const monthlyDisbursements: any[] = [];
  const monthlyCollections: any[] = [];
  const profitTrend: any[] = [];

  for (const m of monthDates) {
    const [loans, payments, expenses, otherIncomes] = await Promise.all([
      Loan.find({
        isDeleted: false,
        status: { $nin: ['CANCELLED', 'PENDING_APPROVAL'] },
        issueDate: { $gte: m.start, $lte: m.end },
      }).lean(),
      Payment.find({
        isReversed: false,
        paymentDate: { $gte: m.start, $lte: m.end },
      }).lean(),
      Expense.find({
        date: { $gte: m.start, $lte: m.end },
      }).lean(),
      CapitalTransaction.find({
        type: 'OTHER_INCOME',
        date: { $gte: m.start, $lte: m.end },
      }).lean(),
    ]);

    const disbursed = loans.reduce((sum, l) => sum + l.principalAmount, 0);
    const principalCol = payments.reduce((sum, p) => sum + (p.principalComponent || 0), 0);
    const interestCol = payments.reduce((sum, p) => sum + (p.interestComponent || 0), 0);
    const penaltyCol = payments.reduce((sum, p) => sum + (p.penaltyComponent || 0), 0);
    const exp = expenses.reduce((sum, e) => sum + e.amount, 0);
    const otherInc = otherIncomes.reduce((sum, o) => sum + o.amount, 0);

    const netProfit = roundToTwo(interestCol + penaltyCol + otherInc - exp);

    monthlyDisbursements.push({
      month: m.label,
      disbursed: roundToTwo(disbursed),
      count: loans.length,
    });

    monthlyCollections.push({
      month: m.label,
      principal: roundToTwo(principalCol),
      interest: roundToTwo(interestCol),
      penalty: roundToTwo(penaltyCol),
      total: roundToTwo(principalCol + interestCol + penaltyCol),
    });

    profitTrend.push({
      month: m.label,
      interestIncome: roundToTwo(interestCol),
      penaltyIncome: roundToTwo(penaltyCol),
      expenses: roundToTwo(exp),
      netProfit,
    });
  }

  // Active vs Closed vs Overdue
  const [activeCount, completedCount, overdueCount, pendingCount] = await Promise.all([
    Loan.countDocuments({ status: { $in: ['ACTIVE', 'PARTIALLY_PAID'] }, isDeleted: false }),
    Loan.countDocuments({ status: 'COMPLETED', isDeleted: false }),
    Loan.countDocuments({ status: 'OVERDUE', isDeleted: false }),
    Loan.countDocuments({ status: 'PENDING_APPROVAL', isDeleted: false }),
  ]);

  const loanStatusDistribution = [
    { name: 'Active', value: activeCount, color: '#3b82f6' },
    { name: 'Completed', value: completedCount, color: '#10b981' },
    { name: 'Overdue', value: overdueCount, color: '#ef4444' },
    { name: 'Pending', value: pendingCount, color: '#f59e0b' },
  ];

  res.json({
    success: true,
    data: {
      monthlyDisbursements,
      monthlyCollections,
      profitTrend,
      loanStatusDistribution,
    },
  });
};
