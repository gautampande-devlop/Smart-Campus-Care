import React, { useState, FormEvent } from 'react';
import { 
  GraduationCap, 
  ArrowLeft, 
  Send, 
  X, 
  CheckCircle2, 
  AlertCircle, 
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
  Clock,
  ShieldCheck,
  MapPin,
  FileText,
  Tag,
  PlusCircle,
  RotateCcw
} from 'lucide-react';
import { StudentUser, Complaint, ComplaintCategory } from '../types';
import { COMPLAINT_CATEGORIES } from '../utils/complaintStorage';
import { createComplaintRecord } from '../services/firebaseService';

interface NewComplaintPageProps {
  user: StudentUser | null;
  onCancel: () => void;
  onSuccessNavigate: (complaint: Complaint) => void;
}

export const NewComplaintPage: React.FC<NewComplaintPageProps> = ({
  user,
  onCancel,
  onSuccessNavigate,
}) => {
  // Form fields
  const [title, setTitle] = useState('');
  const [location, setLocation] = useState(
    user?.hostelBlock && user?.roomNo 
      ? `${user.hostelBlock}, ${user.roomNo}` 
      : 'Hostel Block-B, Room 312'
  );
  const [category, setCategory] = useState<ComplaintCategory>('Electricity');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<Complaint['priority']>('Medium');

  // Validation state
  const [touched, setTouched] = useState({
    title: false,
    location: false,
    category: false,
    description: false,
  });
  const [submittedAttempt, setSubmittedAttempt] = useState(false);

  // Success & submitting state
  const [submittedComplaint, setSubmittedComplaint] = useState<Complaint | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Validation logic
  const isTitleValid = title.trim().length >= 3;
  const isLocationValid = location.trim().length >= 3;
  const isCategoryValid = Boolean(category);
  const isDescriptionValid = description.trim().length >= 10;

  const errors = {
    title: !isTitleValid ? 'Please enter a descriptive complaint title (at least 3 characters).' : null,
    location: !isLocationValid ? 'Please specify the exact room, floor, or block location.' : null,
    category: !isCategoryValid ? 'Please choose an appropriate complaint category.' : null,
    description: !isDescriptionValid ? 'Please describe the problem in detail (minimum 10 characters).' : null,
  };

  const getCategoryIcon = (cat: ComplaintCategory) => {
    switch (cat) {
      case 'Electricity':
        return <Zap className="w-4 h-4 text-amber-500" />;
      case 'Fan':
        return <Wind className="w-4 h-4 text-cyan-600" />;
      case 'Light':
        return <Lightbulb className="w-4 h-4 text-yellow-500" />;
      case 'Water':
        return <Droplets className="w-4 h-4 text-blue-500" />;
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

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmittedAttempt(true);

    if (!isTitleValid || !isLocationValid || !isCategoryValid || !isDescriptionValid || isSubmitting) {
      return;
    }

    setIsSubmitting(true);
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const newId = `IU-2024-${Math.floor(1000 + Math.random() * 9000)}`;
    const userId = user?.uid || `student-${(user?.enrollmentNo || 'IU2022CSE045').toLowerCase()}`;

    const newComplaint: Complaint = {
      id: newId,
      complaintId: newId,
      userId,
      title: title.trim(),
      category: category,
      location: location.trim(),
      description: description.trim(),
      status: 'Pending',
      createdAt: `Today, ${timestamp}`,
      updatedAt: `Today, ${timestamp}`,
      priority: priority,
      assignedTo: 'Central Care Desk (Routing)',
      remarks: 'Complaint registered. Assigned officer will inspect and update status.',
      studentName: user?.name || 'Aarav Sharma',
      studentRollNo: user?.enrollmentNo || 'IU2022CSE045',
    };

    try {
      const saved = await createComplaintRecord(newComplaint, userId);
      setSubmittedComplaint(saved);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetForm = () => {
    setTitle('');
    setLocation(
      user?.hostelBlock && user?.roomNo 
        ? `${user.hostelBlock}, ${user.roomNo}` 
        : 'Hostel Block-B, Room 312'
    );
    setCategory('Electricity');
    setDescription('');
    setPriority('Medium');
    setSubmittedAttempt(false);
    setTouched({
      title: false,
      location: false,
      category: false,
      description: false,
    });
    setSubmittedComplaint(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 selection:bg-blue-100 selection:text-blue-900 pb-16">
      {/* Top Header / Context Navigation Bar */}
      <header className="sticky top-0 z-30 bg-[#0b1f3a] text-white border-b border-slate-800 shadow-md">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              id="back-to-dashboard-btn"
              onClick={onCancel}
              className="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition-colors flex items-center gap-1.5 text-xs font-semibold"
              title="Return to previous screen"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Back</span>
            </button>
            <div className="h-5 w-[1px] bg-slate-700 mx-1 hidden sm:block" />
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-blue-600 text-amber-300 flex items-center justify-center font-bold">
                <GraduationCap className="w-4 h-4" />
              </div>
              <div>
                <span className="text-sm font-bold tracking-tight">Smart Campus Care IU</span>
                <span className="text-xs text-slate-400 block -mt-0.5 sm:inline sm:mt-0 sm:ml-2">
                  • New Complaint Registration
                </span>
              </div>
            </div>
          </div>

          <button
            id="cancel-complaint-header-btn"
            onClick={onCancel}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
          >
            Cancel
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {/* If successfully submitted, render prominent confirmation view */}
        {submittedComplaint ? (
          <div 
            id="complaint-submission-success-card"
            className="bg-white rounded-2xl border border-emerald-200/90 p-6 sm:p-8 shadow-sm animate-in fade-in zoom-in-95 duration-200"
          >
            <div className="text-center max-w-lg mx-auto">
              <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-4 border border-emerald-200 shadow-xs">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                Grievance Submitted Successfully
              </span>
              <h2 className="text-2xl font-extrabold text-slate-900 mt-3 tracking-tight">
                Complaint Registered!
              </h2>
              <p className="text-sm text-slate-600 mt-2">
                Your campus service request has been registered and stored in the Indrashil University maintenance system.
              </p>
            </div>

            {/* Complaint Summary Badge Box */}
            <div className="mt-6 bg-slate-50 rounded-xl border border-slate-200 p-5 max-w-lg mx-auto space-y-3 text-xs">
              <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                <span className="text-slate-500 font-medium">Ticket ID</span>
                <span className="font-mono font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                  {submittedComplaint.id}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 font-medium">Issue Title</span>
                <span className="font-bold text-slate-900 text-right max-w-[240px] truncate">
                  {submittedComplaint.title}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 font-medium">Category</span>
                <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
                  {getCategoryIcon(submittedComplaint.category)}
                  {submittedComplaint.category}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 font-medium">Location</span>
                <span className="font-medium text-slate-800">{submittedComplaint.location}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 font-medium">Current Status</span>
                <span className="inline-flex items-center gap-1 font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                  <Clock className="w-3 h-3" />
                  {submittedComplaint.status}
                </span>
              </div>
              <div className="flex items-center justify-between pt-1">
                <span className="text-slate-500 font-medium">Logged At</span>
                <span className="text-slate-600">{submittedComplaint.createdAt}</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                id="view-my-complaints-btn"
                onClick={() => onSuccessNavigate(submittedComplaint)}
                className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-bold transition-all shadow-xs flex items-center justify-center gap-2"
              >
                <span>View in My Complaints</span>
              </button>
              <button
                id="submit-another-complaint-btn"
                onClick={handleResetForm}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-white hover:bg-slate-100 text-slate-700 text-sm font-semibold border border-slate-300 transition-colors flex items-center justify-center gap-2"
              >
                <PlusCircle className="w-4 h-4 text-blue-600" />
                <span>Submit Another Complaint</span>
              </button>
            </div>
          </div>
        ) : (
          /* Main Complaint Form */
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            {/* Form Banner */}
            <div className="bg-gradient-to-r from-[#0b1f3a] via-[#102d53] to-[#1e3a8a] p-6 sm:p-8 text-white relative">
              <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider mb-2">
                <Building2 className="w-4 h-4" />
                <span>Indrashil University Maintenance &amp; Care</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                Submit Campus Complaint
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl">
                Please provide specific details regarding the maintenance, electrical, or hostel issue so our estate technicians can resolve it quickly.
              </p>

              {user && (
                <div className="mt-4 inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/10 text-xs text-slate-200 border border-white/10 backdrop-blur-xs">
                  <span className="font-semibold text-white">Student:</span>
                  <span>{user.name}</span>
                  <span>•</span>
                  <span>{user.enrollmentNo}</span>
                  <span>•</span>
                  <span>{user.hostelBlock}</span>
                </div>
              )}
            </div>

            {/* Validation Banner if attempted with errors */}
            {submittedAttempt && (!isTitleValid || !isLocationValid || !isCategoryValid || !isDescriptionValid) && (
              <div 
                id="form-validation-error-banner"
                className="mx-6 sm:mx-8 mt-6 p-4 rounded-xl bg-red-50 border border-red-200 flex items-start gap-3 text-xs text-red-800"
              >
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <div>
                  <strong className="font-bold block">Please resolve the following before submitting:</strong>
                  <ul className="list-disc list-inside mt-1 space-y-0.5 text-red-700">
                    {!isTitleValid && <li>Complaint title is required (at least 3 characters).</li>}
                    {!isLocationValid && <li>Specific location/room number is required.</li>}
                    {!isCategoryValid && <li>Category selection is required.</li>}
                    {!isDescriptionValid && <li>Detailed problem description is required (at least 10 characters).</li>}
                  </ul>
                </div>
              </div>
            )}

            {/* Form Body */}
            <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">
              {/* 1. Complaint Title */}
              <div>
                <label 
                  htmlFor="complaint-title-input" 
                  className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5"
                >
                  Complaint Title <span className="text-red-500">*</span>
                </label>
                <input
                  id="complaint-title-input"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  onBlur={() => setTouched({ ...touched, title: true })}
                  placeholder="e.g. Fan in study room not working or Water leakage in bathroom"
                  className={`w-full px-3.5 py-2.5 text-sm bg-slate-50 border rounded-xl focus:outline-none focus:ring-2 transition-all ${
                    (submittedAttempt || touched.title) && errors.title
                      ? 'border-red-400 focus:ring-red-500/20 bg-red-50/20'
                      : 'border-slate-300 focus:ring-blue-600/20 focus:border-blue-600'
                  }`}
                />
                {(submittedAttempt || touched.title) && errors.title && (
                  <p className="text-xs text-red-600 mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>{errors.title}</span>
                  </p>
                )}
                <span className="text-[11px] text-slate-400 block mt-1">
                  Summarize the problem concisely in one sentence.
                </span>
              </div>

              {/* 2. Category Selector */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label 
                    htmlFor="complaint-category-select" 
                    className="block text-xs font-bold text-slate-700 uppercase tracking-wider"
                  >
                    Category <span className="text-red-500">*</span>
                  </label>
                  <span className="text-[11px] text-slate-500">
                    Select the domain that matches your issue
                  </span>
                </div>

                {/* Visual Category Chips */}
                <div className="grid grid-cols-3 sm:grid-cols-3 md:grid-cols-5 gap-2 mb-3">
                  {COMPLAINT_CATEGORIES.map((cat) => {
                    const isSelected = category === cat.value;
                    return (
                      <button
                        key={cat.value}
                        type="button"
                        id={`category-chip-${cat.value.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                        onClick={() => {
                          setCategory(cat.value);
                          setTouched({ ...touched, category: true });
                        }}
                        className={`p-2.5 rounded-xl border text-left flex flex-col items-center justify-center gap-1.5 transition-all text-center ${
                          isSelected
                            ? 'bg-blue-50 border-blue-600 text-blue-900 ring-2 ring-blue-600/20 shadow-xs'
                            : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        <div className="p-1 rounded-lg bg-white shadow-2xs">
                          {getCategoryIcon(cat.value)}
                        </div>
                        <span className="text-xs font-bold whitespace-nowrap">
                          {cat.label}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Standard Select Dropdown for accessibility and form submission */}
                <div className="relative">
                  <select
                    id="complaint-category-select"
                    value={category}
                    onChange={(e) => {
                      setCategory(e.target.value as ComplaintCategory);
                      setTouched({ ...touched, category: true });
                    }}
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 font-medium text-slate-800"
                  >
                    {COMPLAINT_CATEGORIES.map((cat) => (
                      <option key={cat.value} value={cat.value}>
                        {cat.label} — ({cat.description})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* 3. Location & Urgency */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Location (2 cols on tablet/desktop) */}
                <div className="sm:col-span-2">
                  <label 
                    htmlFor="complaint-location-input" 
                    className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5"
                  >
                    Location <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                    <input
                      id="complaint-location-input"
                      type="text"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      onBlur={() => setTouched({ ...touched, location: true })}
                      placeholder="e.g. Hostel Block-B, Room 312 or Engineering Block Floor 2"
                      className={`w-full pl-9 pr-3.5 py-2.5 text-sm bg-slate-50 border rounded-xl focus:outline-none focus:ring-2 transition-all ${
                        (submittedAttempt || touched.location) && errors.location
                          ? 'border-red-400 focus:ring-red-500/20 bg-red-50/20'
                          : 'border-slate-300 focus:ring-blue-600/20 focus:border-blue-600'
                      }`}
                    />
                  </div>
                  {(submittedAttempt || touched.location) && errors.location && (
                    <p className="text-xs text-red-600 mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      <span>{errors.location}</span>
                    </p>
                  )}
                  <span className="text-[11px] text-slate-400 block mt-1">
                    State the campus building, floor, room number, or lab name.
                  </span>
                </div>

                {/* Priority / Urgency */}
                <div>
                  <label 
                    htmlFor="complaint-priority-select" 
                    className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5"
                  >
                    Priority Level
                  </label>
                  <select
                    id="complaint-priority-select"
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as Complaint['priority'])}
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 font-medium text-slate-800"
                  >
                    <option value="Low">Low (Routine)</option>
                    <option value="Medium">Medium (Standard)</option>
                    <option value="High">High (Urgent)</option>
                  </select>
                  <span className="text-[11px] text-slate-400 block mt-1">
                    Default is Medium
                  </span>
                </div>
              </div>

              {/* 4. Description */}
              <div>
                <label 
                  htmlFor="complaint-description-textarea" 
                  className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5"
                >
                  Description <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="complaint-description-textarea"
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  onBlur={() => setTouched({ ...touched, description: true })}
                  placeholder="Provide full details: when did it start, what happens when switched on, any noise, sparks, water overflow, etc."
                  className={`w-full px-3.5 py-2.5 text-sm bg-slate-50 border rounded-xl focus:outline-none focus:ring-2 transition-all ${
                    (submittedAttempt || touched.description) && errors.description
                      ? 'border-red-400 focus:ring-red-500/20 bg-red-50/20'
                      : 'border-slate-300 focus:ring-blue-600/20 focus:border-blue-600'
                  }`}
                />
                {(submittedAttempt || touched.description) && errors.description && (
                  <p className="text-xs text-red-600 mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>{errors.description}</span>
                  </p>
                )}
                <div className="flex items-center justify-between mt-1 text-[11px] text-slate-400">
                  <span>Be as specific as possible so the technician brings the correct spare parts.</span>
                  <span>{description.trim().length} characters</span>
                </div>
              </div>

              {/* Action Buttons: Submit Complaint & Cancel */}
              <div className="pt-4 border-t border-slate-200 flex flex-col-reverse sm:flex-row items-center justify-end gap-3">
                <button
                  type="button"
                  id="cancel-complaint-btn"
                  onClick={onCancel}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-100 text-xs sm:text-sm font-semibold transition-colors flex items-center justify-center gap-1.5"
                >
                  <X className="w-4 h-4" />
                  <span>Cancel</span>
                </button>

                <button
                  type="submit"
                  id="submit-complaint-btn"
                  disabled={isSubmitting}
                  className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 active:bg-blue-900 disabled:bg-blue-400 text-white text-xs sm:text-sm font-bold transition-all shadow-sm hover:shadow-md flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  <span>{isSubmitting ? 'Submitting Ticket...' : 'Submit Complaint'}</span>
                </button>
              </div>
            </form>
          </div>
        )}
      </main>
    </div>
  );
};
