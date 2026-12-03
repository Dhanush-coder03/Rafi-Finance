import React, { useState, useEffect } from 'react';
import {
  FileText,
  Download,
  Printer,
  Calendar,
  Filter,
  Search,
  CheckCircle,
} from 'lucide-react';
import { axiosClient } from '../api/axiosClient';

const REPORT_TYPES = [
  { id: 'customer', name: 'Customer Report' },
  { id: 'loan', name: 'Loan Master Report' },
  { id: 'active-loan', name: 'Active Loans Report' },
  { id: 'closed-loan', name: 'Closed / Paid-off Loans' },
  { id: 'outstanding', name: 'Outstanding Balance Analysis' },
  { id: 'overdue', name: 'Overdue Defaults Report' },
  { id: 'collections', name: 'Payment Collections Report' },
  { id: 'interest-collections', name: 'Interest Realization Report' },
  { id: 'penalty', name: 'Late Fee & Penalties Report' },
  { id: 'capital', name: 'Capital Equity Ledger' },
  { id: 'expense', name: 'Operating Expenses Report' },
  { id: 'guarantor', name: 'Guarantor Commitments Report' },
];

export const ReportsPage: React.FC = () => {
  const [activeReport, setActiveReport] = useState('loan');
  const [dateFilter, setDateFilter] = useState('All');
  const [reportData, setReportData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchReport = async () => {
    try {
      setLoading(true);
      const res = await axiosClient.get(`/reports/${activeReport}?dateFilter=${encodeURIComponent(dateFilter)}`);
      if (res.data.success) {
        setReportData(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, [activeReport, dateFilter]);

  const handleExportExcel = async () => {
    try {
      const res = await axiosClient.get(`/reports/${activeReport}`, {
        params: { dateFilter, export: 'excel' },
        responseType: 'blob',
      });
      const blobUrl = URL.createObjectURL(res.data as Blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = `${activeReport}-report-${new Date().toISOString().slice(0, 10)}.xlsx`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(blobUrl);
    } catch (err) {
      console.error('[Excel Export Error]', err);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  // Filter rows locally by search
  const filteredRows = reportData.filter((row) =>
    Object.values(row).some((val) =>
      String(val).toLowerCase().includes(search.toLowerCase())
    )
  );

  const columns = reportData.length > 0 ? Object.keys(reportData[0]) : [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center space-x-2.5">
            <FileText className="w-6 h-6 text-blue-400" />
            <span>Reports & Financial Audits</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Generate and export 13 comprehensive accounting, customer and portfolio reports
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={handleExportExcel}
            className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export to Excel (.xlsx)</span>
          </button>

          <button
            onClick={handlePrint}
            className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Report</span>
          </button>
        </div>
      </div>

      {/* Report Selection Tabs */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-2 scrollbar-none">
        {REPORT_TYPES.map((rt) => (
          <button
            key={rt.id}
            onClick={() => {
              setActiveReport(rt.id);
              setSearch('');
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              activeReport === rt.id
                ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30 font-bold'
                : 'bg-slate-900/80 text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800'
            }`}
          >
            {rt.name}
          </button>
        ))}
      </div>

      {/* Controls Bar */}
      <div className="glass-panel p-4 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="relative flex-1 w-full md:max-w-md">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search within this report..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-slate-900 border border-slate-800 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="flex items-center space-x-2 w-full md:w-auto">
          <Calendar className="w-4 h-4 text-slate-400" />
          <span className="text-xs text-slate-400">Date Range:</span>
          <select
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="bg-slate-900 border border-slate-800 text-white text-xs rounded-xl px-3 py-2 focus:outline-none"
          >
            <option value="All">All Time</option>
            <option value="Today">Today</option>
            <option value="This Week">This Week</option>
            <option value="This Month">This Month</option>
            <option value="Last Month">Last Month</option>
            <option value="This Year">This Year</option>
          </select>
        </div>
      </div>

      {/* Report Data Table */}
      <div className="glass-panel rounded-2xl overflow-hidden border border-slate-800">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-900/80 text-slate-400 font-semibold uppercase tracking-wider text-[10px] border-b border-slate-800">
              <tr>
                {columns.map((col) => (
                  <th key={col} className="py-3 px-3 whitespace-nowrap">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-medium">
              {loading ? (
                <tr>
                  <td colSpan={columns.length || 1} className="py-12 text-center text-slate-500">
                    Generating report data from MongoDB...
                  </td>
                </tr>
              ) : filteredRows.length === 0 ? (
                <tr>
                  <td colSpan={columns.length || 1} className="py-12 text-center text-slate-500">
                    No matching records found for this report.
                  </td>
                </tr>
              ) : (
                filteredRows.map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-800/30 transition-colors">
                    {columns.map((col) => {
                      const val = row[col];
                      const isNumber = typeof val === 'number';
                      return (
                        <td
                          key={col}
                          className={`py-2.5 px-3 whitespace-nowrap ${
                            isNumber ? 'font-mono' : ''
                          }`}
                        >
                          {isNumber ? val.toLocaleString() : String(val ?? '')}
                        </td>
                      );
                    })}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="p-3 border-t border-slate-800 text-xs text-slate-400 flex items-center justify-between">
          <span>Showing {filteredRows.length} total records</span>
          <span className="font-mono text-emerald-400">Live Database Source</span>
        </div>
      </div>
    </div>
  );
};
