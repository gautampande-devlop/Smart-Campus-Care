import React, { useState, useEffect, useMemo } from 'react';
import { 
  ClipboardList, 
  Search, 
  Filter, 
  PlusCircle, 
  ArrowLeft, 
  Eye, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  MapPin, 
  Calendar, 
  Tag, 
  X, 
  LayoutGrid, 
  Table as TableIcon, 
  Zap, 
  Wind, 
  Lightbulb, 
  Droplets, 
  Wifi, 
  Sparkles, 
  Home, 
  Armchair, 
  HelpCircle, 
  Building2, 
  Wrench, 
  BookOpen, 
  Utensils, 
  User, 
  ShieldCheck, 
  Copy, 
  Check, 
  ChevronRight,
  Sparkle
} from 'lucide-react';
import { Complaint, ComplaintCategory, StudentUser } from '../types';
import { getStoredComplaints } from '../utils/complaintStorage';
import { subscribeToComplaints } from '../services/firebaseService';

interface MyComplaintsPageProps {
  user?: StudentUser;
  onNavigateNewComplaint?: () => void;
  onNavigateBack?: () => void;
  onViewDetails?: (complaint: Complaint) => void;
}

export const MyComplaintsPage: React.FC<MyComplaintsPageProps> = ({
  user,
  onNavigateNewComplaint,
  onNavigateBack,
  onViewDetails,
}) => {
  const [complaints, setComplaints] = useState<Complaint[]>(() => getStoredComplaints());
  const [statusFilter, setStatusFilter] = useState<'All' | 'Pending' | 'In Progress' | 'Resolved'>('All');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Synchronize with Firestore / local storage updates
  useEffect(() => {
    const unsubscribe = subscribeToComplaints((items) => {
      setComplaints(items);
    }, user?.uid && !user.uid.startsWith('demo-') && !user.uid.startsWith('local-') ? user.uid : undefined);

    return () => {
      unsubscribe();
    };
  }, [user?.uid]);

  const handleCopyId = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    navigator.clipboard.writeText(id);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Metrics
  const totalCount = complaints.length;
  const pendingCount = complaints.filter((c) => c.status === 'Pending').length;
  const inProgressCount = complaints.filter((c) => c.status === 'In Progress').length;
  const resolvedCount = complaints.filter((c) => c.status === 'Resolved').length;

  // Filtered complaints
  const filteredComplaints = useMemo(() => {
    return complaints.filter((c) => {
      const matchesStatus = statusFilter === 'All' || c.status === statusFilter;
      const matchesCategory = categoryFilter === 'All' || c.category === categoryFilter;
      const query = searchQuery.toLowerCase().trim();
      const matchesSearch = 
        !query ||
        c.id.toLowerCase().includes(query) ||
        c.title.toLowerCase().includes(query) ||
        c.location.toLowerCase().includes(query) ||
        c.category.toLowerCase().includes(query) ||
        (c.description && c.description.toLowerCase().includes(query));

      return matchesStatus && matchesCategory && matchesSearch;
    });
  }, [complaints, statusFilter, categoryFilter, searchQuery]);

  // Unique categories in the current list
  const availableCategories = useMemo(() => {
    const set = new Set<string>();
    complaints.forEach((c) => set.add(c.category));
    return Array.from(set);
  }, [complaints]);

  // Visual icon for categories
  const getCategoryIcon = (category: ComplaintCategory | string) => {
    switch (category) {
      case 'Electricity':
        return <Zap className="w-3.5 h-3.5 text-amber-600" />;
      case 'Fan':
        return <Wind className="w-3.5 h-3.5 text-cyan-600" />;
      case 'Light':
        return <Lightbulb className="w-3.5 h-3.5 text-yellow-600" />;
      case 'Water':
        return <Droplets className="w-3.5 h-3.5 text-blue-600" />;
      case 'Wi-Fi':
        return <Wifi className="w-3.5 h-3.5 text-indigo-600" />;
      case 'Cleaning':
        return <Sparkles className="w-3.5 h-3.5 text-emerald-600" />;
      case 'Room':
        return <Home className="w-3.5 h-3.5 text-teal-600" />;
      case 'Furniture':
        return <Armchair className="w-3.5 h-3.5 text-amber-700" />;
      case 'Hostel':
        return <Building2 className="w-3.5 h-3.5 text-blue-700" />;
      case 'Infrastructure':
        return <Wrench className="w-3.5 h-3.5 text-amber-600" />;
      case 'Lab & IT':
        return <Wifi className="w-3.5 h-3.5 text-indigo-600" />;
      case 'Academic':
        return <BookOpen className="w-3.5 h-3.5 text-emerald-600" />;
      case 'Mess':
        return <Utensils className="w-3.5 h-3.5 text-orange-600" />;
      case 'Other':
      default:
        return <HelpCircle className="w-3.5 h-3.5 text-slate-500" />;
    }
  };

  // Distinct Visual Status Badges
  const renderStatusBadge = (status: Complaint['status'], size: 'sm' | 'md' = 'sm') => {
    const sizeClasses = size === 'md' ? 'px-3 py-1 text-xs' : 'px-2.5 py-0.5 text-xs';
    
    switch (status) {
      case 'Pending':
        return (
          <span 
            id={`status-badge-pending`}
            className={`inline-flex items-center gap-1.5 font-semibold rounded-full bg-amber-50 text-amber-800 border border-amber-300 shadow-2xs ${sizeClasses}`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
            <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
            <span>Pending</span>
          </span>
        );
      case 'In Progress':
        return (
          <span 
            id={`status-badge-in-progress`}
            className={`inline-flex items-center gap-1.5 font-semibold rounded-full bg-blue-50 text-blue-800 border border-blue-300 shadow-2xs ${sizeClasses}`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />
            <Clock className="w-3.5 h-3.5 text-blue-600" />
            <span>In Progress</span>
          </span>
        );
      case 'Resolved':
        return (
          <span 
            id={`status-badge-resolved`}
            className={`inline-flex items-center gap-1.5 font-semibold rounded-full bg-emerald-50 text-emerald-800 border border-emerald-300 shadow-2xs ${sizeClasses}`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>Resolved</span>
          </span>
        );
      default:
        return null;
    }
  };

  // Status visual container border highlight
  const getStatusBorderClass = (status: Complaint['status']) => {
    switch (status) {
      case 'Pending':
        return 'border-l-4 border-l-amber-500 hover:border-amber-400';
      case 'In Progress':
        return 'border-l-4 border-l-blue-600 hover:border-blue-400';
      case 'Resolved':
        return 'border-l-4 border-l-emerald-600 hover:border-emerald-400';
      default:
        return 'border-l-4 border-l-slate-300';
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto space-y-6">
      {/* 1. Header & Quick Actions Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-7 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            {onNavigateBack && (
              <button
                id="my-complaints-back-btn"
                onClick={onNavigateBack}
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors mr-1"
                title="Back"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
            )}
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[11px] font-bold uppercase tracking-wider bg-blue-50 text-blue-800 border border-blue-200">
              <ClipboardList className="w-3.5 h-3.5 text-blue-700" />
              <span>Grievance Redressal Records</span>
            </div>
            {user && (
              <span className="text-xs text-slate-500 font-medium">
                • {user.name} ({user.enrollmentNo})
              </span>
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            My Complaints
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl">
            Track real-time status updates, inspect technician logs, and review official resolution notes for all your reported campus and hostel issues.
          </p>
        </div>

        {/* Action Button: Lodge New Complaint */}
        <div className="flex items-center gap-3 shrink-0">
          {onNavigateNewComplaint && (
            <button
              id="my-complaints-new-btn"
              onClick={onNavigateNewComplaint}
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs sm:text-sm shadow-md hover:shadow-lg transition-all duration-150 flex items-center justify-center gap-2"
            >
              <PlusCircle className="w-4 h-4 text-amber-300" />
              <span>New Complaint</span>
            </button>
          )}
        </div>
      </div>

      {/* 2. Status Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Total */}
        <button
          onClick={() => setStatusFilter('All')}
          id="stat-card-total"
          className={`p-4 rounded-xl border text-left transition-all ${
            statusFilter === 'All'
              ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
              : 'bg-white text-slate-800 border-slate-200 hover:border-slate-300 hover:bg-slate-50/70'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className={`text-[11px] font-bold uppercase tracking-wider ${
              statusFilter === 'All' ? 'text-slate-300' : 'text-slate-500'
            }`}>
              Total Complaints
            </span>
            <ClipboardList className={`w-4 h-4 ${statusFilter === 'All' ? 'text-slate-300' : 'text-slate-400'}`} />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold mt-2">
            {totalCount}
          </div>
          <div className={`text-[11px] mt-0.5 ${statusFilter === 'All' ? 'text-slate-400' : 'text-slate-500'}`}>
            All logged issues
          </div>
        </button>

        {/* Pending */}
        <button
          onClick={() => setStatusFilter('Pending')}
          id="stat-card-pending"
          className={`p-4 rounded-xl border text-left transition-all ${
            statusFilter === 'Pending'
              ? 'bg-amber-500 text-white border-amber-500 shadow-sm'
              : 'bg-white text-slate-800 border-slate-200 hover:border-amber-300 hover:bg-amber-50/40'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className={`text-[11px] font-bold uppercase tracking-wider ${
              statusFilter === 'Pending' ? 'text-amber-100' : 'text-amber-700'
            }`}>
              Pending
            </span>
            <AlertCircle className={`w-4 h-4 ${statusFilter === 'Pending' ? 'text-amber-100' : 'text-amber-500'}`} />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold mt-2">
            {pendingCount}
          </div>
          <div className={`text-[11px] mt-0.5 ${statusFilter === 'Pending' ? 'text-amber-100' : 'text-slate-500'}`}>
            Awaiting allocation
          </div>
        </button>

        {/* In Progress */}
        <button
          onClick={() => setStatusFilter('In Progress')}
          id="stat-card-in-progress"
          className={`p-4 rounded-xl border text-left transition-all ${
            statusFilter === 'In Progress'
              ? 'bg-blue-700 text-white border-blue-700 shadow-sm'
              : 'bg-white text-slate-800 border-slate-200 hover:border-blue-300 hover:bg-blue-50/40'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className={`text-[11px] font-bold uppercase tracking-wider ${
              statusFilter === 'In Progress' ? 'text-blue-100' : 'text-blue-700'
            }`}>
              In Progress
            </span>
            <Clock className={`w-4 h-4 ${statusFilter === 'In Progress' ? 'text-blue-100' : 'text-blue-600'}`} />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold mt-2">
            {inProgressCount}
          </div>
          <div className={`text-[11px] mt-0.5 ${statusFilter === 'In Progress' ? 'text-blue-100' : 'text-slate-500'}`}>
            Technician assigned
          </div>
        </button>

        {/* Resolved */}
        <button
          onClick={() => setStatusFilter('Resolved')}
          id="stat-card-resolved"
          className={`p-4 rounded-xl border text-left transition-all ${
            statusFilter === 'Resolved'
              ? 'bg-emerald-700 text-white border-emerald-700 shadow-sm'
              : 'bg-white text-slate-800 border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/40'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className={`text-[11px] font-bold uppercase tracking-wider ${
              statusFilter === 'Resolved' ? 'text-emerald-100' : 'text-emerald-700'
            }`}>
              Resolved
            </span>
            <CheckCircle2 className={`w-4 h-4 ${statusFilter === 'Resolved' ? 'text-emerald-100' : 'text-emerald-600'}`} />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold mt-2">
            {resolvedCount}
          </div>
          <div className={`text-[11px] mt-0.5 ${statusFilter === 'Resolved' ? 'text-emerald-100' : 'text-slate-500'}`}>
            Fixed &amp; closed
          </div>
        </button>
      </div>

      {/* 3. Search, Filter & View Controls */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Search Bar */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
          <input
            id="complaints-search-input"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by Complaint ID, Title, Room, Location..."
            className="w-full pl-9 pr-8 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Filters & View Toggle */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          {/* Status Filter Chips */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl text-xs font-semibold text-slate-600 overflow-x-auto">
            {(['All', 'Pending', 'In Progress', 'Resolved'] as const).map((tab) => (
              <button
                key={tab}
                id={`filter-btn-${tab.toLowerCase().replace(/\s+/g, '-')}`}
                onClick={() => setStatusFilter(tab)}
                className={`px-3 py-1.5 rounded-lg transition-all whitespace-nowrap ${
                  statusFilter === tab
                    ? 'bg-white text-blue-900 shadow-xs font-bold'
                    : 'hover:text-slate-900'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Category Dropdown */}
          <select
            id="category-filter-select"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
          >
            <option value="All">All Categories</option>
            {availableCategories.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>

          {/* View Toggle: Cards vs Table */}
          <div className="hidden sm:flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
            <button
              id="view-mode-cards-btn"
              onClick={() => setViewMode('cards')}
              className={`p-1.5 rounded-lg transition-colors ${
                viewMode === 'cards'
                  ? 'bg-white text-blue-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
              title="Cards View"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              id="view-mode-table-btn"
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-lg transition-colors ${
                viewMode === 'table'
                  ? 'bg-white text-blue-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
              title="Table View"
            >
              <TableIcon className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* 4. Main Complaints Content (Cards or Table) */}
      {filteredComplaints.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-xs">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mb-3">
            <AlertCircle className="w-7 h-7" />
          </div>
          <h3 className="text-base font-bold text-slate-800">No complaints found</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
            {searchQuery || statusFilter !== 'All' || categoryFilter !== 'All'
              ? 'No grievances match your current search or filter criteria. Try resetting filters.'
              : 'You have not submitted any complaints yet. Use the New Complaint button to report an issue.'}
          </p>
          <div className="mt-5 flex items-center justify-center gap-3">
            {(searchQuery || statusFilter !== 'All' || categoryFilter !== 'All') && (
              <button
                onClick={() => {
                  setSearchQuery('');
                  setStatusFilter('All');
                  setCategoryFilter('All');
                }}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors"
              >
                Clear Filters
              </button>
            )}
            {onNavigateNewComplaint && (
              <button
                onClick={onNavigateNewComplaint}
                className="px-5 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold transition-colors inline-flex items-center gap-1.5"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>Submit a Complaint</span>
              </button>
            )}
          </div>
        </div>
      ) : viewMode === 'cards' ? (
        /* ================= CARDS VIEW ================= */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {filteredComplaints.map((complaint) => (
            <div
              key={complaint.id}
              id={`complaint-card-${complaint.id}`}
              className={`bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs hover:shadow-md transition-all flex flex-col justify-between ${getStatusBorderClass(complaint.status)}`}
            >
              <div className="space-y-3">
                {/* Top Row: ID, Category & Status */}
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2">
                    {/* Monospace Complaint ID with Copy Action */}
                    <button
                      id={`copy-id-${complaint.id}`}
                      onClick={(e) => handleCopyId(complaint.id, e)}
                      className="inline-flex items-center gap-1 font-mono text-xs font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 px-2 py-0.5 rounded-md transition-colors"
                      title="Copy Complaint ID"
                    >
                      <span>{complaint.id}</span>
                      {copiedId === complaint.id ? (
                        <Check className="w-3 h-3 text-emerald-600" />
                      ) : (
                        <Copy className="w-3 h-3 text-blue-500 opacity-60 hover:opacity-100" />
                      )}
                    </button>

                    {/* Category Chip */}
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md">
                      {getCategoryIcon(complaint.category)}
                      <span>{complaint.category}</span>
                    </span>
                  </div>

                  {/* Status Badge */}
                  {renderStatusBadge(complaint.status)}
                </div>

                {/* Complaint Title */}
                <h3 className="text-base font-bold text-slate-900 leading-snug">
                  {complaint.title}
                </h3>

                {/* Description Snippet */}
                {complaint.description && (
                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {complaint.description}
                  </p>
                )}

                {/* Metadata: Location and Date */}
                <div className="pt-2 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-500">
                  <div className="flex items-center gap-1.5 truncate">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate" title={complaint.location}>
                      <strong className="text-slate-700 font-medium">Location:</strong> {complaint.location}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 truncate">
                    <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>
                      <strong className="text-slate-700 font-medium">Date:</strong> {complaint.createdAt}
                    </span>
                  </div>
                </div>
              </div>

              {/* Card Footer: Assigned info & View Details button */}
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <div className="text-[11px] text-slate-500 truncate max-w-[60%]">
                  {complaint.assignedTo ? (
                    <span className="truncate block">
                      <strong className="text-slate-700 font-medium">Assigned:</strong> {complaint.assignedTo.split('(')[0]}
                    </span>
                  ) : (
                    <span className="text-amber-700 font-medium">Awaiting assignment</span>
                  )}
                </div>

                {/* View Details Button */}
                <button
                  id={`view-details-card-${complaint.id}`}
                  onClick={() => {
                    if (onViewDetails) {
                      onViewDetails(complaint);
                    } else {
                      setSelectedComplaint(complaint);
                    }
                  }}
                  className="px-3.5 py-1.5 rounded-xl text-xs font-bold text-blue-700 hover:text-white hover:bg-blue-700 bg-blue-50 border border-blue-200 transition-all flex items-center gap-1.5 shrink-0"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>View Details</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* ================= TABLE VIEW ================= */
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3 px-4">Complaint ID</th>
                  <th className="py-3 px-4">Title</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Location</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredComplaints.map((complaint) => (
                  <tr 
                    key={complaint.id}
                    id={`complaint-row-${complaint.id}`}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    {/* Complaint ID */}
                    <td className="py-3.5 px-4 font-mono font-bold text-blue-700 whitespace-nowrap">
                      <button
                        onClick={(e) => handleCopyId(complaint.id, e)}
                        className="inline-flex items-center gap-1 hover:underline"
                        title="Copy ID"
                      >
                        <span>{complaint.id}</span>
                        {copiedId === complaint.id ? (
                          <Check className="w-3 h-3 text-emerald-600" />
                        ) : (
                          <Copy className="w-3 h-3 text-slate-400" />
                        )}
                      </button>
                    </td>

                    {/* Title */}
                    <td className="py-3.5 px-4 font-semibold text-slate-900 max-w-xs truncate">
                      {complaint.title}
                    </td>

                    {/* Category */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5 text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md font-medium">
                        {getCategoryIcon(complaint.category)}
                        <span>{complaint.category}</span>
                      </span>
                    </td>

                    {/* Location */}
                    <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap max-w-xs truncate">
                      <div className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">{complaint.location}</span>
                      </div>
                    </td>

                    {/* Date */}
                    <td className="py-3.5 px-4 text-slate-500 whitespace-nowrap">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>{complaint.createdAt}</span>
                      </div>
                    </td>

                    {/* Status */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {renderStatusBadge(complaint.status)}
                    </td>

                    {/* Action: View Details Button */}
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <button
                        id={`view-details-row-${complaint.id}`}
                        onClick={() => {
                          if (onViewDetails) {
                            onViewDetails(complaint);
                          } else {
                            setSelectedComplaint(complaint);
                          }
                        }}
                        className="px-3 py-1 rounded-lg text-xs font-bold text-blue-700 hover:text-white hover:bg-blue-700 bg-blue-50 border border-blue-200 transition-colors inline-flex items-center gap-1"
                      >
                        <Eye className="w-3 h-3" />
                        <span>View Details</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 5. View Details Modal */}
      {selectedComplaint && (
        <div 
          id="complaint-details-modal"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150"
          onClick={() => setSelectedComplaint(null)}
        >
          <div 
            className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-xl w-full overflow-hidden animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-[#0b1f3a] via-[#0f294a] to-[#1e3a8a] p-5 text-white flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-white/10 text-amber-300 border border-white/20">
                    {selectedComplaint.id}
                  </span>
                  <span className="text-xs text-slate-300">
                    • Submitted {selectedComplaint.createdAt}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-white mt-1.5 leading-snug">
                  Complaint Details
                </h3>
              </div>
              <button
                id="close-details-modal-btn"
                onClick={() => setSelectedComplaint(null)}
                className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
              {/* Title & Status Banner */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Issue Title
                  </span>
                  {renderStatusBadge(selectedComplaint.status, 'md')}
                </div>
                <h4 className="text-base font-bold text-slate-900">
                  {selectedComplaint.title}
                </h4>
              </div>

              {/* Status Timeline Milestone */}
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
                  Resolution Progress Timeline
                </div>
                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                  {/* Step 1: Registered */}
                  <div className="p-2.5 rounded-xl border bg-emerald-50 border-emerald-200 text-emerald-900 font-semibold">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 mx-auto mb-1" />
                    <div>Registered</div>
                    <div className="text-[10px] text-emerald-700 font-normal">Ticket Logged</div>
                  </div>

                  {/* Step 2: In Progress */}
                  <div className={`p-2.5 rounded-xl border ${
                    selectedComplaint.status === 'In Progress' || selectedComplaint.status === 'Resolved'
                      ? 'bg-blue-50 border-blue-200 text-blue-900 font-semibold'
                      : 'bg-slate-50 border-slate-200 text-slate-400'
                  }`}>
                    <Clock className={`w-4 h-4 mx-auto mb-1 ${
                      selectedComplaint.status === 'In Progress' || selectedComplaint.status === 'Resolved'
                        ? 'text-blue-600'
                        : 'text-slate-400'
                    }`} />
                    <div>Technician Visit</div>
                    <div className="text-[10px] text-slate-500 font-normal">
                      {selectedComplaint.status === 'Pending' ? 'Queued' : 'Assigned'}
                    </div>
                  </div>

                  {/* Step 3: Resolved */}
                  <div className={`p-2.5 rounded-xl border ${
                    selectedComplaint.status === 'Resolved'
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900 font-semibold'
                      : 'bg-slate-50 border-slate-200 text-slate-400'
                  }`}>
                    <CheckCircle2 className={`w-4 h-4 mx-auto mb-1 ${
                      selectedComplaint.status === 'Resolved' ? 'text-emerald-600' : 'text-slate-400'
                    }`} />
                    <div>Resolved</div>
                    <div className="text-[10px] text-slate-500 font-normal">
                      {selectedComplaint.status === 'Resolved' ? 'Work Verified' : 'Pending Fix'}
                    </div>
                  </div>
                </div>
              </div>

              {/* Two Column Grid for Key Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {/* Category */}
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-[10px] uppercase font-bold text-slate-500">Category</div>
                  <div className="flex items-center gap-1.5 font-bold text-slate-800 mt-1">
                    {getCategoryIcon(selectedComplaint.category)}
                    <span>{selectedComplaint.category}</span>
                  </div>
                </div>

                {/* Campus Location */}
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-[10px] uppercase font-bold text-slate-500">Location</div>
                  <div className="flex items-center gap-1.5 font-bold text-slate-800 mt-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{selectedComplaint.location}</span>
                  </div>
                </div>

                {/* Priority */}
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-[10px] uppercase font-bold text-slate-500">Priority Level</div>
                  <div className="font-bold text-slate-800 mt-1">
                    <span className={`px-2 py-0.5 rounded text-[11px] ${
                      selectedComplaint.priority === 'High' ? 'bg-red-50 text-red-700 border border-red-200' :
                      selectedComplaint.priority === 'Medium' ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                      'bg-slate-100 text-slate-700'
                    }`}>
                      {selectedComplaint.priority || 'Medium'} Priority
                    </span>
                  </div>
                </div>

                {/* Date Created */}
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-[10px] uppercase font-bold text-slate-500">Submitted Date</div>
                  <div className="flex items-center gap-1.5 font-bold text-slate-800 mt-1">
                    <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>{selectedComplaint.createdAt}</span>
                  </div>
                </div>
              </div>

              {/* Detailed Description */}
              {selectedComplaint.description && (
                <div className="space-y-1.5 text-xs">
                  <div className="font-bold uppercase tracking-wider text-slate-500 text-[10px]">
                    Detailed Description
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 leading-relaxed">
                    {selectedComplaint.description}
                  </div>
                </div>
              )}

              {/* Maintenance Staff Allocation & Remarks */}
              <div className="p-4 rounded-xl bg-blue-50/50 border border-blue-200/80 space-y-2 text-xs">
                <div className="flex items-center gap-2 text-blue-900 font-bold">
                  <ShieldCheck className="w-4 h-4 text-blue-700" />
                  <span>IU Maintenance Unit Status</span>
                </div>
                <div className="space-y-1 text-slate-700">
                  <div>
                    <strong className="text-slate-900">Assigned Department:</strong>{' '}
                    {selectedComplaint.assignedTo || 'Under Review by Central Care Desk'}
                  </div>
                  {selectedComplaint.remarks && (
                    <div>
                      <strong className="text-slate-900">Official Note:</strong>{' '}
                      {selectedComplaint.remarks}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
              <button
                onClick={(e) => handleCopyId(selectedComplaint.id, e)}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-200/70 transition-colors flex items-center gap-1.5"
              >
                {copiedId === selectedComplaint.id ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Copied Ticket ID</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-slate-500" />
                    <span>Copy Ticket ID</span>
                  </>
                )}
              </button>

              <button
                id="modal-close-action-btn"
                onClick={() => setSelectedComplaint(null)}
                className="px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs transition-colors"
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
