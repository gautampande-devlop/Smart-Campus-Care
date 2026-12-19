import React, { useState, useEffect, useMemo } from 'react';
import {
  ShieldCheck,
  LogOut,
  Search,
  CheckCircle2,
  Clock,
  AlertCircle,
  Wrench,
  MapPin,
  User,
  Calendar,
  Building2,
  Database,
  Save,
  Home,
  SlidersHorizontal,
  Sparkles,
  Check,
  X,
} from 'lucide-react';
import { AdminUser, Complaint } from '../types';
import {
  subscribeToComplaints,
  updateComplaintStatusRecord,
  seedSampleComplaintsToFirestore,
} from '../services/firebaseService';
import { isFirebaseConfigured } from '../firebase/config';

interface AdminDashboardProps {
  admin: AdminUser;
  onLogout: () => void;
  onNavigateHome: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  admin,
  onLogout,
  onNavigateHome,
}) => {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [statusFilter, setStatusFilter] = useState<'All' | 'Pending' | 'In Progress' | 'Resolved'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingComplaint, setEditingComplaint] = useState<Complaint | null>(null);
  const [editStatus, setEditStatus] = useState<Complaint['status']>('Pending');
  const [editPriority, setEditPriority] = useState<Complaint['priority']>('Medium');
  const [editAssignedTo, setEditAssignedTo] = useState('');
  const [editRemarks, setEditRemarks] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = subscribeToComplaints((items) => {
      setComplaints(items);
    });
    return () => unsubscribe();
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const openManageModal = (complaint: Complaint) => {
    setEditingComplaint(complaint);
    setEditStatus(complaint.status);
    setEditPriority(complaint.priority);
    setEditAssignedTo(complaint.assignedTo || 'Estates & Maintenance Unit');
    setEditRemarks(complaint.remarks || '');
  };

  const handleSaveUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingComplaint) return;

    setIsSaving(true);
    try {
      await updateComplaintStatusRecord(editingComplaint.id, {
        status: editStatus,
        priority: editPriority,
        assignedTo: editAssignedTo.trim() || 'Campus Maintenance Desk',
        remarks: editRemarks.trim(),
      });
      showToast(`Ticket ${editingComplaint.id} updated to "${editStatus}".`);
      setEditingComplaint(null);
    } catch (err) {
      console.error('Failed to update complaint:', err);
      showToast('Failed to save update. Please check connection.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleQuickStatusChange = async (complaint: Complaint, newStatus: Complaint['status']) => {
    try {
      const defaultRemark =
        newStatus === 'In Progress'
          ? 'Technician assigned and inspection started.'
          : newStatus === 'Resolved'
          ? 'Issue resolved and verified by Campus Maintenance Officer.'
          : 'Re-opened for further review.';

      await updateComplaintStatusRecord(complaint.id, {
        status: newStatus,
        remarks: complaint.remarks || defaultRemark,
      });
      showToast(`Ticket ${complaint.id} marked as ${newStatus}.`);
    } catch (err) {
      console.error('Quick status update failed:', err);
    }
  };

  const handleSeedSamples = async () => {
    await seedSampleComplaintsToFirestore();
    showToast('Sample campus tickets synced to database.');
  };

  const totalCount = complaints.length;
  const pendingCount = complaints.filter((c) => c.status === 'Pending').length;
  const inProgressCount = complaints.filter((c) => c.status === 'In Progress').length;
  const resolvedCount = complaints.filter((c) => c.status === 'Resolved').length;

  const filteredComplaints = useMemo(() => {
    return complaints.filter((c) => {
      const matchesStatus = statusFilter === 'All' || c.status === statusFilter;
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        c.id.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.location.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        (c.studentName || '').toLowerCase().includes(q) ||
        (c.studentRollNo || '').toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [complaints, statusFilter, searchQuery]);

  const getStatusBadge = (status: Complaint['status']) => {
    switch (status) {
      case 'Resolved':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle2 className="w-3.5 h-3.5" /> Resolved
          </span>
        );
      case 'In Progress':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200">
            <Clock className="w-3.5 h-3.5" /> In Progress
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200">
            <AlertCircle className="w-3.5 h-3.5" /> Pending
          </span>
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-16">
      {/* Admin Top Header */}
      <header className="sticky top-0 z-30 bg-[#0b1f3a] text-white border-b border-slate-800 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-400/15 border border-amber-400/30 flex items-center justify-center text-amber-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[10px] uppercase font-bold tracking-wider text-amber-400">
                Indrashil University • Admin Cell
              </div>
              <h1 className="text-sm sm:text-base font-bold leading-tight">
                Campus Care Warden &amp; Staff Console
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/10 text-[11px] font-medium text-slate-200">
              <Database className="w-3.5 h-3.5 text-amber-400" />
              {isFirebaseConfigured ? 'Firebase Cloud Live' : 'Local Demo Mode'}
            </span>
            <button
              id="admin-home-btn"
              onClick={onNavigateHome}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-200 hover:text-white hover:bg-white/10 transition-colors flex items-center gap-1.5"
            >
              <Home className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Homepage</span>
            </button>
            <button
              id="admin-logout-btn"
              onClick={onLogout}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-600/90 hover:bg-red-700 text-white transition-colors flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-6">
        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-[#0b1f3a] via-[#122e56] to-[#1e3a8a] rounded-2xl p-6 text-white shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-300 uppercase tracking-wider mb-1">
              <Building2 className="w-3.5 h-3.5" />
              <span>{admin.department}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
              Welcome, {admin.name}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-1">
              Review student grievance tickets, assign campus maintenance teams, and update resolution statuses.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              id="admin-seed-samples-btn"
              onClick={handleSeedSamples}
              className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-semibold text-white transition-colors flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Sync Sample Tickets</span>
            </button>
          </div>
        </div>

        {/* Toast feedback */}
        {toastMessage && (
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold flex items-center gap-2 shadow-xs">
            <Check className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-2xs">
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Tickets</div>
            <div className="text-3xl font-extrabold text-slate-900 mt-1.5">{totalCount}</div>
            <div className="text-[11px] text-slate-500 mt-1">All campus grievances</div>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-amber-200/80 shadow-2xs">
            <div className="text-xs font-semibold text-amber-700 uppercase tracking-wider">Pending Review</div>
            <div className="text-3xl font-extrabold text-amber-600 mt-1.5">{pendingCount}</div>
            <div className="text-[11px] text-slate-500 mt-1">Awaiting technician assignment</div>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-blue-200/80 shadow-2xs">
            <div className="text-xs font-semibold text-blue-700 uppercase tracking-wider">In Progress</div>
            <div className="text-3xl font-extrabold text-blue-700 mt-1.5">{inProgressCount}</div>
            <div className="text-[11px] text-slate-500 mt-1">Active maintenance work</div>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-emerald-200/80 shadow-2xs">
            <div className="text-xs font-semibold text-emerald-700 uppercase tracking-wider">Resolved</div>
            <div className="text-3xl font-extrabold text-emerald-600 mt-1.5">{resolvedCount}</div>
            <div className="text-[11px] text-slate-500 mt-1">Verified &amp; closed tickets</div>
          </div>
        </div>

        {/* Search & Filters */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between shadow-2xs">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              id="admin-search-input"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by Ticket ID, title, student name, or location..."
              className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(['All', 'Pending', 'In Progress', 'Resolved'] as const).map((status) => (
              <button
                key={status}
                id={`admin-filter-${status.toLowerCase().replace(/\s+/g, '-')}`}
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  statusFilter === status
                    ? 'bg-[#0b1f3a] text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {/* Complaints Management List */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-blue-700" />
              <span>Active Grievance Queue ({filteredComplaints.length})</span>
            </h3>
          </div>

          {filteredComplaints.length === 0 ? (
            <div className="p-12 text-center text-slate-500 text-sm">
              No complaints match your current filter.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredComplaints.map((c) => (
                <div
                  key={c.id}
                  className="p-5 hover:bg-slate-50/70 transition-colors flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-2 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-blue-800 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded">
                        {c.id}
                      </span>
                      {getStatusBadge(c.status)}
                      <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                        {c.category}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-bold border ${
                          c.priority === 'High'
                            ? 'bg-red-50 text-red-700 border-red-200'
                            : c.priority === 'Medium'
                            ? 'bg-amber-50 text-amber-800 border-amber-200'
                            : 'bg-slate-50 text-slate-600 border-slate-200'
                        }`}
                      >
                        {c.priority} Priority
                      </span>
                    </div>

                    <h4 className="text-sm sm:text-base font-bold text-slate-900">{c.title}</h4>
                    <p className="text-xs text-slate-600 line-clamp-2">{c.description}</p>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 pt-1">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        {c.location}
                      </span>
                      <span className="flex items-center gap-1">
                        <User className="w-3.5 h-3.5 text-slate-400" />
                        {c.studentName || 'Student'} {c.studentRollNo ? `(${c.studentRollNo})` : ''}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        {c.createdAt}
                      </span>
                      {c.assignedTo && (
                        <span className="flex items-center gap-1 text-blue-700 font-medium">
                          <Wrench className="w-3.5 h-3.5" />
                          {c.assignedTo}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Quick Action Controls */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {c.status !== 'In Progress' && (
                      <button
                        onClick={() => handleQuickStatusChange(c, 'In Progress')}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200 transition-colors"
                      >
                        Mark In Progress
                      </button>
                    )}
                    {c.status !== 'Resolved' && (
                      <button
                        onClick={() => handleQuickStatusChange(c, 'Resolved')}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 transition-colors"
                      >
                        Mark Resolved
                      </button>
                    )}
                    <button
                      id={`admin-manage-btn-${c.id}`}
                      onClick={() => openManageModal(c)}
                      className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-[#0b1f3a] hover:bg-[#163761] text-white transition-colors"
                    >
                      Assign &amp; Update
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Edit / Update Status Modal */}
      {editingComplaint && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditingComplaint(null);
          }}
        >
          <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
            <div className="bg-[#0b1f3a] px-6 py-4 text-white flex items-center justify-between">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
                  Update Grievance Ticket
                </div>
                <h3 className="text-base font-bold font-mono">{editingComplaint.id}</h3>
              </div>
              <button
                onClick={() => setEditingComplaint(null)}
                className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveUpdate} className="p-6 space-y-4">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                <div className="font-bold text-slate-900">{editingComplaint.title}</div>
                <div className="text-slate-500 mt-0.5">{editingComplaint.location}</div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                    Resolution Status
                  </label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as Complaint['status'])}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                  >
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Resolved">Resolved</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                    Priority Level
                  </label>
                  <select
                    value={editPriority}
                    onChange={(e) => setEditPriority(e.target.value as Complaint['priority'])}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                  Assigned Department / Technician
                </label>
                <input
                  type="text"
                  value={editAssignedTo}
                  onChange={(e) => setEditAssignedTo(e.target.value)}
                  placeholder="e.g., Estates & Electrical Unit (Mr. Patel)"
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                  Official Department Remarks
                </label>
                <textarea
                  rows={3}
                  value={editRemarks}
                  onChange={(e) => setEditRemarks(e.target.value)}
                  placeholder="Enter inspection notes, technician updates, or resolution summary..."
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingComplaint(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-blue-700 hover:bg-blue-800 disabled:bg-blue-400 transition-colors flex items-center gap-1.5"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{isSaving ? 'Saving...' : 'Save Changes'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
