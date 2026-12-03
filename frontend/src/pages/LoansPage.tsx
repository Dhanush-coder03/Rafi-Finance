import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  CreditCard,
  Plus,
  Search,
  Filter,
  Eye,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { axiosClient } from '../api/axiosClient';

export const LoansPage: React.FC = () => {
  const [loans, setLoans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchLoans = async () => {
    try {
      setLoading(true);
      const res = await axiosClient.get(
        `/loans?page=${page}&limit=10&search=${encodeURIComponent(search)}&status=${statusFilter}`
      );
      if (res.data.success) {
        setLoans(res.data.data);
        setTotalPages(res.data.pagination.totalPages || 1);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLoans();
  }, [page, statusFilter]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchLoans();
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'PARTIALLY_PAID':
        return 'bg-teal-500/10 text-teal-400 border-teal-500/20';
      case 'COMPLETED':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'OVERDUE':
        return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
      case 'PENDING_APPROVAL':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      default:
        return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center space-x-2.5">
            <CreditCard className="w-6 h-6 text-amber-400" />
            <span>Loan Portfolio</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Active credit facilities, repayment schedules, amortization and approvals
          </p>
        </div>

        <Link
          to="/loans/new"
          className="flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-blue-600 via-indigo-600 to-amber-500 hover:from-blue-500 hover:to-amber-400 text-white shadow-lg shadow-blue-600/20 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Disburse New Loan</span>
        </Link>
      </div>

      {/* Filter and Search */}
      <div className="glass-panel p-4 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4">
        <form onSubmit={handleSearch} className="flex-1 w-full md:max-w-md flex items-center space-x-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by Loan ID, Borrower, Mobile, Purpose..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-slate-900 border border-slate-800 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-medium transition-colors"
          >
            Search
          </button>
        </form>

        <div className="flex items-center space-x-2 w-full md:w-auto">
          <Filter className="w-4 h-4 text-slate-400" />
          <span className="text-xs text-slate-400">Status:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-900 border border-slate-800 text-white text-xs rounded-xl px-3 py-2 focus:outline-none"
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="PARTIALLY_PAID">Partially Paid</option>
            <option value="OVERDUE">Overdue</option>
            <option value="PENDING_APPROVAL">Pending Approval</option>
            <option value="COMPLETED">Completed</option>
          </select>
        </div>
      </div>

      {/* Loans Table */}
      <div className="glass-panel rounded-2xl overflow-hidden border border-slate-800">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-900/80 text-slate-400 font-semibold uppercase tracking-wider text-[11px] border-b border-slate-800">
              <tr>
                <th className="py-3.5 px-4">Loan ID</th>
                <th className="py-3.5 px-4">Borrower</th>
                <th className="py-3.5 px-4">Principal Amount</th>
                <th className="py-3.5 px-4">Type & Rate</th>
                <th className="py-3.5 px-4">Installment</th>
                <th className="py-3.5 px-4">Total Repayment</th>
                <th className="py-3.5 px-4">Outstanding</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-medium">
              {loading ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-500">
                    Loading loan records...
                  </td>
                </tr>
              ) : loans.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-500">
                    No loan records found.
                  </td>
                </tr>
              ) : (
                loans.map((l) => (
                  <tr key={l._id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-amber-400">
                      {l.loanId}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-white">{l.customerName}</div>
                      <div className="text-[10px] text-slate-500 font-mono">{l.customerMobile}</div>
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-white">
                      ₹{l.principalAmount.toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4 text-slate-400">
                      <span className="font-semibold text-slate-300 block">{l.interestType}</span>
                      <span className="text-[10px] font-mono text-amber-400">{l.interestRate}% p.a. ({l.durationMonths}m)</span>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-300">
                      ₹{Math.round(l.installmentAmount).toLocaleString()}
                      <span className="text-[10px] text-slate-500 block">/{l.repaymentFrequency.toLowerCase()}</span>
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-200">
                      ₹{Math.round(l.totalRepayment).toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-rose-400 font-mono">
                      ₹{Math.round(l.outstandingTotal).toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${getStatusBadge(
                          l.status
                        )}`}
                      >
                        {l.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <Link
                        to={`/loans/${l._id}`}
                        className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-blue-600/15 text-blue-400 hover:bg-blue-600/30 transition-colors font-medium text-xs"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Schedule</span>
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="p-4 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
          <span>Page {page} of {totalPages}</span>
          <div className="flex space-x-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
              className="px-3 py-1 bg-slate-900 border border-slate-800 rounded-lg disabled:opacity-40 hover:bg-slate-800 transition-colors"
            >
              Previous
            </button>
            <button
              disabled={page >= totalPages}
              onClick={() => setPage(page + 1)}
              className="px-3 py-1 bg-slate-900 border border-slate-800 rounded-lg disabled:opacity-40 hover:bg-slate-800 transition-colors"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
