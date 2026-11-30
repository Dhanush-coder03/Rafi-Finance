import { Request, Response } from 'express';
import * as XLSX from 'xlsx';
import { Customer } from '../models/Customer';
import { Loan } from '../models/Loan';
import { Payment } from '../models/Payment';
import { Penalty } from '../models/Penalty';
import { CapitalTransaction } from '../models/CapitalTransaction';
import { Expense } from '../models/Expense';
import { Guarantor } from '../models/Guarantor';
import { getDateRangeFilter } from '../utils/dateUtils';
import { roundToTwo } from '../utils/currency';

export const getReportData = async (req: Request, res: Response): Promise<void> => {
  const { type } = req.params;
  const dateFilter = (req.query.dateFilter as string) || 'All';
  const startDate = req.query.startDate as string;
  const endDate = req.query.endDate as string;
  const exportFormat = req.query.export as string; // 'excel' or undefined/json

  const { start, end } = getDateRangeFilter(dateFilter, startDate, endDate);
  const isDateFiltered = dateFilter !== 'All';

  let rows: any[] = [];
  let sheetName = 'Report';

  switch (type) {
    case 'customer': {
      sheetName = 'Customers';
      const customers = await Customer.find({ isDeleted: false }).sort({ createdAt: -1 }).lean();
      rows = customers.map((c) => ({
        'Customer ID': c.customerId,
        'Full Name': c.fullName,
        Mobile: c.mobile,
        City: c.city,
        State: c.state,
        Occupation: c.occupation || 'N/A',
        'Monthly Income (₹)': c.monthlyIncome || 0,
        Status: c.status,
        'Registered Date': new Date(c.createdAt).toLocaleDateString(),
      }));
      break;
    }

    case 'loan':
    case 'active-loan':
    case 'closed-loan': {
      sheetName = 'Loans';
      const query: any = { isDeleted: false };
      if (type === 'active-loan') query.status = { $in: ['ACTIVE', 'PARTIALLY_PAID', 'OVERDUE'] };
      if (type === 'closed-loan') query.status = 'COMPLETED';
      if (isDateFiltered) query.issueDate = { $gte: start, $lte: end };

      const loans = await Loan.find(query).sort({ issueDate: -1 }).lean();
      rows = loans.map((l) => ({
        'Loan ID': l.loanId,
        Customer: l.customerName,
        'Principal (₹)': l.principalAmount,
        'Interest Type': l.interestType,
        'Rate (%)': l.interestRate,
        'Total Repayment (₹)': l.totalRepayment,
        'Principal Paid (₹)': l.totalPrincipalPaid,
        'Interest Paid (₹)': l.totalInterestPaid,
        'Outstanding Total (₹)': l.outstandingTotal,
        Status: l.status,
        'Issue Date': new Date(l.issueDate).toLocaleDateString(),
        'Maturity Date': new Date(l.maturityDate).toLocaleDateString(),
      }));
      break;
    }

    case 'outstanding': {
      sheetName = 'Outstanding_Analysis';
      const loans = await Loan.find({
        isDeleted: false,
        status: { $in: ['ACTIVE', 'PARTIALLY_PAID', 'OVERDUE', 'APPROVED'] },
      })
        .sort({ outstandingTotal: -1 })
        .lean();

      rows = loans.map((l) => ({
        'Loan ID': l.loanId,
        Customer: l.customerName,
        Mobile: l.customerMobile,
        'Original Principal (₹)': l.principalAmount,
        'Outstanding Principal (₹)': l.outstandingPrincipal,
        'Outstanding Interest (₹)': l.outstandingInterest,
        'Outstanding Penalty (₹)': l.outstandingPenalty,
        'Total Outstanding (₹)': l.outstandingTotal,
        Status: l.status,
      }));
      break;
    }

    case 'overdue': {
      sheetName = 'Overdue_Report';
      const loans = await Loan.find({
        isDeleted: false,
        status: 'OVERDUE',
      }).lean();

      rows = loans.map((l) => ({
        'Loan ID': l.loanId,
        Customer: l.customerName,
        Mobile: l.customerMobile,
        'Outstanding Principal (₹)': l.outstandingPrincipal,
        'Outstanding Interest (₹)': l.outstandingInterest,
        'Pending Penalty (₹)': l.outstandingPenalty,
        'Total Overdue (₹)': l.outstandingTotal,
      }));
      break;
    }

    case 'collections':
    case 'interest-collections': {
      sheetName = 'Collections';
      const query: any = { isReversed: false };
      if (isDateFiltered) query.paymentDate = { $gte: start, $lte: end };

      const payments = await Payment.find(query)
        .populate('loanId', 'loanId customerName')
        .sort({ paymentDate: -1 })
        .lean();

      rows = payments.map((p: any) => ({
        'Payment ID': p.paymentId,
        'Loan ID': p.loanId?.loanId || 'N/A',
        Customer: p.loanId?.customerName || 'N/A',
        'Amount Received (₹)': p.amountReceived,
        'Principal Portion (₹)': p.principalComponent,
        'Interest Portion (₹)': p.interestComponent,
        'Penalty Portion (₹)': p.penaltyComponent,
        Method: p.paymentMethod,
        'Collected By': p.collectedBy,
        Date: new Date(p.paymentDate).toLocaleDateString(),
      }));
      break;
    }

    case 'penalty': {
      sheetName = 'Penalties';
      const penalties = await Penalty.find({})
        .populate('loanId', 'loanId customerName')
        .sort({ createdAt: -1 })
        .lean();

      rows = penalties.map((pen: any) => ({
        'Penalty ID': pen.penaltyId,
        'Loan ID': pen.loanId?.loanId || 'N/A',
        Customer: pen.loanId?.customerName || 'N/A',
        'Installment #': pen.installmentNumber,
        'Days Late': pen.daysLate,
        'Penalty Amount (₹)': pen.penaltyAmount,
        'Penalty Paid (₹)': pen.penaltyPaid,
        'Penalty Waived (₹)': pen.penaltyWaived,
        Status: pen.status,
        'Due Date': new Date(pen.dueDate).toLocaleDateString(),
      }));
      break;
    }

    case 'capital': {
      sheetName = 'Capital_Ledger';
      const query: any = {};
      if (isDateFiltered) query.date = { $gte: start, $lte: end };

      const transactions = await CapitalTransaction.find(query).sort({ date: -1 }).lean();
      rows = transactions.map((t) => ({
        'Transaction ID': t.transactionId,
        Type: t.type,
        'Amount (₹)': t.amount,
        Source: t.source,
        Method: t.paymentMethod,
        Description: t.description,
        Date: new Date(t.date).toLocaleDateString(),
      }));
      break;
    }

    case 'expense': {
      sheetName = 'Expenses';
      const query: any = {};
      if (isDateFiltered) query.date = { $gte: start, $lte: end };

      const expenses = await Expense.find(query).sort({ date: -1 }).lean();
      rows = expenses.map((e) => ({
        'Expense ID': e.expenseId,
        Category: e.category,
        'Amount (₹)': e.amount,
        Method: e.paymentMethod,
        Description: e.description,
        Date: new Date(e.date).toLocaleDateString(),
      }));
      break;
    }

    case 'guarantor': {
      sheetName = 'Guarantors';
      const guarantors = await Guarantor.find({ isDeleted: false }).sort({ createdAt: -1 }).lean();
      rows = guarantors.map((g) => ({
        'Guarantor ID': g.guarantorId,
        'Full Name': g.fullName,
        Relationship: g.relationship,
        Mobile: g.mobile,
        Address: g.address,
        'Loans Backed Count': g.supportedLoans?.length || 0,
      }));
      break;
    }

    default:
      res.status(400).json({ success: false, message: 'Invalid report type requested' });
      return;
  }

  // Handle Excel download
  if (exportFormat === 'excel') {
    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);

    const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="Rafi_Finance_${sheetName}_${new Date().toISOString().slice(0, 10)}.xlsx"`
    );
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.send(buffer);
    return;
  }

  res.json({
    success: true,
    data: rows,
    count: rows.length,
    reportType: type,
  });
};
