import React, { useState, useEffect } from 'react';
import {
  AlertTriangle,
  Clock,
  ShieldCheck,
  RefreshCw,
  Search,
  CheckCircle,
  X,
  Coins,
  FileText,
} from 'lucide-react';
import { axiosClient } from '../api/axiosClient';
import { toast } from '../components/ui/Toast';

export const PenaltyManagementPage: React.FC = () => {
  const [penalties, setPenalties] = useState<any[]>([]);
  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [scanning, setScanning] = useState(false);

  // Waiver Modal
  const [waiveTarget, setWaiveTarget] = useState<any | null>(null);
  const [waiverAmount, setWaiverAmount] = useState<number>(0);
  const [waiverReason, setWaiverReason] = useState<string>('');
  const [waiving, setWaiving] = useState(false);

  // Scan Config Modal
  const [isScanModalOpen, setIsScanModalOpen] = useState(false);
  const [penaltyType, setPenaltyType] = useState<'PER_DAY' | 'FIXED' | 'PERCENTAGE'>('PER_DAY');
  const [penaltyRate, setPenaltyRate] = useState(50);
  const [graceDays, setGraceDays] = useState(3);

  const fetchPenalties = async () => {
    try {
      setLoading(true);
      const [pRes, sRes] = await Promise.all([
        axiosClient.get('/penalties?limit=50'),
        axiosClient.get('/penalties/summary'),
      ]);
      if (pRes.data.success) {
        setPenalties(pRes.data.data);
      }
      if (sRes.data.success) {
        setSummary(sRes.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPenalties();
  }, []);

  const handleScanOverdue = async (e: React.FormEvent) => {
    e.preventDefault();
    setScanning(true);
    try {
      const res = await axiosClient.post('/penalties/scan', {
        penaltyType,
        penaltyRate: Number(penaltyRate),
        graceDays: Number(graceDays),
      });
      if (res.data.success) {
        toast.success('Overdue Scan Complete', `${res.data.data.penaltiesGenerated || 0} overdue penalties identified and logged.`);
        setIsScanModalOpen(false);
        fetchPenalties();
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Scanning overdue failed';
      toast.error('Scan Failed', msg);
    } finally {
      setScanning(false);
    }
  };

  const handleWaivePenalty = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!waiverReason || waiverReason.trim().length < 5) {
      toast.error('Audit Reason Required', 'Mandatory waiver audit reason of at least 5 characters is required');
      return;
    }

    setWaiving(true);
    try {
      const res = await axiosClient.post(`/penalties/${waiveTarget._id}/waive`, {
        waiverAmount: Number(waiverAmount),
        reason: waiverReason,
      });
      if (res.data.success) {
        toast.success('Penalty Waived', 'Penalty was waived and audit log updated.');
        setWaiveTarget(null);
        setWaiverReason('');
        fetchPenalties();
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Waiver failed';
      toast.error('Waiver Failed', msg);
    } finally {
      setWaiving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center space-x-2.5">
            <AlertTriangle className="w-6 h-6 text-amber-400" />
            <span>Late Payment & Penalty Management</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Detect overdue installments, calculate per-day / percentage fees, and administer authorized waivers
          </p>
        </div>

        <button
          onClick={() => setIsScanModalOpen(true)}
          className="flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-amber-500 to-rose-500 hover:from-amber-400 hover:to-rose-400 text-slate-950 font-bold shadow-lg shadow-amber-500/20 transition-all cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Scan Overdue Installments</span>
        </button>
      </div>

      {/* Summary Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-panel p-5 rounded-2xl border border-slate-800">
          <span className="text-xs text-slate-400 uppercase tracking-wide font-medium block">
            Total Overdue Principal & Int
          </span>
          <span className="text-xl font-bold text-rose-400 font-mono mt-1 block">
            ₹{summary?.totalOverdueAmount?.toLocaleString() || 0}
          </span>
          <span className="text-[11px] text-slate-500 mt-1 block">
            Across {summary?.numberOfOverdueInstallments || 0} installments
          </span>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-slate-800">
          <span className="text-xs text-slate-400 uppercase tracking-wide font-medium block">
            Total Penalties Assessed
          </span>
          <span className="text-xl font-bold text-amber-400 font-mono mt-1 block">
            ₹{summary?.totalPenaltyGenerated?.toLocaleString() || 0}
          </span>
          <span className="text-[11px] text-slate-500 mt-1 block">
            Cumulative late charges
          </span>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-slate-800">
          <span className="text-xs text-slate-400 uppercase tracking-wide font-medium block">
            Penalties Collected
          </span>
          <span className="text-xl font-bold text-emerald-400 font-mono mt-1 block">
            ₹{summary?.totalPenaltyCollected?.toLocaleString() || 0}
          </span>
          <span className="text-[11px] text-slate-500 mt-1 block">
            Realized penalty income
          </span>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-slate-800">
          <span className="text-xs text-slate-400 uppercase tracking-wide font-medium block">
            Overdue Borrowers
          </span>
          <span className="text-xl font-bold text-white font-mono mt-1 block">
            {summary?.numberOfOverdueCustomers || 0} Customers
          </span>
          <span className="text-[11px] text-slate-500 mt-1 block">
            Pending waiver or payment
          </span>
        </div>
      </div>

      {/* Penalty Table */}
      <div className="glass-panel rounded-2xl overflow-hidden border border-slate-800">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-900/80 text-slate-400 font-semibold uppercase tracking-wider text-[11px] border-b border-slate-800">
              <tr>
                <th className="py-3.5 px-4">Penalty ID</th>
                <th className="py-3.5 px-4">Loan ID</th>
                <th className="py-3.5 px-4">Borrower</th>
                <th className="py-3.5 px-4">Installment #</th>
                <th className="py-3.5 px-4">Due Date</th>
                <th className="py-3.5 px-4">Days Overdue</th>
                <th className="py-3.5 px-4">Penalty Fee</th>
                <th className="py-3.5 px-4">Collected</th>
                <th className="py-3.5 px-4">Waived</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-medium">
              {loading ? (
                <tr>
                  <td colSpan={11} className="py-12 text-center text-slate-500">
                    Loading penalties...
                  </td>
                </tr>
              ) : penalties.length === 0 ? (
                <tr>
                  <td colSpan={11} className="py-12 text-center text-slate-500">
                    No overdue penalties currently pending! All borrower payments are up to date.
                  </td>
                </tr>
              ) : (
                penalties.map((pen) => {
                  const pendingAmount = Math.max(0, pen.penaltyAmount - pen.penaltyPaid - pen.penaltyWaived);
                  return (
                    <tr key={pen._id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-amber-400">{pen.penaltyId}</td>
                      <td className="py-3.5 px-4 font-mono text-white">{pen.loanId?.loanId || 'N/A'}</td>
                      <td className="py-3.5 px-4 text-slate-200">{pen.customerId?.fullName || pen.loanId?.customerName || 'N/A'}</td>
                      <td className="py-3.5 px-4 font-mono font-bold">#{pen.installmentNumber}</td>
                      <td className="py-3.5 px-4 text-slate-400 font-mono">{new Date(pen.dueDate).toLocaleDateString()}</td>
                      <td className="py-3.5 px-4 font-bold text-rose-400 font-mono">{pen.daysLate} Days</td>
                      <td className="py-3.5 px-4 font-mono font-bold text-white">₹{pen.penaltyAmount.toLocaleString()}</td>
                      <td className="py-3.5 px-4 font-mono text-emerald-400">₹{pen.penaltyPaid.toLocaleString()}</td>
                      <td className="py-3.5 px-4 font-mono text-slate-400">₹{pen.penaltyWaived.toLocaleString()}</td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            pen.status === 'PAID'
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                              : pen.status === 'WAIVED'
                              ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                              : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                          }`}
                        >
                          {pen.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        {pendingAmount > 0 && (
                          <button
                            onClick={() => {
                              setWaiveTarget(pen);
                              setWaiverAmount(pendingAmount);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 font-semibold text-xs transition-colors"
                          >
                            Waive Fee
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Scan Config Modal */}
      {isScanModalOpen && (
        <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
          <div className="glass-panel w-full max-w-md p-5 sm:p-6 rounded-3xl border border-slate-700 shadow-2xl relative">
            <h3 className="text-base font-bold text-white mb-2 flex items-center space-x-2 text-amber-400">
              <RefreshCw className="w-5 h-5" />
              <span>Configure Overdue Scanner</span>
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              Scans all active installments past due date and assesses late penalties according to policy.
            </p>

            <form onSubmit={handleScanOverdue} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Penalty Calculation Model
                </label>
                <select
                  value={penaltyType}
                  onChange={(e) => setPenaltyType(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white font-medium"
                >
                  <option value="PER_DAY">Per-Day Penalty (₹ per day late)</option>
                  <option value="FIXED">Fixed Late Fee (₹ flat charge)</option>
                  <option value="PERCENTAGE">Percentage of Overdue Amount (% rate)</option>
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    Penalty Rate (₹ or %)
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={penaltyRate}
                    onChange={(e) => setPenaltyRate(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    Grace Period (Days)
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={graceDays}
                    onChange={(e) => setGraceDays(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsScanModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={scanning}
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold disabled:opacity-50"
                >
                  {scanning ? 'Scanning...' : 'Execute Overdue Scan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Waive Penalty Modal */}
      {waiveTarget && (
        <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
          <div className="glass-panel w-full max-w-md p-5 sm:p-6 rounded-3xl border border-slate-700 shadow-2xl relative">
            <h3 className="text-base font-bold text-white mb-2 flex items-center space-x-2 text-amber-400">
              <ShieldCheck className="w-5 h-5" />
              <span>Admin Waiver for Penalty {waiveTarget.penaltyId}</span>
            </h3>
            <p className="text-xs text-slate-300 mb-4">
              Authorize waiving late penalty fee for borrower with permanent audit trail.
            </p>

            <form onSubmit={handleWaivePenalty} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Waiver Amount (₹)
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={waiverAmount}
                  onChange={(e) => setWaiverAmount(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono font-bold"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Mandatory Audit Reason *
                </label>
                <textarea
                  required
                  rows={3}
                  value={waiverReason}
                  onChange={(e) => setWaiverReason(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
                  placeholder="e.g. Festival concession / Medical emergency documented / Prompt payment record"
                />
              </div>

              <div className="pt-2 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setWaiveTarget(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={waiving}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold disabled:opacity-50"
                >
                  {waiving ? 'Processing Waiver...' : 'Authorize Waiver'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
