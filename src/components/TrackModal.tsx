import React, { useState, useEffect } from 'react';
import { X, Search, Clock, CheckCircle2, AlertCircle, Wrench } from 'lucide-react';
import { Complaint } from '../types';
import { getStoredComplaints } from '../utils/complaintStorage';
import { findComplaintById } from '../services/firebaseService';

interface TrackModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenLogin: (role: 'student' | 'admin') => void;
}

interface DemoTicket {
  id: string;
  category: string;
  location: string;
  status: 'In Progress' | 'Pending Review' | 'Resolved';
  submittedOn: string;
  assignedTo: string;
  notes: string;
}

function toDemoTicket(c: Complaint): DemoTicket {
  return {
    id: c.id,
    category: `${c.category} — ${c.title}`,
    location: c.location,
    status: c.status === 'Pending' ? 'Pending Review' : c.status,
    submittedOn: c.createdAt,
    assignedTo: c.assignedTo || 'Campus Maintenance Desk',
    notes: c.remarks || c.description,
  };
}

export const TrackModal: React.FC<TrackModalProps> = ({ isOpen, onClose, onOpenLogin }) => {
  const [ticketQuery, setTicketQuery] = useState('');
  const [recentTickets, setRecentTickets] = useState<DemoTicket[]>(() =>
    getStoredComplaints().slice(0, 3).map(toDemoTicket)
  );
  const [selectedTicket, setSelectedTicket] = useState<DemoTicket | null>(() => {
    const first = getStoredComplaints()[0];
    return first ? toDemoTicket(first) : null;
  });
  const [notFoundError, setNotFoundError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      const latest = getStoredComplaints().slice(0, 3).map(toDemoTicket);
      setRecentTickets(latest);
      if (latest.length > 0 && !ticketQuery) {
        setSelectedTicket(latest[0]);
      }
      setNotFoundError(null);
    }
  }, [isOpen, ticketQuery]);

  if (!isOpen) return null;

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const query = ticketQuery.trim().toUpperCase();
    if (!query) return;

    setNotFoundError(null);
    const found = await findComplaintById(query);
    if (found) {
      setSelectedTicket(toDemoTicket(found));
    } else {
      setSelectedTicket(null);
      setNotFoundError(`No complaint found matching "${query}". Please verify your Ticket ID.`);
    }
  };

  const getStatusBadge = (status: DemoTicket['status']) => {
    switch (status) {
      case 'Resolved':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
            <CheckCircle2 className="w-3.5 h-3.5" /> Resolved
          </span>
        );
      case 'In Progress':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 border border-blue-200">
            <Clock className="w-3.5 h-3.5" /> In Progress
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-200">
            <AlertCircle className="w-3.5 h-3.5" /> Pending Review
          </span>
        );
    }
  };

  return (
    <div
      id="track-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs transition-opacity"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        id="track-modal-card"
        className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[#0b1f3a] to-[#163761] p-5 text-white relative">
          <button
            id="track-modal-close-btn"
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
            aria-label="Close track dialog"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2 text-xs uppercase font-bold tracking-wider text-amber-400 mb-1">
            <span>Indrashil University</span>
            <span>•</span>
            <span>Live Status Tracker</span>
          </div>
          <h3 className="text-xl font-bold">Track Campus Complaint</h3>
          <p className="text-xs text-slate-300 mt-0.5">
            Enter your ticket tracking ID to view real-time redressal progress.
          </p>
        </div>

        {/* Search Bar */}
        <div className="p-5 border-b border-slate-100 bg-slate-50">
          <form onSubmit={handleSearch} className="flex gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                id="ticket-search-input"
                type="text"
                value={ticketQuery}
                onChange={(e) => setTicketQuery(e.target.value)}
                placeholder="Enter Ticket ID (e.g., IU-2024-1042)"
                className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600 font-mono"
              />
            </div>
            <button
              id="ticket-search-btn"
              type="submit"
              className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold rounded-lg transition-colors shrink-0"
            >
              Track
            </button>
          </form>

          {/* Quick sample chips */}
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
            <span className="text-[11px]">Recent tickets:</span>
            {recentTickets.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setNotFoundError(null);
                  setSelectedTicket(t);
                }}
                className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-200/80 hover:bg-blue-100 hover:text-blue-900 transition-colors"
              >
                {t.id}
              </button>
            ))}
          </div>

          {notFoundError && (
            <div className="mt-3 p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs">
              {notFoundError}
            </div>
          )}
        </div>

        {/* Ticket Details */}
        <div className="p-5">
          {selectedTicket ? (
            <div className="space-y-4">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-xs font-mono font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded">
                    {selectedTicket.id}
                  </span>
                  <h4 className="text-base font-bold text-slate-900 mt-1.5">
                    {selectedTicket.category}
                  </h4>
                  <p className="text-xs text-slate-500">{selectedTicket.location}</p>
                </div>
                <div>{getStatusBadge(selectedTicket.status)}</div>
              </div>

              {/* Progress Milestones */}
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-3">
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Resolution Milestones
                </div>
                
                <div className="flex items-center gap-3 text-xs">
                  <div className="w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <div className="font-semibold text-slate-800">Complaint Logged</div>
                    <div className="text-slate-500 text-[11px]">{selectedTicket.submittedOn}</div>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-xs">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                    selectedTicket.status !== 'Pending Review' ? 'bg-emerald-500 text-white' : 'bg-slate-300 text-slate-600'
                  }`}>
                    <Wrench className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <div className="font-semibold text-slate-800">Assigned: {selectedTicket.assignedTo}</div>
                    <div className="text-slate-500 text-[11px]">{selectedTicket.notes}</div>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-xs">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                    selectedTicket.status === 'Resolved' ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-400'
                  }`}>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <div className="font-semibold text-slate-800">Final Closure &amp; Verification</div>
                    <div className="text-slate-500 text-[11px]">
                      {selectedTicket.status === 'Resolved' ? 'Issue resolved & signed off by student.' : 'Pending onsite technical sign-off.'}
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenLogin('student');
                  }}
                  className="text-xs text-blue-700 font-semibold hover:underline"
                >
                  Log in to see all your active complaints →
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium rounded-lg transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          ) : (
            <div className="text-center py-8 text-slate-500 text-xs">
              Enter a valid ticket number above to preview status.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
