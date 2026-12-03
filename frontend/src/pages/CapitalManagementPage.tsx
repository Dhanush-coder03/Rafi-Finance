import React, { useState, useEffect } from 'react';
import {
  Landmark,
  Plus,
  ArrowUpRight,
  ArrowDownLeft,
  Coins,
  CreditCard,
  TrendingDown,
  X,
  FileText,
  Trash2,
} from 'lucide-react';
import { axiosClient } from '../api/axiosClient';
import { toast } from '../components/ui/Toast';

export const CapitalManagementPage: React.FC = () => {
  const [summary, setSummary] = useState<any>(null);
  const [ledger, setLedger] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState<{
    type: string;
    amount: number | '';
    source: string;
    paymentMethod: string;
    description: string;
  }>({
    type: 'ADDITIONAL_CAPITAL',
    amount: '',
    source: '',
    paymentMethod: 'BANK_TRANSFER',
    description: '',
  });

  const fetchCapitalData = async () => {
    try {
      setLoading(true);
      const [sumRes, ledRes] = await Promise.all([
        axiosClient.get('/capital/summary'),
        axiosClient.get('/capital/ledger?limit=50'),
      ]);
      if (sumRes.data.success) {
        setSummary(sumRes.data.data);
      }
      if (ledRes.data.success) {
        setLedger(ledRes.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCapitalData();
  }, []);

  const handleDeleteCapital = async (id: string, txId: string) => {
    if (!window.confirm(`Are you sure you want to void capital transaction "${txId}"?`)) return;
    try {
      const res = await axiosClient.delete(`/capital/${id}`);
      if (res.data.success) {
        toast.success('Transaction Voided', `${txId} removed from capital ledger.`);
        fetchCapitalData();
      }
    } catch (err: any) {
      toast.error('Void Failed', err.response?.data?.message || 'Failed to void transaction');
    }
  };

  const handleAddCapital = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.amount || Number(formData.amount) <= 0) {
      toast.error('Missing Required Field', 'Please enter a valid capital amount to inject');
      return;
    }
    if (!formData.source.trim()) {
      toast.error('Missing Required Field', 'Please specify the funding source (e.g. Proprietor Equity)');
      return;
    }

    setSubmitting(true);
    try {
      const res = await axiosClient.post('/capital', {
        ...formData,
        amount: Number(formData.amount),
      });
      if (res.data.success) {
        toast.success('Capital Injected', `₹${Number(formData.amount).toLocaleString('en-IN')} added to liquid capital!`);
        setIsModalOpen(false);
        setFormData({
          type: 'ADDITIONAL_CAPITAL',
          amount: '',
          source: '',
          paymentMethod: 'BANK_TRANSFER',
          description: '',
        });
        fetchCapitalData();
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Transaction failed';
      toast.error('Capital Injection Failed', msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center space-x-2.5">
            <Landmark className="w-6 h-6 text-blue-400" />
            <span>Capital & Liquidity Management</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Real-time enterprise cash reserves, capital equity infusions, and liquid ledger
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-blue-600 via-indigo-600 to-amber-500 hover:from-blue-500 hover:to-amber-400 text-white shadow-lg shadow-blue-600/20 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Inject Capital / Equity</span>
        </button>
      </div>

      {/* Available Cash & Formula Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Available Cash Main Card */}
        <div className="p-6 rounded-2xl bg-gradient-to-br from-blue-900/40 via-slate-900 to-slate-900 border border-blue-500/40 shadow-xl shadow-blue-900/20 sm:col-span-2">
          <span className="text-xs font-bold text-amber-400 uppercase tracking-wider block">
            Available Liquid Cash
          </span>
          <span className="text-3xl sm:text-4xl font-black text-white font-mono mt-2 block">
            ₹{summary?.availableCash?.toLocaleString() || 0}
          </span>
          <p className="text-xs text-slate-400 mt-2">
            Formula: Capital Introduced + Loan Collections + Other Income - Loan Disbursements - Expenses - Withdrawals
          </p>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-slate-800">
          <span className="text-xs text-slate-400 uppercase tracking-wide font-medium block">
            Total Capital Introduced
          </span>
          <span className="text-xl font-bold text-white font-mono mt-1 block">
            ₹{summary?.totalCapitalIntroduced?.toLocaleString() || 0}
          </span>
          <span className="text-[11px] text-slate-500 mt-1 block">
            Initial + Additional Equity
          </span>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-slate-800">
          <span className="text-xs text-slate-400 uppercase tracking-wide font-medium block">
            Total Disbursements Outflow
          </span>
          <span className="text-xl font-bold text-rose-400 font-mono mt-1 block">
            ₹{summary?.totalLoanDisbursements?.toLocaleString() || 0}
          </span>
          <span className="text-[11px] text-slate-500 mt-1 block">
            Disbursed to borrowers
          </span>
        </div>
      </div>

      {/* Cash Ledger Table */}
      <div className="glass-panel rounded-2xl overflow-hidden border border-slate-800 space-y-3 p-6">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center space-x-2">
          <FileText className="w-4 h-4 text-amber-400" />
          <span>Real-Time Cash Flow Ledger</span>
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-900/80 text-slate-400 font-semibold uppercase tracking-wider text-[11px] border-b border-slate-800">
              <tr>
                <th className="py-3 px-3">Txn ID</th>
                <th className="py-3 px-3">Date</th>
                <th className="py-3 px-3">Transaction Type</th>
                <th className="py-3 px-3">Source / Destination</th>
                <th className="py-3 px-3">Method</th>
                <th className="py-3 px-3">Description</th>
                <th className="py-3 px-3 text-right">Impact Amount</th>
                <th className="py-3 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-medium">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-500">
                    Loading cash ledger...
                  </td>
                </tr>
              ) : ledger.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-500">
                    No capital transactions recorded yet.
                  </td>
                </tr>
              ) : (
                ledger.map((t) => {
                  const isInflow = [
                    'INITIAL_CAPITAL',
                    'ADDITIONAL_CAPITAL',
                    'LOAN_COLLECTION',
                    'OTHER_INCOME',
                  ].includes(t.type);

                  return (
                    <tr key={t._id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="py-3 px-3 font-mono font-bold text-amber-400">{t.transactionId}</td>
                      <td className="py-3 px-3 font-mono text-slate-400">{new Date(t.date).toLocaleDateString()}</td>
                      <td className="py-3 px-3">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold font-mono bg-slate-800 border border-slate-700">
                          {t.type}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-slate-200">{t.source}</td>
                      <td className="py-3 px-3 font-mono uppercase text-[10px] text-slate-400">{t.paymentMethod}</td>
                      <td className="py-3 px-3 text-slate-300 max-w-xs truncate">{t.description}</td>
                      <td
                        className={`py-3 px-3 font-mono font-bold text-right ${
                          isInflow ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        {isInflow ? '+' : '-'}₹{t.amount?.toLocaleString()}
                      </td>
                      <td className="py-3 px-3 text-right">
                        {['INITIAL_CAPITAL', 'ADDITIONAL_CAPITAL', 'CAPITAL_WITHDRAWAL', 'OTHER_INCOME'].includes(t.type) && (
                          <button
                            onClick={() => handleDeleteCapital(t._id, t.transactionId)}
                            className="inline-flex items-center p-1 rounded-lg bg-rose-500/15 text-rose-400 hover:bg-rose-500/30 transition-colors text-xs cursor-pointer"
                            title="Void Capital Transaction"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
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

      {/* Add Capital Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
          <div className="glass-panel w-full max-w-md p-5 sm:p-6 rounded-3xl border border-slate-700 shadow-2xl relative">
            <h3 className="text-base font-bold text-white mb-2 flex items-center space-x-2 text-blue-400">
              <Landmark className="w-5 h-5" />
              <span>Inject Capital / Revenue</span>
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              Record equity infusion, partner investment or other business income.
            </p>

            <form onSubmit={handleAddCapital} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Transaction Type *
                </label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white font-medium"
                >
                  <option value="ADDITIONAL_CAPITAL">Additional Capital / Partner Equity</option>
                  <option value="OTHER_INCOME">Other Business Income</option>
                  <option value="CAPITAL_WITHDRAWAL">Capital Withdrawal</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Amount (₹) *
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value === '' ? '' : Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono font-bold"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    Source / Investor *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.source}
                    onChange={(e) => setFormData({ ...formData, source: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
                    placeholder="e.g. Partner Equity"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    Payment Mode
                  </label>
                  <select
                    value={formData.paymentMethod}
                    onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
                  >
                    <option value="BANK_TRANSFER">Bank Transfer / NEFT</option>
                    <option value="CASH">Cash</option>
                    <option value="UPI">UPI</option>
                    <option value="CHEQUE">Cheque</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Description *
                </label>
                <input
                  type="text"
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
                  placeholder="e.g. Q4 Capital injection"
                />
              </div>

              <div className="pt-2 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold disabled:opacity-50"
                >
                  {submitting ? 'Recording...' : 'Record Transaction'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
