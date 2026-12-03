import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import {
  Receipt,
  Plus,
  Search,
  Filter,
  Calendar,
  CheckCircle2,
  Printer,
  RotateCcw,
  X,
  AlertCircle,
  Coins,
} from 'lucide-react';
import { axiosClient } from '../api/axiosClient';
import { toast } from '../components/ui/Toast';
import { ReceiptModal } from '../components/common/ReceiptModal';

export const PaymentCollectionPage: React.FC = () => {
  const location = useLocation();
  const defaultLoanId = (location.state as any)?.defaultLoanId || '';

  const [payments, setPayments] = useState<any[]>([]);
  const [loans, setLoans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Modal states
  const [isRecordModalOpen, setIsRecordModalOpen] = useState(false);
  const [selectedReceipt, setSelectedReceipt] = useState<any | null>(null);
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState(false);

  // Reversal state
  const [reversingPayment, setReversingPayment] = useState<any | null>(null);
  const [reversalReason, setReversalReason] = useState('');
  const [reversing, setReversing] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    loanId: defaultLoanId,
    amountReceived: 0,
    paymentDate: new Date().toISOString().slice(0, 10),
    paymentMethod: 'CASH',
    transactionReference: '',
    collectedBy: 'Admin',
    remarks: '',
  });

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const fetchPayments = async () => {
    try {
      setLoading(true);
      const res = await axiosClient.get(`/payments?page=${page}&limit=10&search=${encodeURIComponent(search)}`);
      if (res.data.success) {
        setPayments(res.data.data);
        setTotalPages(res.data.pagination.totalPages || 1);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchActiveLoans = async () => {
    try {
      const res = await axiosClient.get('/loans?status=ALL&limit=100');
      if (res.data.success) {
        setLoans(res.data.data.filter((l: any) => l.status !== 'COMPLETED' && l.status !== 'CANCELLED'));
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchPayments();
    fetchActiveLoans();
    if (defaultLoanId) {
      setIsRecordModalOpen(true);
    }
  }, [page]);

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.loanId) {
      toast.error('Missing Required Field', 'Please select a loan for payment collection');
      setFormError('Please select a loan');
      return;
    }
    if (!formData.amountReceived || Number(formData.amountReceived) <= 0) {
      toast.error('Invalid Amount', 'Payment amount received must be greater than ₹0');
      setFormError('Amount received must be greater than 0');
      return;
    }

    setFormError(null);
    setSubmitting(true);
    try {
      const res = await axiosClient.post('/payments', {
        ...formData,
        amountReceived: Number(formData.amountReceived),
      });

      if (res.data.success) {
        toast.success('Payment Recorded', `₹${Number(formData.amountReceived).toLocaleString('en-IN')} collected successfully!`);
        setIsRecordModalOpen(false);
        setSelectedReceipt(res.data.data.payment);
        setIsReceiptModalOpen(true);
        fetchPayments();
        fetchActiveLoans();
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Payment processing failed';
      setFormError(msg);
      toast.error('Collection Failed', msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleReversePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reversalReason || reversalReason.trim().length < 5) {
      toast.error('Audit Reason Required', 'Please provide a mandatory reversal reason of at least 5 characters');
      return;
    }

    setReversing(true);
    try {
      const res = await axiosClient.post(`/payments/${reversingPayment._id}/reverse`, {
        reason: reversalReason,
      });
      if (res.data.success) {
        toast.success('Payment Reversed', 'Transaction was reversed and loan balance updated.');
        setReversingPayment(null);
        setReversalReason('');
        fetchPayments();
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Reversal failed';
      toast.error('Reversal Failed', msg);
    } finally {
      setReversing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center space-x-2.5">
            <Receipt className="w-6 h-6 text-emerald-400" />
            <span>Payment Collection & Receipts</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Accept borrower payments, auto-allocate to penalties, interest & principal, generate receipts
          </p>
        </div>

        <button
          onClick={() => {
            setFormData({
              loanId: loans.length > 0 ? loans[0].loanId : '',
              amountReceived: 0,
              paymentDate: new Date().toISOString().slice(0, 10),
              paymentMethod: 'CASH',
              transactionReference: '',
              collectedBy: 'Admin',
              remarks: '',
            });
            setIsRecordModalOpen(true);
          }}
          className="flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-lg shadow-emerald-600/20 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Record New Payment</span>
        </button>
      </div>

      {/* Table of Payments */}
      <div className="glass-panel rounded-2xl overflow-hidden border border-slate-800">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-900/80 text-slate-400 font-semibold uppercase tracking-wider text-[11px] border-b border-slate-800">
              <tr>
                <th className="py-3.5 px-4">Payment ID</th>
                <th className="py-3.5 px-4">Date</th>
                <th className="py-3.5 px-4">Loan ID</th>
                <th className="py-3.5 px-4">Borrower</th>
                <th className="py-3.5 px-4">Amount Received</th>
                <th className="py-3.5 px-4">Principal Component</th>
                <th className="py-3.5 px-4">Interest Component</th>
                <th className="py-3.5 px-4">Mode</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-medium">
              {loading ? (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-slate-500">
                    Loading payments...
                  </td>
                </tr>
              ) : payments.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-slate-500">
                    No payment collections recorded yet.
                  </td>
                </tr>
              ) : (
                payments.map((p) => (
                  <tr key={p._id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-amber-400">
                      {p.paymentId}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-400">
                      {new Date(p.paymentDate).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 px-4 font-mono font-semibold text-white">
                      {p.loanId?.loanId || 'N/A'}
                    </td>
                    <td className="py-3.5 px-4 text-slate-200">
                      {p.customerId?.fullName || p.loanId?.customerName || 'N/A'}
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-emerald-400">
                      ₹{p.amountReceived?.toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-300">
                      ₹{p.principalComponent?.toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-teal-400">
                      ₹{p.interestComponent?.toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4 uppercase text-[10px] font-mono">
                      {p.paymentMethod}
                    </td>
                    <td className="py-3.5 px-4">
                      {p.isReversed ? (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/10 text-rose-400 border border-rose-500/20">
                          Reversed
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          Valid
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          onClick={() => {
                            setSelectedReceipt(p);
                            setIsReceiptModalOpen(true);
                          }}
                          className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white"
                          title="View / Print Receipt"
                        >
                          <Printer className="w-3.5 h-3.5" />
                        </button>
                        {!p.isReversed && (
                          <button
                            onClick={() => setReversingPayment(p)}
                            className="p-1 rounded bg-rose-500/10 hover:bg-rose-500/20 text-rose-400"
                            title="Reverse Payment"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Record Payment Modal */}
      {isRecordModalOpen && (
        <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
          <div className="glass-panel w-full max-w-lg p-5 sm:p-8 rounded-3xl border border-slate-700 shadow-2xl relative my-8">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-5">
              <h3 className="text-base font-bold text-white flex items-center space-x-2">
                <Coins className="w-5 h-5 text-emerald-400" />
                <span>Collect Installment Repayment</span>
              </h3>
              <button
                onClick={() => setIsRecordModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
                {formError}
              </div>
            )}

            <form onSubmit={handleRecordPayment} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Select Active Loan *
                </label>
                <select
                  required
                  value={formData.loanId}
                  onChange={(e) => {
                    const selLoan = loans.find((l) => l.loanId === e.target.value || l._id === e.target.value);
                    setFormData({
                      ...formData,
                      loanId: e.target.value,
                      amountReceived: selLoan ? Math.round(selLoan.installmentAmount) : 0,
                    });
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white font-medium"
                >
                  <option value="">-- Choose Loan Contract --</option>
                  {loans.map((l) => (
                    <option key={l._id} value={l.loanId}>
                      {l.loanId} - {l.customerName} (Out: ₹{Math.round(l.outstandingTotal).toLocaleString()})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    Amount Received (₹) *
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={formData.amountReceived}
                    onChange={(e) => setFormData({ ...formData, amountReceived: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono font-bold"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    Payment Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.paymentDate}
                    onChange={(e) => setFormData({ ...formData, paymentDate: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    Payment Method
                  </label>
                  <select
                    value={formData.paymentMethod}
                    onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value as any })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white font-medium"
                  >
                    <option value="CASH">Cash</option>
                    <option value="UPI">UPI Digital</option>
                    <option value="BANK_TRANSFER">Bank Transfer / IMPS</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    Transaction Reference
                  </label>
                  <input
                    type="text"
                    value={formData.transactionReference}
                    onChange={(e) => setFormData({ ...formData, transactionReference: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono"
                    placeholder="e.g. UPI-99882211"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Collector / Staff Name
                </label>
                <input
                  type="text"
                  value={formData.collectedBy}
                  onChange={(e) => setFormData({ ...formData, collectedBy: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white"
                  placeholder="e.g. Admin"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Remarks</label>
                <input
                  type="text"
                  value={formData.remarks}
                  onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white"
                  placeholder="e.g. Monthly installment cleared on time"
                />
              </div>

              <div className="pt-3 flex justify-end space-x-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsRecordModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold disabled:opacity-40"
                >
                  {submitting ? 'Allocating & Recording...' : 'Confirm & Generate Receipt'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Payment Reversal Modal */}
      {reversingPayment && (
        <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
          <div className="glass-panel w-full max-w-md p-5 sm:p-6 rounded-3xl border border-rose-500/30 shadow-2xl relative">
            <h3 className="text-base font-bold text-white mb-2 flex items-center space-x-2 text-rose-400">
              <RotateCcw className="w-5 h-5" />
              <span>Reverse Payment {reversingPayment.paymentId}</span>
            </h3>
            <p className="text-xs text-slate-300 mb-4">
              Reversing will restore ₹{reversingPayment.amountReceived?.toLocaleString()} back into borrower's outstanding loan balance and deduct from the cash ledger.
            </p>

            <form onSubmit={handleReversePayment} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Mandatory Audit Reason *
                </label>
                <textarea
                  required
                  rows={3}
                  value={reversalReason}
                  onChange={(e) => setReversalReason(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
                  placeholder="e.g. Incorrect amount entered by cashier / bounced check"
                />
              </div>

              <div className="flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setReversingPayment(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={reversing}
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-semibold disabled:opacity-50"
                >
                  {reversing ? 'Reversing...' : 'Execute Reversal'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Receipt Modal */}
      <ReceiptModal
        isOpen={isReceiptModalOpen}
        onClose={() => setIsReceiptModalOpen(false)}
        payment={selectedReceipt}
      />
    </div>
  );
};
