import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  User,
  Phone,
  Mail,
  MapPin,
  Briefcase,
  CreditCard,
  FileText,
  Upload,
  ArrowLeft,
  Calendar,
  Shield,
  Plus,
} from 'lucide-react';
import { axiosClient, backendFileUrl } from '../api/axiosClient';

export const CustomerDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [customer, setCustomer] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [uploadDocType, setUploadDocType] = useState('PAN_CARD');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadMsg, setUploadMsg] = useState<string | null>(null);

  const fetchCustomer = async () => {
    try {
      setLoading(true);
      const res = await axiosClient.get(`/customers/${id}`);
      if (res.data.success) {
        setCustomer(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomer();
  }, [id]);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) return;

    setUploading(true);
    setUploadMsg(null);
    const formData = new FormData();
    formData.append('document', selectedFile);
    formData.append('docType', uploadDocType);

    try {
      const res = await axiosClient.post(`/customers/${id}/documents`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (res.data.success) {
        setUploadMsg('Document uploaded successfully!');
        setSelectedFile(null);
        fetchCustomer();
      }
    } catch (err: any) {
      setUploadMsg(err.response?.data?.message || 'Failed to upload document');
    } finally {
      setUploading(false);
    }
  };

  if (loading || !customer) {
    return (
      <div className="py-12 text-center text-slate-500 animate-pulse text-sm">
        Loading customer profile...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Back button & top bar */}
      <div className="flex items-center justify-between">
        <Link
          to="/customers"
          className="inline-flex items-center space-x-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Customers</span>
        </Link>

        <Link
          to="/loans/new"
          className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Issue Loan to Customer</span>
        </Link>
      </div>

      {/* Customer Profile Banner */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center space-x-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-amber-400 p-[2px] shadow-lg shadow-blue-500/20">
            <div className="w-full h-full bg-[#090f1d] rounded-2xl flex items-center justify-center text-2xl font-black text-amber-400">
              {customer.fullName.charAt(0)}
            </div>
          </div>
          <div>
            <div className="flex items-center space-x-2.5">
              <h2 className="text-xl font-bold text-white">{customer.fullName}</h2>
              <span className="font-mono text-xs px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 font-bold">
                {customer.customerId}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1 flex items-center space-x-2">
              <span>Father / Husband: {customer.fatherOrHusbandName || 'N/A'}</span>
              <span>•</span>
              <span>Gender: {customer.gender}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-6 text-xs">
          <div className="text-right">
            <p className="text-slate-500">Total Loans</p>
            <p className="text-lg font-bold text-white mt-0.5">{customer.totalLoans || 0}</p>
          </div>
          <div className="text-right">
            <p className="text-slate-500">Active Loans</p>
            <p className="text-lg font-bold text-emerald-400 mt-0.5">{customer.activeLoans || 0}</p>
          </div>
        </div>
      </div>

      {/* Two Column Layout: Details & Documents */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Contact & KYC Info */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl border border-slate-800 space-y-6">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center space-x-2">
            <Shield className="w-4 h-4 text-emerald-400" />
            <span>Personal, Contact & KYC Information</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
              <span className="text-slate-500 block">Mobile Number</span>
              <span className="font-mono text-sm font-semibold text-white">{customer.mobile}</span>
            </div>

            <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
              <span className="text-slate-500 block">Alternate Mobile</span>
              <span className="font-mono text-sm font-semibold text-white">{customer.alternateMobile || 'None'}</span>
            </div>

            <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
              <span className="text-slate-500 block">Email Address</span>
              <span className="text-sm font-semibold text-white">{customer.email || 'None'}</span>
            </div>

            <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
              <span className="text-slate-500 block">Occupation & Monthly Income</span>
              <span className="text-sm font-semibold text-white">
                {customer.occupation || 'Self-employed'} (₹{customer.monthlyIncome?.toLocaleString() || 0}/mo)
              </span>
            </div>

            <div className="sm:col-span-2 p-3 rounded-xl bg-slate-900/60 border border-slate-800">
              <span className="text-slate-500 block">Full Residential Address</span>
              <span className="text-sm font-semibold text-white">
                {customer.address}, {customer.city}, {customer.state} - {customer.pincode}
              </span>
            </div>

            <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
              <span className="text-slate-500 block">Aadhaar Card (Masked)</span>
              <span className="font-mono text-sm font-semibold text-amber-400">
                {customer.aadhaarMasked || 'XXXX-XXXX-XXXX'}
              </span>
            </div>

            <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
              <span className="text-slate-500 block">PAN Card (Masked)</span>
              <span className="font-mono text-sm font-semibold text-amber-400">
                {customer.panMasked || 'XXXXX0000X'}
              </span>
            </div>
          </div>
        </div>

        {/* KYC Document Upload */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center space-x-2">
            <Upload className="w-4 h-4 text-blue-400" />
            <span>Upload KYC Document</span>
          </h3>

          {uploadMsg && (
            <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs">
              {uploadMsg}
            </div>
          )}

          <form onSubmit={handleUpload} className="space-y-3 text-xs">
            <div>
              <label className="block text-slate-400 mb-1">Document Type</label>
              <select
                value={uploadDocType}
                onChange={(e) => setUploadDocType(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
              >
                <option value="AADHAAR_FRONT">Aadhaar Front Image</option>
                <option value="AADHAAR_BACK">Aadhaar Back Image</option>
                <option value="PAN_CARD">PAN Card</option>
                <option value="CUSTOMER_PHOTO">Customer Photo</option>
                <option value="ADDRESS_PROOF">Address Proof</option>
                <option value="OTHER">Other Supporting Document</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-400 mb-1">Select File (PDF / Image)</label>
              <input
                type="file"
                required
                accept=".jpg,.jpeg,.png,.webp,.pdf"
                onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                className="w-full text-xs text-slate-400 file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:bg-blue-600 file:text-white hover:file:bg-blue-500"
              />
            </div>

            <button
              type="submit"
              disabled={uploading || !selectedFile}
              className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold disabled:opacity-40 transition-colors"
            >
              {uploading ? 'Uploading...' : 'Upload Document'}
            </button>
          </form>

          {/* Attached documents list */}
          <div className="pt-3 border-t border-slate-800">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-2">
              Attached Documents ({customer.documents?.length || 0})
            </span>
            {customer.documents?.length === 0 ? (
              <p className="text-xs text-slate-500">No documents uploaded yet.</p>
            ) : (
              <div className="space-y-2">
                {customer.documents.map((doc: any, i: number) => (
                  <div
                    key={i}
                    className="flex items-center justify-between p-2 rounded-lg bg-slate-900/80 border border-slate-800 text-xs"
                  >
                    <div className="truncate mr-2">
                      <span className="font-semibold text-white block truncate">{doc.fileName}</span>
                      <span className="text-[10px] text-slate-400 font-mono">{doc.docType}</span>
                    </div>
                    <a
                      href={backendFileUrl(doc.fileUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-400 hover:underline flex-shrink-0 text-[11px]"
                    >
                      View
                    </a>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Customer Loan History */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center space-x-2">
          <CreditCard className="w-4 h-4 text-amber-400" />
          <span>Customer Loan History</span>
        </h3>

        {customer.loans?.length === 0 ? (
          <p className="text-xs text-slate-500 py-4">No loans issued to this customer yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-900/80 text-slate-400 font-semibold uppercase tracking-wider text-[11px] border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">Loan ID</th>
                  <th className="py-3 px-4">Principal</th>
                  <th className="py-3 px-4">Interest Type</th>
                  <th className="py-3 px-4">Total Repayment</th>
                  <th className="py-3 px-4">Outstanding</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">View</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-medium">
                {customer.loans.map((l: any) => (
                  <tr key={l._id} className="hover:bg-slate-800/30">
                    <td className="py-3 px-4 font-mono font-bold text-amber-400">{l.loanId}</td>
                    <td className="py-3 px-4 font-semibold text-white">₹{l.principalAmount.toLocaleString()}</td>
                    <td className="py-3 px-4 text-slate-400">{l.interestType} ({l.interestRate}%)</td>
                    <td className="py-3 px-4 text-slate-300">₹{l.totalRepayment.toLocaleString()}</td>
                    <td className="py-3 px-4 font-bold text-rose-400">₹{l.outstandingTotal.toLocaleString()}</td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20">
                        {l.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Link
                        to={`/loans/${l._id}`}
                        className="text-blue-400 hover:underline font-semibold"
                      >
                        Inspect
                      </Link>
                    </td>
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
