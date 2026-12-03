import React, { useState, useEffect } from 'react';
import { useOutletContext, Link } from 'react-router-dom';
import {
  Landmark,
  CreditCard,
  CheckCircle,
  Coins,
  AlertCircle,
  Clock,
  TrendingUp,
  TrendingDown,
  Users,
  Percent,
  PlusCircle,
  ArrowUpRight,
  ShieldAlert,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { StatCard } from '../components/animations/StatCard';
import { axiosClient } from '../api/axiosClient';

interface DashboardSummary {
  totalCapitalInvested: number;
  totalLoansDisbursed: number;
  totalPrincipalCollected: number;
  totalInterestCollected: number;
  totalPenaltyCollected: number;
  totalOutstandingPrincipal: number;
  totalOutstandingInterest: number;
  totalOutstandingAmount: number;
  totalActiveCustomers: number;
  totalActiveLoans: number;
  overdueLoans: number;
  totalNetProfit: number;
  totalOperatingExpenses: number;
  totalOtherIncome: number;
  totalCollections: number;
}

export const DashboardPage: React.FC = () => {
  const { dateFilter } = useOutletContext<{ dateFilter: string }>();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [charts, setCharts] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [sumRes, chartRes] = await Promise.all([
        axiosClient.get(`/dashboard/summary?dateFilter=${encodeURIComponent(dateFilter)}`),
        axiosClient.get(`/dashboard/charts`),
      ]);

      if (sumRes.data.success) {
        setSummary(sumRes.data.data);
      }
      if (chartRes.data.success) {
        setCharts(chartRes.data.data);
      }
    } catch (err) {
      console.error('[Dashboard Error]', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [dateFilter]);

  if (loading && !summary) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-10 bg-slate-800/60 rounded-xl w-64" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(12)].map((_, i) => (
            <div key={i} className="h-28 bg-slate-900/80 rounded-2xl border border-slate-800" />
          ))}
        </div>
      </div>
    );
  }

  const s = summary || {
    totalCapitalInvested: 0,
    totalLoansDisbursed: 0,
    totalPrincipalCollected: 0,
    totalInterestCollected: 0,
    totalPenaltyCollected: 0,
    totalOutstandingPrincipal: 0,
    totalOutstandingInterest: 0,
    totalOutstandingAmount: 0,
    totalActiveCustomers: 0,
    totalActiveLoans: 0,
    overdueLoans: 0,
    totalNetProfit: 0,
    totalOperatingExpenses: 0,
    totalOtherIncome: 0,
    totalCollections: 0,
  };

  return (
    <div className="space-y-8">
      {/* Top Banner & Quick Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight">
            Financial Command Center
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Real-time capital, loan balances, collections & net profit metrics
            {dateFilter !== 'All' && (
              <span className="ml-2 px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 font-semibold">
                Filter: {dateFilter}
              </span>
            )}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/loans/new"
            className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-md shadow-blue-600/20 transition-all"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Disburse New Loan</span>
          </Link>

          <Link
            to="/payments"
            className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-md shadow-emerald-600/20 transition-all"
          >
            <Coins className="w-4 h-4" />
            <span>Collect Payment</span>
          </Link>

          <Link
            to="/customers"
            className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-all"
          >
            <Users className="w-4 h-4" />
            <span>Add Customer</span>
          </Link>
        </div>
      </div>

      {/* 12 Required Financial Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* 1. Total Capital Invested */}
        <StatCard
          title="Total Capital Invested"
          value={s.totalCapitalInvested}
          prefix="₹"
          subtitle="Initial + Additional Equity"
          icon={Landmark}
          variant="blue"
          delay={0.02}
        />

        {/* 2. Total Loans Disbursed */}
        <StatCard
          title="Total Loans Disbursed"
          value={s.totalLoansDisbursed}
          prefix="₹"
          subtitle="Principal deployed in active loans"
          icon={CreditCard}
          variant="gold"
          delay={0.04}
        />

        {/* 3. Total Principal Collected */}
        <StatCard
          title="Total Principal Collected"
          value={s.totalPrincipalCollected}
          prefix="₹"
          subtitle="Capital recovered from borrowers"
          icon={CheckCircle}
          variant="emerald"
          delay={0.06}
        />

        {/* 4. Total Interest Collected */}
        <StatCard
          title="Total Interest Collected"
          value={s.totalInterestCollected}
          prefix="₹"
          subtitle="Realized interest income"
          icon={Percent}
          variant="emerald"
          delay={0.08}
        />

        {/* 5. Total Penalty Collected */}
        <StatCard
          title="Total Penalty Collected"
          value={s.totalPenaltyCollected}
          prefix="₹"
          subtitle="Realized late payment fee"
          icon={Clock}
          variant="gold"
          delay={0.1}
        />

        {/* 6. Total Outstanding Principal */}
        <StatCard
          title="Outstanding Principal"
          value={s.totalOutstandingPrincipal}
          prefix="₹"
          subtitle="Remaining principal receivable"
          icon={TrendingDown}
          variant="blue"
          delay={0.12}
        />

        {/* 7. Total Outstanding Interest */}
        <StatCard
          title="Outstanding Interest"
          value={s.totalOutstandingInterest}
          prefix="₹"
          subtitle="Projected uncollected interest"
          icon={TrendingUp}
          variant="gold"
          delay={0.14}
        />

        {/* 8. Total Outstanding Amount */}
        <StatCard
          title="Total Outstanding Amount"
          value={s.totalOutstandingAmount}
          prefix="₹"
          subtitle="Principal + Interest + Penalties"
          icon={Coins}
          variant="rose"
          delay={0.16}
        />

        {/* 9. Total Active Customers */}
        <StatCard
          title="Total Active Customers"
          value={s.totalActiveCustomers}
          subtitle="Verified borrower accounts"
          icon={Users}
          variant="blue"
          delay={0.18}
        />

        {/* 10. Total Active Loans */}
        <StatCard
          title="Total Active Loans"
          value={s.totalActiveLoans}
          subtitle="Ongoing repayment contracts"
          icon={CheckCircle}
          variant="emerald"
          delay={0.2}
        />

        {/* 11. Overdue Loans */}
        <StatCard
          title="Overdue Loans"
          value={s.overdueLoans}
          subtitle="Installments past grace period"
          icon={ShieldAlert}
          variant="rose"
          delay={0.22}
        />

        {/* 12. Total Net Profit */}
        <StatCard
          title="Total Net Profit"
          value={s.totalNetProfit}
          prefix="₹"
          subtitle="Interest + Penalties - Expenses"
          icon={TrendingUp}
          variant={s.totalNetProfit >= 0 ? 'emerald' : 'rose'}
          delay={0.24}
        />
      </div>

      {/* Analytics Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Collections Breakdown */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-white text-sm">Monthly Collections Breakdown</h3>
              <p className="text-[11px] text-slate-400">Principal vs Interest vs Penalties</p>
            </div>
            <span className="text-xs text-emerald-400 font-semibold font-mono">
              ₹{s.totalCollections.toLocaleString()} Total
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts?.monthlyCollections || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="month" stroke="#64748b" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                <Bar dataKey="principal" name="Principal" fill="#3b82f6" stackId="a" radius={[0, 0, 0, 0]} />
                <Bar dataKey="interest" name="Interest" fill="#10b981" stackId="a" radius={[0, 0, 0, 0]} />
                <Bar dataKey="penalty" name="Penalty" fill="#f59e0b" stackId="a" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Monthly Disbursements Trend */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-white text-sm">Monthly Loan Disbursements</h3>
              <p className="text-[11px] text-slate-400">Capital deployed across monthly cohorts</p>
            </div>
            <span className="text-xs text-blue-400 font-semibold font-mono">
              ₹{s.totalLoansDisbursed.toLocaleString()} Disbursed
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={charts?.monthlyDisbursements || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="disbursedGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.6} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" stroke="#64748b" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }}
                />
                <Area type="monotone" dataKey="disbursed" name="Disbursed (₹)" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#disbursedGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Profit and Loss Overview Trend */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-white text-sm">Profit & Loss Performance Trend</h3>
              <p className="text-[11px] text-slate-400">Realized Income vs Operating Expenses</p>
            </div>
            <span className={`text-xs font-semibold font-mono ${s.totalNetProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              ₹{s.totalNetProfit.toLocaleString()} Net P&L
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={charts?.profitTrend || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="profitGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.6} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" stroke="#64748b" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                <Area type="monotone" dataKey="interestIncome" name="Interest Income" stroke="#10b981" fill="url(#profitGrad)" strokeWidth={2} />
                <Area type="monotone" dataKey="expenses" name="Operating Expenses" stroke="#f43f5e" fill="#f43f5e15" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Loan Portfolio Status Distribution */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-white text-sm">Loan Portfolio Status</h3>
              <p className="text-[11px] text-slate-400">Distribution across active, completed, overdue</p>
            </div>
            <span className="text-xs text-amber-400 font-semibold font-mono">
              {s.totalActiveLoans} Active Loans
            </span>
          </div>

          <div className="h-64 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={charts?.loanStatusDistribution || []}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={85}
                  paddingAngle={5}
                  dataKey="value"
                  label={({ name, value }) => `${name}: ${value}`}
                >
                  {(charts?.loanStatusDistribution || []).map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
