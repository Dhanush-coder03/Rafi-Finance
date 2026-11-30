import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  CreditCard,
  Calculator,
  ArrowLeft,
  CheckCircle2,
  Calendar,
  AlertCircle,
  HelpCircle,
  Shield,
} from 'lucide-react';
import { axiosClient } from '../api/axiosClient';
import { toast } from '../components/ui/Toast';

export const NewLoanPage: React.FC = () => {
  const navigate = useNavigate();
  const [customers, setCustomers] = useState<any[]>([]);
  const [guarantors, setGuarantors] = useState<any[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Form Fields
  const [customerId, setCustomerId] = useState('');
  const [principalAmount, setPrincipalAmount] = useState<number | ''>('');
  const [interestType, setInterestType] = useState<'FLAT' | 'REDUCING_BALANCE' | 'SIMPLE'>('FLAT');
  const [interestRate, setInterestRate] = useState<number | ''>('');
  const [durationMonths, setDurationMonths] = useState<number | ''>('');
  const [repaymentFrequency, setRepaymentFrequency] = useState<'MONTHLY' | 'WEEKLY' | 'DAILY'>('MONTHLY');
  const [firstDueDate, setFirstDueDate] = useState(
    new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
  );
  const [selectedGuarantors, setSelectedGuarantors] = useState<string[]>([]);
  const [purpose, setPurpose] = useState('');
  const [notes, setNotes] = useState('');
  const [autoApprove, setAutoApprove] = useState(true);
  const [disbursementMethod, setDisbursementMethod] = useState<'CASH' | 'BANK_TRANSFER' | 'UPI'>('BANK_TRANSFER');

  // Preview state
  const [preview, setPreview] = useState<any>(null);
  const [previewLoading, setPreviewLoading] = useState(false);

  // Fetch customers and guarantors
  useEffect(() => {
    const loadDependencies = async () => {
      try {
        const [cRes, gRes] = await Promise.all([
          axiosClient.get('/customers?limit=100'),
          axiosClient.get('/guarantors?limit=100'),
        ]);
        if (cRes.data.success && cRes.data.data.length > 0) {
          setCustomers(cRes.data.data);
          setCustomerId(cRes.data.data[0]._id);
        }
        if (gRes.data.success) {
          setGuarantors(gRes.data.data);
        }
      } catch (err) {
        console.error(err);
      }
    };
    loadDependencies();
  }, []);

  // Update preview dynamically
  const fetchPreview = async () => {
    if (!principalAmount || !interestRate || !durationMonths) return;
    try {
      setPreviewLoading(true);
      const res = await axiosClient.post('/loans/preview', {
        principalAmount: Number(principalAmount),
        interestType,
        interestRate: Number(interestRate),
        durationMonths: Number(durationMonths),
        repaymentFrequency,
        firstDueDate,
      });
      if (res.data.success) {
        setPreview(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setPreviewLoading(false);
    }
  };

  useEffect(() => {
    fetchPreview();
  }, [principalAmount, interestType, interestRate, durationMonths, repaymentFrequency, firstDueDate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerId) {
      toast.error('Missing Customer', 'Please select a registered customer for this loan');
      return;
    }
    if (!principalAmount || Number(principalAmount) <= 0) {
      toast.error('Missing Required Field', 'Please enter a valid loan principal amount (₹)');
      return;
    }
    if (interestRate === '' || Number(interestRate) < 0) {
      toast.error('Missing Required Field', 'Please enter the annual interest rate (%)');
      return;
    }
    if (!durationMonths || Number(durationMonths) < 1) {
      toast.error('Missing Required Field', 'Please enter the loan duration in months');
      return;
    }
    if (!firstDueDate) {
      toast.error('Missing Required Field', 'Please select the first installment due date');
      return;
    }

    setErrorMsg(null);
    setSubmitting(true);

    try {
      const res = await axiosClient.post('/loans', {
        customerId,
        principalAmount: Number(principalAmount),
        interestType,
        interestRate: Number(interestRate),
        durationMonths: Number(durationMonths),
        repaymentFrequency,
        firstDueDate,
        guarantorIds: selectedGuarantors,
        purpose,
        notes,
        autoApprove,
        disbursementMethod,
      });

      if (res.data.success) {
        toast.success('Loan Created', `Loan ${res.data.data.loanId} disbursed successfully!`);
        navigate(`/loans/${res.data.data._id}`);
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to create loan';
      setErrorMsg(msg);
      toast.error('Disbursement Failed', msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Breadcrumb */}
      <div className="flex items-center space-x-3">
        <Link
          to="/loans"
          className="inline-flex items-center space-x-1.5 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Loan Portfolio</span>
        </Link>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center space-x-2.5">
            <Calculator className="w-6 h-6 text-amber-400" />
            <span>Disburse New Loan & Calculate EMI</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Configure financial parameters, select borrower and review live schedule
          </p>
        </div>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Main Grid: Form on Left, Live Calculation Card on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Input Form (7 cols) */}
        <div className="lg:col-span-7 glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-6">
          <form onSubmit={handleSubmit} className="space-y-5 text-xs">
            {/* Customer Selector */}
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Select Borrower (Customer) *
              </label>
              <select
                required
                value={customerId}
                onChange={(e) => setCustomerId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white font-medium focus:outline-none focus:border-blue-500"
              >
                {customers.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.fullName} ({c.customerId}) - {c.mobile}
                  </option>
                ))}
              </select>
            </div>

            {/* Principal & Interest Type */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Principal Amount (₹) *
                </label>
                <input
                  type="number"
                  min={100}
                  step={1000}
                  required
                  value={principalAmount}
                  onChange={(e) => setPrincipalAmount(e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono font-semibold focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Interest Calculation Model *
                </label>
                <select
                  value={interestType}
                  onChange={(e) => setInterestType(e.target.value as any)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white font-medium focus:outline-none focus:border-blue-500"
                >
                  <option value="FLAT">Flat Interest Rate</option>
                  <option value="REDUCING_BALANCE">Reducing Balance (Amortized EMI)</option>
                  <option value="SIMPLE">Simple Interest (P × R × T / 100)</option>
                </select>
              </div>
            </div>

            {/* Rate, Duration, Frequency */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Interest Rate (% p.a.) *
                </label>
                <input
                  type="number"
                  min={0}
                  step={0.25}
                  required
                  value={interestRate}
                  onChange={(e) => setInterestRate(e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono font-semibold focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Duration (Months) *
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={durationMonths}
                  onChange={(e) => setDurationMonths(e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono font-semibold focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Repayment Frequency *
                </label>
                <select
                  value={repaymentFrequency}
                  onChange={(e) => setRepaymentFrequency(e.target.value as any)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white font-medium focus:outline-none focus:border-blue-500"
                >
                  <option value="MONTHLY">Monthly</option>
                  <option value="WEEKLY">Weekly</option>
                  <option value="DAILY">Daily</option>
                </select>
              </div>
            </div>

            {/* First Due Date & Disbursement Method */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  First Due Date *
                </label>
                <input
                  type="date"
                  required
                  value={firstDueDate}
                  onChange={(e) => setFirstDueDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Disbursement Mode
                </label>
                <select
                  value={disbursementMethod}
                  onChange={(e) => setDisbursementMethod(e.target.value as any)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="BANK_TRANSFER">Bank Transfer / NEFT</option>
                  <option value="CASH">Cash Payment</option>
                  <option value="UPI">UPI Digital Payment</option>
                </select>
              </div>
            </div>

            {/* Guarantors */}
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Attach Financial Guarantors
              </label>
              {guarantors.length === 0 ? (
                <p className="text-slate-500 italic">No guarantors in system. You can add them in Guarantors tab.</p>
              ) : (
                <div className="space-y-1.5 max-h-32 overflow-y-auto p-2 rounded-xl bg-slate-900/60 border border-slate-800">
                  {guarantors.map((g) => {
                    const isChecked = selectedGuarantors.includes(g._id);
                    return (
                      <label key={g._id} className="flex items-center space-x-2 text-xs text-slate-300 cursor-pointer hover:text-white">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedGuarantors([...selectedGuarantors, g._id]);
                            } else {
                              setSelectedGuarantors(selectedGuarantors.filter((id) => id !== g._id));
                            }
                          }}
                          className="rounded bg-slate-900 border-slate-700 text-blue-600 focus:ring-0"
                        />
                        <span>{g.fullName} ({g.relationship}) - {g.mobile}</span>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Purpose & Notes */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Loan Purpose</label>
                <input
                  type="text"
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white"
                  placeholder="e.g. Working Capital / Inventory"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Internal Notes</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white"
                  placeholder="e.g. Approved via promoter discretion"
                />
              </div>
            </div>

            {/* Auto approve toggle */}
            <div className="p-3.5 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-between">
              <div>
                <span className="font-semibold text-white block">Auto-Disburse Loan & Activate Immediately</span>
                <span className="text-[11px] text-slate-400">
                  Deducts principal from Available Cash ledger and activates repayment schedule immediately
                </span>
              </div>
              <input
                type="checkbox"
                checked={autoApprove}
                onChange={(e) => setAutoApprove(e.target.checked)}
                className="w-5 h-5 rounded bg-slate-900 border-slate-700 text-blue-600 focus:ring-0 cursor-pointer"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 rounded-xl font-bold text-sm text-slate-950 bg-gradient-to-r from-amber-400 via-amber-300 to-emerald-400 hover:from-amber-300 hover:to-emerald-300 shadow-lg shadow-amber-500/20 disabled:opacity-50 transition-all cursor-pointer"
              >
                {submitting ? 'Generating Loan Schedule & Contract...' : 'Create & Disburse Loan'}
              </button>
            </div>
          </form>
        </div>

        {/* Right: Live Calculation Preview & Amortization Breakdown (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="font-bold text-white text-sm flex items-center space-x-2">
                <Calculator className="w-4 h-4 text-emerald-400" />
                <span>Real-Time Financial Preview</span>
              </h3>
              <span className="text-[10px] uppercase font-mono text-amber-400 px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/20">
                {interestType}
              </span>
            </div>

            {preview ? (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-gradient-to-br from-blue-900/40 via-slate-900 to-slate-900 border border-blue-500/30">
                  <span className="text-xs text-slate-400 block">Monthly Installment (EMI)</span>
                  <span className="text-2xl font-black text-amber-400 font-mono mt-1 block">
                    ₹{Math.round(preview.installmentAmount).toLocaleString()}
                  </span>
                  <span className="text-[11px] text-slate-400 mt-1 block">
                    Across {preview.totalInstallments} scheduled installments
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                    <span className="text-slate-500 block">Total Principal</span>
                    <span className="font-semibold text-white font-mono text-sm">
                      ₹{preview.principalAmount.toLocaleString()}
                    </span>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                    <span className="text-slate-500 block">Total Interest</span>
                    <span className="font-semibold text-emerald-400 font-mono text-sm">
                      ₹{Math.round(preview.totalInterest).toLocaleString()}
                    </span>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                    <span className="text-slate-500 block">Total Repayment</span>
                    <span className="font-bold text-white font-mono text-sm">
                      ₹{Math.round(preview.totalRepayment).toLocaleString()}
                    </span>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                    <span className="text-slate-500 block">Maturity Date</span>
                    <span className="font-semibold text-slate-300 font-mono text-xs">
                      {new Date(preview.maturityDate).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                {/* Mini Schedule breakdown preview */}
                <div className="pt-2">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
                    Sample Schedule Preview (First 4 Installments)
                  </span>
                  <div className="space-y-1.5 max-h-48 overflow-y-auto">
                    {preview.schedule?.slice(0, 4).map((inst: any) => (
                      <div
                        key={inst.installmentNumber}
                        className="flex items-center justify-between p-2 rounded-xl bg-slate-900/60 border border-slate-800/80 text-[11px]"
                      >
                        <div>
                          <span className="font-mono font-bold text-amber-400 mr-2">
                            #{inst.installmentNumber}
                          </span>
                          <span className="text-slate-400">
                            {new Date(inst.dueDate).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="font-mono text-right">
                          <span className="text-white font-semibold block">
                            ₹{Math.round(inst.totalDue).toLocaleString()}
                          </span>
                          <span className="text-[10px] text-slate-500">
                            (P: ₹{Math.round(inst.principalDue)} | I: ₹{Math.round(inst.interestDue)})
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-8 text-center text-slate-500 text-xs">
                Calculating schedule...
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
