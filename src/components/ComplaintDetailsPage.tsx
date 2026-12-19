import React, { useState } from 'react';
import { 
  ArrowLeft, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  MapPin, 
  Calendar, 
  Tag, 
  Copy, 
  Check, 
  ShieldCheck, 
  User, 
  Building2, 
  Zap, 
  Wind, 
  Lightbulb, 
  Droplets, 
  Wifi, 
  Sparkles, 
  Home, 
  Armchair, 
  HelpCircle,
  Wrench,
  ArrowDown,
  Printer,
  Share2,
  FileText
} from 'lucide-react';
import { Complaint, ComplaintCategory, StudentUser } from '../types';

interface ComplaintDetailsPageProps {
  complaint: Complaint;
  user?: StudentUser;
  onNavigateBack: () => void;
  onNavigateNewComplaint?: () => void;
}

export const ComplaintDetailsPage: React.FC<ComplaintDetailsPageProps> = ({
  complaint,
  user,
  onNavigateBack,
  onNavigateNewComplaint,
}) => {
  const [copiedId, setCopiedId] = useState(false);

  const handleCopyId = () => {
    navigator.clipboard.writeText(complaint.id);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  // Category Icon helper
  const getCategoryIcon = (category: ComplaintCategory | string) => {
    switch (category) {
      case 'Electricity':
        return <Zap className="w-4 h-4 text-amber-600" />;
      case 'Fan':
        return <Wind className="w-4 h-4 text-cyan-600" />;
      case 'Light':
        return <Lightbulb className="w-4 h-4 text-yellow-600" />;
      case 'Water':
        return <Droplets className="w-4 h-4 text-blue-600" />;
      case 'Wi-Fi':
        return <Wifi className="w-4 h-4 text-indigo-600" />;
      case 'Cleaning':
        return <Sparkles className="w-4 h-4 text-emerald-600" />;
      case 'Room':
        return <Home className="w-4 h-4 text-teal-600" />;
      case 'Furniture':
        return <Armchair className="w-4 h-4 text-amber-700" />;
      case 'Other':
      default:
        return <HelpCircle className="w-4 h-4 text-slate-500" />;
    }
  };

  // Timeline Step Status Helper
  // Step 1: Submitted
  // Step 2: In Progress
  // Step 3: Resolved
  const getStepState = (step: 'Submitted' | 'In Progress' | 'Resolved') => {
    if (step === 'Submitted') {
      return {
        isCurrent: complaint.status === 'Pending',
        isCompleted: true,
        label: 'Submitted',
        desc: `Logged on ${complaint.createdAt}`,
      };
    }
    if (step === 'In Progress') {
      return {
        isCurrent: complaint.status === 'In Progress',
        isCompleted: complaint.status === 'In Progress' || complaint.status === 'Resolved',
        label: 'In Progress',
        desc: complaint.status === 'In Progress'
          ? (complaint.assignedTo ? `Assigned to ${complaint.assignedTo}` : 'Technician inspecting')
          : complaint.status === 'Resolved'
          ? 'Inspection completed'
          : 'Pending department allocation',
      };
    }
    if (step === 'Resolved') {
      return {
        isCurrent: complaint.status === 'Resolved',
        isCompleted: complaint.status === 'Resolved',
        label: 'Resolved',
        desc: complaint.status === 'Resolved'
          ? (complaint.remarks || 'Issue resolved and verified')
          : 'Awaiting completion of repair',
      };
    }
    return { isCurrent: false, isCompleted: false, label: step, desc: '' };
  };

  const stepSubmitted = getStepState('Submitted');
  const stepInProgress = getStepState('In Progress');
  const stepResolved = getStepState('Resolved');

  // Status visual badge
  const renderStatusBadge = () => {
    switch (complaint.status) {
      case 'Pending':
        return (
          <span 
            id="details-status-badge"
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs sm:text-sm font-bold bg-amber-50 text-amber-800 border border-amber-300 shadow-2xs"
          >
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
            <AlertCircle className="w-4 h-4 text-amber-600" />
            <span>Pending Allocation</span>
          </span>
        );
      case 'In Progress':
        return (
          <span 
            id="details-status-badge"
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs sm:text-sm font-bold bg-blue-50 text-blue-800 border border-blue-300 shadow-2xs"
          >
            <span className="w-2 h-2 rounded-full bg-blue-600" />
            <Clock className="w-4 h-4 text-blue-600" />
            <span>In Progress</span>
          </span>
        );
      case 'Resolved':
        return (
          <span 
            id="details-status-badge"
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs sm:text-sm font-bold bg-emerald-50 text-emerald-800 border border-emerald-300 shadow-2xs"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-600" />
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Resolved</span>
          </span>
        );
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      {/* Top Navigation & Header Bar */}
      <div className="flex items-center justify-between gap-4">
        <button
          id="complaint-details-back-btn"
          onClick={onNavigateBack}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold text-slate-700 hover:text-slate-900 bg-white hover:bg-slate-100 border border-slate-200 transition-colors shadow-2xs"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        <div className="flex items-center gap-2">
          {/* Copy Complaint ID button */}
          <button
            id="details-copy-id-btn"
            onClick={handleCopyId}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-mono text-xs font-bold text-blue-800 bg-blue-50 hover:bg-blue-100 border border-blue-200 transition-colors"
            title="Copy Complaint ID"
          >
            <span>{complaint.id}</span>
            {copiedId ? (
              <Check className="w-3.5 h-3.5 text-emerald-600" />
            ) : (
              <Copy className="w-3.5 h-3.5 text-blue-600 opacity-70" />
            )}
          </button>
        </div>
      </div>

      {/* Main Complaint Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        {/* Header Ribbon */}
        <div className="bg-gradient-to-r from-[#0b1f3a] via-[#0f294a] to-[#1e3a8a] p-6 sm:p-8 text-white">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-md bg-white/10 text-amber-300 border border-white/20">
                Ticket #{complaint.id}
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium bg-white/10 px-2.5 py-1 rounded-md border border-white/10 text-slate-200">
                {getCategoryIcon(complaint.category)}
                <span>{complaint.category}</span>
              </span>
            </div>

            {/* Current Status Badge */}
            <div>{renderStatusBadge()}</div>
          </div>

          <h1 id="details-complaint-title" className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-white tracking-tight leading-snug">
            {complaint.title}
          </h1>

          <p className="text-xs sm:text-sm text-slate-300 mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              <span>Submitted: <strong>{complaint.createdAt}</strong></span>
            </span>
            {complaint.updatedAt && (
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                <span>Updated: <strong>{complaint.updatedAt}</strong></span>
              </span>
            )}
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-slate-400" />
              <span>Location: <strong>{complaint.location}</strong></span>
            </span>
          </p>
        </div>

        {/* Content Body */}
        <div className="p-6 sm:p-8 space-y-8">
          {/* ================= STATUS TIMELINE ================= */}
          <div id="complaint-status-timeline" className="bg-slate-50/80 rounded-2xl border border-slate-200 p-5 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-600 flex items-center gap-2">
                <Clock className="w-4 h-4 text-blue-700" />
                <span>Status Timeline</span>
              </h2>
              <span className="text-xs font-medium text-slate-500">
                Current: <strong className="text-slate-800">{complaint.status}</strong>
              </span>
            </div>

            {/* Visual Timeline Stepper: Submitted ↓ In Progress ↓ Resolved */}
            <div className="space-y-3">
              {/* 1. Submitted */}
              <div 
                id="timeline-step-submitted"
                className={`flex items-start gap-4 p-3.5 rounded-xl border transition-all ${
                  stepSubmitted.isCurrent 
                    ? 'bg-amber-50/80 border-amber-300 ring-2 ring-amber-400/30 shadow-xs' 
                    : stepSubmitted.isCompleted
                    ? 'bg-emerald-50/50 border-emerald-200'
                    : 'bg-white border-slate-200'
                }`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 font-bold text-xs ${
                  stepSubmitted.isCurrent
                    ? 'bg-amber-500 text-white ring-4 ring-amber-100'
                    : 'bg-emerald-600 text-white'
                }`}>
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-slate-900">
                      1. Submitted
                    </span>
                    {stepSubmitted.isCurrent && (
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-200 text-amber-900">
                        Current Status
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-600 mt-0.5">
                    {stepSubmitted.desc}
                  </p>
                </div>
              </div>

              {/* Down Arrow separator */}
              <div className="flex justify-center -my-1">
                <ArrowDown className="w-4 h-4 text-slate-400" />
              </div>

              {/* 2. In Progress */}
              <div 
                id="timeline-step-in-progress"
                className={`flex items-start gap-4 p-3.5 rounded-xl border transition-all ${
                  stepInProgress.isCurrent 
                    ? 'bg-blue-50 border-blue-400 ring-2 ring-blue-500/30 shadow-xs' 
                    : stepInProgress.isCompleted
                    ? 'bg-emerald-50/50 border-emerald-200'
                    : 'bg-white border-slate-200 opacity-60'
                }`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 font-bold text-xs ${
                  stepInProgress.isCurrent
                    ? 'bg-blue-700 text-white ring-4 ring-blue-100 animate-pulse'
                    : stepInProgress.isCompleted
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-200 text-slate-600'
                }`}>
                  <Clock className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-slate-900">
                      2. In Progress
                    </span>
                    {stepInProgress.isCurrent && (
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-blue-200 text-blue-900">
                        Current Status
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-600 mt-0.5">
                    {stepInProgress.desc}
                  </p>
                </div>
              </div>

              {/* Down Arrow separator */}
              <div className="flex justify-center -my-1">
                <ArrowDown className="w-4 h-4 text-slate-400" />
              </div>

              {/* 3. Resolved */}
              <div 
                id="timeline-step-resolved"
                className={`flex items-start gap-4 p-3.5 rounded-xl border transition-all ${
                  stepResolved.isCurrent 
                    ? 'bg-emerald-50 border-emerald-400 ring-2 ring-emerald-500/30 shadow-xs' 
                    : 'bg-white border-slate-200 opacity-60'
                }`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 font-bold text-xs ${
                  stepResolved.isCurrent
                    ? 'bg-emerald-600 text-white ring-4 ring-emerald-100'
                    : 'bg-slate-200 text-slate-600'
                }`}>
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-slate-900">
                      3. Resolved
                    </span>
                    {stepResolved.isCurrent && (
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-200 text-emerald-900">
                        Current Status (Completed)
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-600 mt-0.5">
                    {stepResolved.desc}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* ================= COMPLAINT DETAILS SUMMARY GRID ================= */}
          <div className="space-y-4">
            <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-600 flex items-center gap-2">
              <FileText className="w-4 h-4 text-blue-700" />
              <span>Grievance Information</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs">
              {/* Complaint ID */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-[10px] uppercase font-bold text-slate-500">Complaint ID</div>
                <div className="font-mono font-bold text-blue-800 text-sm mt-1">
                  {complaint.id}
                </div>
              </div>

              {/* Category */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-[10px] uppercase font-bold text-slate-500">Category</div>
                <div className="flex items-center gap-1.5 font-bold text-slate-800 text-sm mt-1">
                  {getCategoryIcon(complaint.category)}
                  <span>{complaint.category}</span>
                </div>
              </div>

              {/* Current Status */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-[10px] uppercase font-bold text-slate-500">Current Status</div>
                <div className="font-bold text-slate-800 text-sm mt-1">
                  {complaint.status}
                </div>
              </div>

              {/* Location */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 sm:col-span-2">
                <div className="text-[10px] uppercase font-bold text-slate-500">Location</div>
                <div className="flex items-center gap-1.5 font-bold text-slate-800 text-sm mt-1">
                  <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                  <span>{complaint.location}</span>
                </div>
              </div>

              {/* Submitted Date */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-[10px] uppercase font-bold text-slate-500">Submitted Date</div>
                <div className="flex items-center gap-1.5 font-bold text-slate-800 text-sm mt-1">
                  <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
                  <span>{complaint.createdAt}</span>
                </div>
              </div>
            </div>
          </div>

          {/* ================= DETAILED DESCRIPTION ================= */}
          <div className="space-y-2">
            <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-600">
              Description
            </h2>
            <div 
              id="details-description-box"
              className="p-5 rounded-2xl bg-slate-50 border border-slate-200 text-slate-800 text-sm leading-relaxed whitespace-pre-wrap"
            >
              {complaint.description || 'No detailed description provided.'}
            </div>
          </div>

          {/* Department / Technician Notes */}
          <div className="p-5 rounded-2xl bg-blue-50/60 border border-blue-200 space-y-2">
            <div className="flex items-center gap-2 text-blue-900 font-bold text-xs sm:text-sm">
              <ShieldCheck className="w-4 h-4 text-blue-700" />
              <span>IU Central Maintenance Unit Notes</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-700">
              <div>
                <strong className="text-slate-900">Assigned To:</strong>{' '}
                {complaint.assignedTo || 'Under Review by Campus Maintenance Desk'}
              </div>
              <div>
                <strong className="text-slate-900">Priority Level:</strong>{' '}
                <span className={`px-2 py-0.5 rounded font-bold ${
                  complaint.priority === 'High' ? 'bg-red-100 text-red-800' :
                  complaint.priority === 'Medium' ? 'bg-amber-100 text-amber-800' :
                  'bg-slate-200 text-slate-800'
                }`}>
                  {complaint.priority || 'Medium'} Priority
                </span>
              </div>
            </div>
            {complaint.remarks && (
              <div className="pt-2 border-t border-blue-200/60 text-xs text-slate-700">
                <strong className="text-slate-900">Official Remark:</strong> {complaint.remarks}
              </div>
            )}
          </div>
        </div>

        {/* Card Footer Actions */}
        <div className="p-6 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
          <button
            id="details-bottom-back-btn"
            onClick={onNavigateBack}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-white hover:bg-slate-100 text-slate-700 text-xs sm:text-sm font-bold border border-slate-200 transition-colors inline-flex items-center justify-center gap-2 shadow-2xs"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Complaints</span>
          </button>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            {onNavigateNewComplaint && (
              <button
                id="details-lodge-another-btn"
                onClick={onNavigateNewComplaint}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs sm:text-sm font-bold transition-colors inline-flex items-center justify-center gap-2 shadow-xs"
              >
                <span>Lodge Another Complaint</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
