import React, { useState, useEffect } from 'react';
import {
  TrendingDown,
  Plus,
  Calendar,
  Tag,
  DollarSign,
  FileText,
  X,
  PieChart as PieIcon,
  Trash2,
  Pencil,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
} from 'recharts';
import { axiosClient } from '../api/axiosClient';
import { toast } from '../components/ui/Toast';

const CATEGORY_COLORS: Record<string, string> = {
  OFFICE_RENT: '#3b82f6',
  EMPLOYEE_SALARY: '#10b981',
  TRANSPORT: '#f59e0b',
  ELECTRICITY: '#ec4899',
  MAINTENANCE: '#8b5cf6',
  OTHER_EXPENSES: '#64748b',
};

export const ExpensesPage: React.FC = () => {
  const [expenses, setExpenses] = useState<any[]>([]);
  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<any | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState<{
    category: string;
    amount: number | '';
    date: string;
    paymentMethod: string;
    description: string;
    notes: string;
  }>({
    category: 'OFFICE_RENT',
    amount: '',
    date: new Date().toISOString().slice(0, 10),
    paymentMethod: 'BANK_TRANSFER',
    description: '',
    notes: '',
  });

  const fetchExpenses = async () => {
    try {
      setLoading(true);
      const [listRes, sumRes] = await Promise.all([
        axiosClient.get('/expenses?limit=50'),
        axiosClient.get('/expenses/summary'),
      ]);
      if (listRes.data.success) {
        setExpenses(listRes.data.data);
      }
      if (sumRes.data.success) {
        setSummary(sumRes.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpenses();
  }, []);

  const handleOpenCreate = () => {
    setEditingExpense(null);
    setFormData({
      category: 'OFFICE_RENT',
      amount: '',
      date: new Date().toISOString().slice(0, 10),
      paymentMethod: 'BANK_TRANSFER',
      description: '',
      notes: '',
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (exp: any) => {
    setEditingExpense(exp);
    setFormData({
      category: exp.category || 'OFFICE_RENT',
      amount: exp.amount || '',
      date: exp.date ? new Date(exp.date).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10),
      paymentMethod: exp.paymentMethod || 'BANK_TRANSFER',
      description: exp.description || '',
      notes: exp.notes || '',
    });
    setIsModalOpen(true);
  };

  const handleSaveExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.amount || Number(formData.amount) <= 0) {
      toast.error('Missing Required Field', 'Please enter a valid expense amount');
      return;
    }
    if (!formData.description.trim()) {
      toast.error('Missing Required Field', 'Please enter an expense description / vendor details');
      return;
    }

    setSubmitting(true);
    try {
      if (editingExpense) {
        // UPDATE via PUT /api/expenses/:id
        const res = await axiosClient.put(`/expenses/${editingExpense._id}`, {
          ...formData,
          amount: Number(formData.amount),
        });
        if (res.data.success) {
          toast.success('Expense Updated', `${formData.description} updated successfully!`);
          setIsModalOpen(false);
          setEditingExpense(null);
          fetchExpenses();
        }
      } else {
        // CREATE via POST /api/expenses
        const res = await axiosClient.post('/expenses', {
          ...formData,
          amount: Number(formData.amount),
        });
        if (res.data.success) {
          toast.success('Expense Recorded', `₹${Number(formData.amount).toLocaleString('en-IN')} logged under ${formData.category.replace('_', ' ')}`);
          setIsModalOpen(false);
          setEditingExpense(null);
          setFormData({
            category: 'OFFICE_RENT',
            amount: '',
            date: new Date().toISOString().slice(0, 10),
            paymentMethod: 'BANK_TRANSFER',
            description: '',
            notes: '',
          });
          fetchExpenses();
        }
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to record expense';
      toast.error('Expense Failed', msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteExpense = async (id: string, expId: string) => {
    if (!window.confirm(`Are you sure you want to delete expense record "${expId}"?`)) return;
    try {
      const res = await axiosClient.delete(`/expenses/${id}`);
      if (res.data.success) {
        toast.success('Expense Deleted', `${expId} removed successfully.`);
        fetchExpenses();
      }
    } catch (err: any) {
      toast.error('Deletion Failed', err.response?.data?.message || 'Failed to delete expense');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center space-x-2.5">
            <TrendingDown className="w-6 h-6 text-rose-400" />
            <span>Operating Expense Management</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Track business operating costs, office maintenance, salaries and utility expenses
          </p>
        </div>

        <button
          onClick={handleOpenCreate}
          className="flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-rose-600 hover:bg-rose-500 text-white shadow-lg shadow-rose-600/20 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Record New Expense</span>
        </button>
      </div>

      {/* Summary Stat & Breakdown Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
          <span className="text-xs text-slate-400 uppercase tracking-wide font-medium block">
            Total Operating Expenses
          </span>
          <span className="text-3xl font-black text-rose-400 font-mono block">
            ₹{summary?.totalExpenses?.toLocaleString() || 0}
          </span>
          <p className="text-xs text-slate-400">
            Deducted directly from Realized Gross Income to establish Net Operating Profit.
          </p>

          <div className="pt-3 border-t border-slate-800 space-y-2">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
              Top Categories
            </span>
            {summary?.categoryBreakdown?.map((cat: any) => (
              <div key={cat.category} className="flex items-center justify-between text-xs">
                <span className="text-slate-300 capitalize">
                  {cat.category.toLowerCase().replace('_', ' ')}
                </span>
                <span className="font-mono font-bold text-white">
                  ₹{cat.amount?.toLocaleString()} ({cat.percentage}%)
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Category Breakdown Chart */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl border border-slate-800">
          <h3 className="font-bold text-white text-sm mb-4">Category-Wise Expense Distribution</h3>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={summary?.categoryBreakdown || []} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <XAxis dataKey="category" stroke="#64748b" fontSize={10} tickFormatter={(val) => val.slice(0, 7)} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }} />
                <Bar dataKey="amount" name="Amount (₹)" radius={[6, 6, 0, 0]}>
                  {(summary?.categoryBreakdown || []).map((entry: any) => (
                    <Cell key={entry.category} fill={CATEGORY_COLORS[entry.category] || '#3b82f6'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Expense History Table */}
      <div className="glass-panel rounded-2xl overflow-hidden border border-slate-800 p-6 space-y-3">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider">
          Recorded Expense Ledger
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-900/80 text-slate-400 font-semibold uppercase tracking-wider text-[11px] border-b border-slate-800">
              <tr>
                <th className="py-3 px-3">Expense ID</th>
                <th className="py-3 px-3">Date</th>
                <th className="py-3 px-3">Category</th>
                <th className="py-3 px-3">Amount</th>
                <th className="py-3 px-3">Payment Method</th>
                <th className="py-3 px-3">Description</th>
                <th className="py-3 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-medium">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-500">
                    Loading expenses...
                  </td>
                </tr>
              ) : expenses.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-500">
                    No operating expenses recorded yet.
                  </td>
                </tr>
              ) : (
                expenses.map((e) => (
                  <tr key={e._id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-3 px-3 font-mono font-bold text-amber-400">{e.expenseId}</td>
                    <td className="py-3 px-3 font-mono text-slate-400">{new Date(e.date).toLocaleDateString()}</td>
                    <td className="py-3 px-3 font-semibold text-white">
                      <span className="px-2 py-0.5 rounded-full text-[10px] bg-slate-800 border border-slate-700">
                        {e.category.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-mono font-bold text-rose-400">₹{e.amount?.toLocaleString()}</td>
                    <td className="py-3 px-3 font-mono uppercase text-[10px] text-slate-400">{e.paymentMethod}</td>
                    <td className="py-3 px-3 text-slate-300 max-w-sm truncate">{e.description}</td>
                    <td className="py-3 px-3 text-right">
                      <div className="flex items-center justify-end space-x-1.5">
                        <button
                          onClick={() => handleOpenEdit(e)}
                          className="inline-flex items-center p-1 rounded-lg bg-blue-500/15 text-blue-400 hover:bg-blue-500/30 transition-colors text-xs cursor-pointer"
                          title="Edit Expense Record"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteExpense(e._id, e.expenseId)}
                          className="inline-flex items-center p-1 rounded-lg bg-rose-500/15 text-rose-400 hover:bg-rose-500/30 transition-colors text-xs cursor-pointer"
                          title="Delete Expense Record"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Record Expense Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
          <div className="glass-panel w-full max-w-md p-5 sm:p-6 rounded-3xl border border-slate-700 shadow-2xl relative">
            <h3 className="text-base font-bold text-white mb-2 flex items-center space-x-2 text-rose-400">
              <TrendingDown className="w-5 h-5" />
              <span>{editingExpense ? 'Edit Operating Expense' : 'Record Operating Expense'}</span>
            </h3>

            <form onSubmit={handleSaveExpense} className="space-y-4 text-xs mt-4">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Expense Category *</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
                >
                  <option value="OFFICE_RENT">Office Rent</option>
                  <option value="EMPLOYEE_SALARY">Employee Salary</option>
                  <option value="TRANSPORT">Transport</option>
                  <option value="ELECTRICITY">Electricity</option>
                  <option value="MAINTENANCE">Maintenance</option>
                  <option value="OTHER_EXPENSES">Other Expenses</option>
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Amount (₹) *</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value === '' ? '' : Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono font-bold"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Date *</label>
                  <input
                    type="date"
                    required
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Payment Method</label>
                <select
                  value={formData.paymentMethod}
                  onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
                >
                  <option value="BANK_TRANSFER">Bank Transfer / IMPS</option>
                  <option value="CASH">Cash</option>
                  <option value="UPI">UPI</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Description *</label>
                <input
                  type="text"
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
                  placeholder="e.g. Office rent for current month"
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
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-semibold disabled:opacity-50"
                >
                  {submitting ? 'Saving...' : editingExpense ? 'Update Expense' : 'Record Expense'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
