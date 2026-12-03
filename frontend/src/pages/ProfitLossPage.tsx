import React, { useState, useEffect } from 'react';
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Printer,
  Calendar,
  ShieldAlert,
  Percent,
  CheckCircle,
} from 'lucide-react';
import { axiosClient } from '../api/axiosClient';

export const ProfitLossPage: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [timeFilter, setTimeFilter] = useState('All');

  const fetchProfitLoss = async () => {
    try {
      setLoading(true);
      const res = await axiosClient.get(`/profit-loss?dateFilter=${encodeURIComponent(timeFilter)}`);
      if (res.data.success) {
        setData(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfitLoss();
  }, [timeFilter]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center space-x-2.5">
            <BarChart3 className="w-6 h-6 text-emerald-400" />
            <span>Profit & Loss Statement</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Realized interest collections, fee revenue minus operating expenses (Strict Financial Accounting)
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <select
            value={timeFilter}
            onChange={(e) => setTimeFilter(e.target.value)}
            className="px-3 py-2 bg-slate-900 border border-slate-700 text-white rounded-xl text-xs font-medium focus:outline-none"
          >
            <option value="All">All Time</option>
            <option value="This Month">This Month</option>
            <option value="Last Month">Last Month</option>
            <option value="This Year">This Year</option>
          </select>

          <button
            onClick={handlePrint}
            className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Statement</span>
          </button>
        </div>
      </div>

      {/* Accounting Compliance Guidelines Pill Banner */}
      <div className="p-4 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-xs text-blue-300 flex flex-wrap items-center gap-3">
        <span className="font-bold flex items-center space-x-1 text-white">
          <ShieldAlert className="w-4 h-4 text-amber-400 mr-1" />
          Accounting Principles:
        </span>
        <span className="bg-slate-900/60 px-2 py-0.5 rounded-lg border border-slate-800">
          • Principal collections are capital recovery, NOT profit.
        </span>
        <span className="bg-slate-900/60 px-2 py-0.5 rounded-lg border border-slate-800">
          • Loan disbursements are asset exchanges, NOT operating expenses.
        </span>
        <span className="bg-slate-900/60 px-2 py-0.5 rounded-lg border border-slate-800">
          • Only realized collected interest constitutes operating revenue.
        </span>
      </div>

      {/* Main Net Profit Highlight Card */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-[#0c182c] border border-slate-800 shadow-2xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
          <div>
            <span className="text-xs uppercase font-bold text-amber-400 tracking-wider">
              Net Operating Profit ({timeFilter})
            </span>
            <span
              className={`text-3xl sm:text-4xl font-black font-mono mt-1 block ${
                data?.netOperatingProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              ₹{data?.netOperatingProfit?.toLocaleString() || 0}
            </span>
          </div>

          <div className="text-right text-xs">
            <span className="text-slate-500 block">Total Realized Revenue</span>
            <span className="font-mono font-bold text-white text-base">
              ₹{data?.totalGrossIncome?.toLocaleString() || 0}
            </span>
          </div>
        </div>

        {/* Breakdown Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
            <span className="text-slate-500 block text-[11px]">Interest Income Collected</span>
            <span className="text-lg font-bold text-emerald-400 font-mono mt-1 block">
              + ₹{data?.interestIncomeCollected?.toLocaleString() || 0}
            </span>
            <span className="text-[10px] text-slate-500 mt-0.5 block">From borrower repayments</span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
            <span className="text-slate-500 block text-[11px]">Penalties & Other Income</span>
            <span className="text-lg font-bold text-amber-400 font-mono mt-1 block">
              + ₹{((data?.penaltyIncomeCollected || 0) + (data?.otherBusinessIncome || 0)).toLocaleString()}
            </span>
            <span className="text-[10px] text-slate-500 mt-0.5 block">Late fees & miscellaneous</span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
            <span className="text-slate-500 block text-[11px]">Total Operating Expenses</span>
            <span className="text-lg font-bold text-rose-400 font-mono mt-1 block">
              - ₹{data?.totalOperatingExpenses?.toLocaleString() || 0}
            </span>
            <span className="text-[10px] text-slate-500 mt-0.5 block">Rent, electricity, salaries</span>
          </div>
        </div>
      </div>

      {/* Formal P&L Statement Table */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider">
          Audited Income & Expense Breakdown
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-900/80 text-slate-400 font-semibold uppercase tracking-wider text-[11px] border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Line Item</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4 text-right">Debit / Credit (INR)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-medium">
              <tr>
                <td className="py-3 px-4 font-semibold text-white">Interest Income Collected</td>
                <td className="py-3 px-4 text-slate-400">Operating Revenue</td>
                <td className="py-3 px-4 text-right font-mono font-bold text-emerald-400">
                  + ₹{data?.interestIncomeCollected?.toLocaleString() || 0}
                </td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-semibold text-white">Late Payment Penalties Collected</td>
                <td className="py-3 px-4 text-slate-400">Operating Revenue</td>
                <td className="py-3 px-4 text-right font-mono font-bold text-emerald-400">
                  + ₹{data?.penaltyIncomeCollected?.toLocaleString() || 0}
                </td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-semibold text-white">Other Business Income</td>
                <td className="py-3 px-4 text-slate-400">Ancillary Revenue</td>
                <td className="py-3 px-4 text-right font-mono font-bold text-emerald-400">
                  + ₹{data?.otherBusinessIncome?.toLocaleString() || 0}
                </td>
              </tr>

              {/* Expenses Breakdown */}
              {data?.expenseBreakdown?.map((exp: any) => (
                <tr key={exp.category}>
                  <td className="py-3 px-4 text-slate-300">
                    Expense: {exp.category.replace('_', ' ')}
                  </td>
                  <td className="py-3 px-4 text-slate-400">Operating Expenditure</td>
                  <td className="py-3 px-4 text-right font-mono font-bold text-rose-400">
                    - ₹{exp.amount?.toLocaleString() || 0}
                  </td>
                </tr>
              ))}

              {/* Net Operating Total */}
              <tr className="bg-slate-900/90 font-bold text-sm">
                <td colSpan={2} className="py-4 px-4 text-white">
                  NET OPERATING PROFIT / (LOSS)
                </td>
                <td
                  className={`py-4 px-4 text-right font-mono text-base ${
                    data?.netOperatingProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  ₹{data?.netOperatingProfit?.toLocaleString() || 0}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
