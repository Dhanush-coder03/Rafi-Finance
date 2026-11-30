import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  CreditCard,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  AlertCircle,
  Receipt,
  User,
  Shield,
  Coins,
} from 'lucide-react';
import { axiosClient } from '../api/axiosClient';
import { toast } from '../components/ui/Toast';

export const LoanDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [loan, setLoan] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchLoanDetails = async () => {
    try {
      setLoading(true);
      const res = await axiosClient.get(`/loans/${id}`);
      if (res.data.success) {
        setLoan(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLoanDetails();
  }, [id]);

  const handleApprove = async () => {
    if (!window.confirm('Are you sure you want to approve and disburse this loan?')) return;
    try {
      setActionLoading(true);
      const res = await axiosClient.post(`/loans/${id}/approve`);
      if (res.data.success) {
        toast.success('Loan Approved', 'Funds disbursed and schedule activated!');
        fetchLoanDetails();
      }
    } catch (err: any) {
      toast.error('Approval Failed', err.response?.data?.message || 'Approval failed');
    } finally {
      setActionLoading(false);
    }
  };

  const handleStatusChange = async (newStatus: string) => {
    if (!window.confirm(`Are you sure you want to mark this loan as ${newStatus}?`)) return;
    try {
      setActionLoading(true);
      const res = await axiosClient.patch(`/loans/${id}/status`, { status: newStatus });
      if (res.data.success) {
        toast.success('Loan Status Updated', `Loan status changed to ${newStatus}`);
        fetchLoanDetails();
      }
    } catch (err: any) {
      toast.error('Update Failed', err.response?.data?.message || 'Status update failed');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading || !loan) {
    return (
      <div className="py-12 text-center text-slate-500 animate-pulse text-sm">
        Loading loan schedule & contract data...
      </div>
    );
  }

  const totalPaid = (loan.totalPrincipalPaid || 0) + (loan.totalInterestPaid || 0);
  const repaymentProgress =
    loan.totalRepayment > 0 ? Math.min(100, Math.round((totalPaid / loan.totalRepayment) * 100)) : 0;

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <Link
          to="/loans"
          className="inline-flex items-center space-x-1.5 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Loan Portfolio</span>
        </Link>

        <div className="flex items-center space-x-3">
          {loan.status === 'PENDING_APPROVAL' && (
            <>
              <button
                onClick={handleApprove}
                disabled={actionLoading}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition-colors cursor-pointer"
              >
                {actionLoading ? 'Approving...' : 'Approve & Disburse Funds'}
              </button>
              <button
                onClick={() => handleStatusChange('CANCELLED')}
                disabled={actionLoading}
                className="px-3 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors cursor-pointer"
              >
                Cancel
              </button>
            </>
          )}

          {['ACTIVE', 'OVERDUE', 'PARTIALLY_PAID'].includes(loan.status) && (
            <>
              <button
                onClick={() => handleStatusChange('COMPLETED')}
                disabled={actionLoading}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 transition-colors cursor-pointer"
              >
                Mark Completed
              </button>
              <button
                onClick={() => handleStatusChange('DEFAULTED')}
                disabled={actionLoading}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 border border-rose-500/30 transition-colors cursor-pointer"
              >
                Mark Defaulted
              </button>
            </>
          )}

          <Link
            to="/payments"
            state={{ defaultLoanId: loan.loanId }}
            className="flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white transition-colors"
          >
            <Coins className="w-4 h-4" />
            <span>Collect Installment</span>
          </Link>
        </div>
      </div>

      {/* Main Loan Header Banner */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-800/80">
          <div>
            <div className="flex items-center space-x-3">
              <span className="font-mono text-xl font-black text-amber-400">{loan.loanId}</span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-blue-500/10 text-blue-400 border border-blue-500/20">
                {loan.status}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1 flex items-center space-x-2">
              <User className="w-3.5 h-3.5 text-slate-500" />
              <span>Borrower: <Link to={`/customers/${loan.customerId?._id}`} className="text-white hover:underline font-semibold">{loan.customerName}</Link> ({loan.customerMobile})</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs font-mono">
            <div>
              <span className="text-slate-500 block text-[10px] uppercase">Interest Model</span>
              <span className="font-semibold text-white">{loan.interestType} ({loan.interestRate}% p.a.)</span>
            </div>
            <div>
              <span className="text-slate-500 block text-[10px] uppercase">Maturity Date</span>
              <span className="font-semibold text-white">{new Date(loan.maturityDate).toLocaleDateString()}</span>
            </div>
          </div>
        </div>

        {/* Repayment Progress Bar */}
        <div>
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="text-slate-400 font-medium">Repayment Progress: {repaymentProgress}%</span>
            <span className="font-mono font-bold text-white">
              ₹{totalPaid.toLocaleString()} paid of ₹{Math.round(loan.totalRepayment).toLocaleString()}
            </span>
          </div>
          <div className="w-full h-3 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
            <div
              className="h-full bg-gradient-to-r from-blue-500 via-teal-400 to-emerald-400 rounded-full transition-all duration-500"
              style={{ width: `${repaymentProgress}%` }}
            />
          </div>
        </div>

        {/* Financial Metric Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800">
            <span className="text-slate-500 block text-[11px]">Disbursed Principal</span>
            <span className="text-base font-bold text-white font-mono mt-0.5 block">
              ₹{loan.principalAmount.toLocaleString()}
            </span>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800">
            <span className="text-slate-500 block text-[11px]">Principal Paid</span>
            <span className="text-base font-bold text-emerald-400 font-mono mt-0.5 block">
              ₹{loan.totalPrincipalPaid.toLocaleString()}
            </span>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800">
            <span className="text-slate-500 block text-[11px]">Interest Paid</span>
            <span className="text-base font-bold text-teal-400 font-mono mt-0.5 block">
              ₹{loan.totalInterestPaid.toLocaleString()}
            </span>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800">
            <span className="text-slate-500 block text-[11px]">Outstanding Total</span>
            <span className="text-base font-bold text-rose-400 font-mono mt-0.5 block">
              ₹{Math.round(loan.outstandingTotal).toLocaleString()}
            </span>
          </div>
        </div>
      </div>

      {/* Repayment Schedule Amortization Table */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center space-x-2">
            <Calendar className="w-4 h-4 text-blue-400" />
            <span>Repayment Schedule ({loan.installments?.length || 0} Installments)</span>
          </h3>
          <span className="text-xs text-slate-400 font-mono">
            EMI: ₹{Math.round(loan.installmentAmount).toLocaleString()} / {loan.repaymentFrequency?.toLowerCase()}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-900/80 text-slate-400 font-semibold uppercase tracking-wider text-[10px] border-b border-slate-800">
              <tr>
                <th className="py-3 px-3">#</th>
                <th className="py-3 px-3">Due Date</th>
                <th className="py-3 px-3">Principal Due</th>
                <th className="py-3 px-3">Interest Due</th>
                <th className="py-3 px-3">Total Due</th>
                <th className="py-3 px-3">Principal Paid</th>
                <th className="py-3 px-3">Interest Paid</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3">Paid Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-medium">
              {loan.installments?.map((inst: any) => {
                const isPaid = inst.status === 'PAID';
                const isOverdue = inst.status === 'OVERDUE';
                return (
                  <tr
                    key={inst._id}
                    className={`hover:bg-slate-800/30 transition-colors ${
                      isOverdue ? 'bg-rose-500/5' : ''
                    }`}
                  >
                    <td className="py-3 px-3 font-mono font-bold text-amber-400">
                      {inst.installmentNumber}
                    </td>
                    <td className="py-3 px-3 text-slate-300 font-mono">
                      {new Date(inst.dueDate).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-3 font-mono">₹{Math.round(inst.principalDue).toLocaleString()}</td>
                    <td className="py-3 px-3 font-mono text-emerald-400">₹{Math.round(inst.interestDue).toLocaleString()}</td>
                    <td className="py-3 px-3 font-mono font-bold text-white">₹{Math.round(inst.totalDue).toLocaleString()}</td>
                    <td className="py-3 px-3 font-mono text-slate-300">₹{Math.round(inst.principalPaid).toLocaleString()}</td>
                    <td className="py-3 px-3 font-mono text-teal-400">₹{Math.round(inst.interestPaid).toLocaleString()}</td>
                    <td className="py-3 px-3">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          isPaid
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : isOverdue
                            ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                            : 'bg-slate-800 text-slate-400 border border-slate-700'
                        }`}
                      >
                        {inst.status}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-mono text-slate-400">
                      {inst.paidAt ? new Date(inst.paidAt).toLocaleDateString() : '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Payment Transactions History */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center space-x-2">
          <Receipt className="w-4 h-4 text-emerald-400" />
          <span>Payment Receipts History ({loan.payments?.length || 0})</span>
        </h3>

        {loan.payments?.length === 0 ? (
          <p className="text-xs text-slate-500 py-3">No payments received for this loan yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-900/80 text-slate-400 font-semibold uppercase tracking-wider text-[10px] border-b border-slate-800">
                <tr>
                  <th className="py-3 px-3">Payment ID</th>
                  <th className="py-3 px-3">Payment Date</th>
                  <th className="py-3 px-3">Amount Received</th>
                  <th className="py-3 px-3">Principal Portion</th>
                  <th className="py-3 px-3">Interest Portion</th>
                  <th className="py-3 px-3">Method</th>
                  <th className="py-3 px-3">Reference</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-medium">
                {loan.payments?.map((p: any) => (
                  <tr key={p._id} className="hover:bg-slate-800/30">
                    <td className="py-3 px-3 font-mono font-bold text-amber-400">{p.paymentId}</td>
                    <td className="py-3 px-3 font-mono text-slate-300">{new Date(p.paymentDate).toLocaleDateString()}</td>
                    <td className="py-3 px-3 font-bold text-emerald-400 font-mono">₹{p.amountReceived.toLocaleString()}</td>
                    <td className="py-3 px-3 font-mono text-slate-300">₹{p.principalComponent.toLocaleString()}</td>
                    <td className="py-3 px-3 font-mono text-teal-400">₹{p.interestComponent.toLocaleString()}</td>
                    <td className="py-3 px-3 uppercase text-[10px] font-mono">{p.paymentMethod}</td>
                    <td className="py-3 px-3 text-slate-400 truncate max-w-xs">{p.transactionReference || 'N/A'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
