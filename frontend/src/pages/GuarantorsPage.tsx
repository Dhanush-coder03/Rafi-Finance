import React, { useState, useEffect } from 'react';
import {
  UserCheck,
  Search,
  Plus,
  Phone,
  MapPin,
  Briefcase,
  X,
  CreditCard,
  Shield,
  Pencil,
  Trash2,
} from 'lucide-react';
import { axiosClient } from '../api/axiosClient';
import { toast } from '../components/ui/Toast';

export const GuarantorsPage: React.FC = () => {
  const [guarantors, setGuarantors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGuarantor, setEditingGuarantor] = useState<any | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    fullName: '',
    relationship: 'Friend',
    mobile: '',
    alternateMobile: '',
    address: '',
    occupation: '',
    aadhaarNumber: '',
    panNumber: '',
    remarks: '',
  });

  const fetchGuarantors = async () => {
    try {
      setLoading(true);
      const res = await axiosClient.get(`/guarantors?search=${encodeURIComponent(search)}`);
      if (res.data.success) {
        setGuarantors(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGuarantors();
  }, []);

  const handleOpenCreate = () => {
    setEditingGuarantor(null);
    setFormData({
      fullName: '',
      relationship: 'Friend',
      mobile: '',
      alternateMobile: '',
      address: '',
      occupation: '',
      aadhaarNumber: '',
      panNumber: '',
      remarks: '',
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (g: any) => {
    setEditingGuarantor(g);
    setFormData({
      fullName: g.fullName || '',
      relationship: g.relationship || 'Friend',
      mobile: g.mobile || '',
      alternateMobile: g.alternateMobile || '',
      address: g.address || '',
      occupation: g.occupation || '',
      aadhaarNumber: g.aadhaarNumber || '',
      panNumber: g.panNumber || '',
      remarks: g.remarks || '',
    });
    setIsModalOpen(true);
  };

  const handleDeleteGuarantor = async (id: string, name: string) => {
    if (!window.confirm(`Are you sure you want to delete guarantor "${name}"?`)) return;
    try {
      const res = await axiosClient.delete(`/guarantors/${id}`);
      if (res.data.success) {
        toast.success('Guarantor Deleted', `${name} deleted successfully.`);
        fetchGuarantors();
      }
    } catch (err: any) {
      toast.error('Deletion Failed', err.response?.data?.message || 'Failed to delete guarantor');
    }
  };

  const handleCreateGuarantor = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    // Validation
    if (!formData.fullName.trim()) {
      toast.error('Missing Required Field', 'Please enter Guarantor Full Name');
      return;
    }
    if (!formData.mobile.trim() || formData.mobile.trim().length < 10) {
      toast.error('Invalid Mobile Number', 'Please enter a valid 10-digit mobile number');
      return;
    }
    if (!formData.address.trim()) {
      toast.error('Missing Required Field', 'Please enter Guarantor Address');
      return;
    }

    setSubmitting(true);
    try {
      if (editingGuarantor) {
        // UPDATE via PUT /api/guarantors/:id
        const res = await axiosClient.put(`/guarantors/${editingGuarantor._id}`, formData);
        if (res.data.success) {
          toast.success('Guarantor Updated', `${formData.fullName} updated successfully!`);
          setIsModalOpen(false);
          setEditingGuarantor(null);
          fetchGuarantors();
        }
      } else {
        // CREATE via POST /api/guarantors
        const res = await axiosClient.post('/guarantors', formData);
        if (res.data.success) {
          toast.success('Guarantor Added', `${res.data.data.fullName} registered successfully!`);
          setIsModalOpen(false);
          setEditingGuarantor(null);
          fetchGuarantors();
        }
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to save guarantor';
      setErrorMsg(msg);
      toast.error('Operation Failed', msg);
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
            <UserCheck className="w-6 h-6 text-emerald-400" />
            <span>Guarantor Management</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Registered financial guarantors, relationships and backed loan commitments
          </p>
        </div>

        <button
          onClick={handleOpenCreate}
          className="flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-lg shadow-emerald-600/20 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Guarantor</span>
        </button>
      </div>

      {/* Search Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          fetchGuarantors();
        }}
        className="flex items-center gap-3 max-w-md"
      >
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search guarantor name, mobile, ID..."
            className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
          />
        </div>
        <button
          type="submit"
          className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white border border-slate-700 transition-colors"
        >
          Search
        </button>
      </form>

      {/* Guarantors Table */}
      <div className="glass-panel rounded-2xl overflow-hidden border border-slate-800">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-900/80 text-slate-400 font-semibold uppercase tracking-wider text-[11px] border-b border-slate-800">
              <tr>
                <th className="py-3.5 px-4">Guarantor ID</th>
                <th className="py-3.5 px-4">Guarantor Name</th>
                <th className="py-3.5 px-4">Relationship</th>
                <th className="py-3.5 px-4">Mobile</th>
                <th className="py-3.5 px-4">Address</th>
                <th className="py-3.5 px-4">Aadhaar (Masked)</th>
                <th className="py-3.5 px-4">Backed Loans</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-medium">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-500">
                    Loading guarantors...
                  </td>
                </tr>
              ) : guarantors.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-500">
                    No guarantors registered yet.
                  </td>
                </tr>
              ) : (
                guarantors.map((g) => (
                  <tr key={g._id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-amber-400">
                      {g.guarantorId}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-white">
                      {g.fullName}
                    </td>
                    <td className="py-3.5 px-4 text-slate-300">
                      <span className="px-2 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-[10px]">
                        {g.relationship}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-400">
                      {g.mobile}
                    </td>
                    <td className="py-3.5 px-4 text-slate-400 truncate max-w-xs">
                      {g.address}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-400">
                      {g.aadhaarMasked || 'XXXX-XXXX-XXXX'}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-semibold text-emerald-400 font-mono">
                        {g.supportedLoans?.length || 0} Loan(s)
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end space-x-1.5">
                        <button
                          onClick={() => handleOpenEdit(g)}
                          className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-400 hover:bg-amber-500/30 transition-colors font-medium text-xs cursor-pointer"
                          title="Edit Guarantor"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">Edit</span>
                        </button>
                        <button
                          onClick={() => handleDeleteGuarantor(g._id, g.fullName)}
                          className="inline-flex items-center p-1 rounded-lg bg-rose-500/15 text-rose-400 hover:bg-rose-500/30 transition-colors font-medium text-xs cursor-pointer"
                          title="Delete Guarantor"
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

      {/* Add Guarantor Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
          <div className="glass-panel w-full max-w-lg p-5 sm:p-6 rounded-3xl border border-slate-700 shadow-2xl relative my-8">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-5">
              <h3 className="text-base font-bold text-white flex items-center space-x-2">
                <UserCheck className="w-5 h-5 text-emerald-400" />
                <span>{editingGuarantor ? 'Edit Financial Guarantor' : 'Register Financial Guarantor'}</span>
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {errorMsg && (
              <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleCreateGuarantor} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
                  placeholder="e.g. S. Venkatesan"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1">Relationship with Borrower *</label>
                  <input
                    type="text"
                    required
                    value={formData.relationship}
                    onChange={(e) => setFormData({ ...formData, relationship: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
                    placeholder="e.g. Brother, Partner, Colleague"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 mb-1">Mobile Number (10 Digits) *</label>
                  <input
                    type="text"
                    required
                    maxLength={10}
                    value={formData.mobile}
                    onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
                    placeholder="e.g. 9840123456"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 mb-1">Address *</label>
                <input
                  type="text"
                  required
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
                  placeholder="Street Address, City, State"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1">Occupation</label>
                  <input
                    type="text"
                    value={formData.occupation}
                    onChange={(e) => setFormData({ ...formData, occupation: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
                    placeholder="e.g. Business Owner"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 mb-1">PAN Card Number</label>
                  <input
                    type="text"
                    value={formData.panNumber}
                    onChange={(e) => setFormData({ ...formData, panNumber: e.target.value.toUpperCase() })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white uppercase"
                    placeholder="e.g. ABCDE1234F"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 mb-1">Aadhaar Number (12 Digits)</label>
                <input
                  type="text"
                  maxLength={12}
                  value={formData.aadhaarNumber}
                  onChange={(e) => setFormData({ ...formData, aadhaarNumber: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
                  placeholder="12 digit Aadhaar"
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1">Remarks / Guarantee Scope</label>
                <textarea
                  rows={2}
                  value={formData.remarks}
                  onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
                  placeholder="e.g. Backing business expansion loan up to ₹5,00,000"
                />
              </div>

              <div className="pt-3 flex justify-end space-x-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl disabled:opacity-40"
                >
                  {submitting
                    ? 'Saving...'
                    : editingGuarantor
                      ? 'Update Guarantor'
                      : 'Add Guarantor'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
