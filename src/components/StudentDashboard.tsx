import React, { useState, useEffect, FormEvent } from 'react';
import { 
  GraduationCap, 
  PlusCircle, 
  LogOut, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  Home, 
  Building2, 
  Wrench, 
  Wifi, 
  BookOpen, 
  Utensils, 
  Search, 
  PhoneCall, 
  X,
  User as UserIcon,
  FileText,
  ClipboardList,
  Edit3,
  Save,
  Phone,
  Mail,
  MapPin,
  Calendar,
  ArrowRight,
  ShieldCheck,
  Zap,
  Wind,
  Lightbulb,
  Droplets,
  Sparkles,
  Armchair,
  HelpCircle
} from 'lucide-react';
import { StudentUser, Complaint, ComplaintCategory } from '../types';
import { getStoredComplaints } from '../utils/complaintStorage';
import { subscribeToComplaints, updateStudentProfileRecord } from '../services/firebaseService';
import { NewComplaintPage } from './NewComplaintPage';
import { MyComplaintsPage } from './MyComplaintsPage';
import { ComplaintDetailsPage } from './ComplaintDetailsPage';

interface StudentDashboardProps {
  user: StudentUser;
  onLogout: () => void;
  onNavigateHome: () => void;
}

type DashboardTab = 'my-complaints' | 'new-complaint' | 'profile' | 'complaint-details';

export const StudentDashboard: React.FC<StudentDashboardProps> = ({
  user,
  onLogout,
  onNavigateHome,
}) => {
  const [activeTab, setActiveTab] = useState<DashboardTab>('my-complaints');
  const [complaints, setComplaints] = useState<Complaint[]>(() => getStoredComplaints());
  const [statusFilter, setStatusFilter] = useState<'All' | 'Pending' | 'In Progress' | 'Resolved'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);
  const [selectedComplaintForDetails, setSelectedComplaintForDetails] = useState<Complaint | null>(null);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  useEffect(() => {
    const unsubscribe = subscribeToComplaints((items) => {
      setComplaints(items);
    }, user.uid && !user.uid.startsWith('demo-') && !user.uid.startsWith('local-') ? user.uid : undefined);
    return () => {
      unsubscribe();
    };
  }, [user.uid]);

  // Student Profile State (Editable hostel room & phone)
  const [studentProfile, setStudentProfile] = useState<StudentUser>(user);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editPhone, setEditPhone] = useState(user.phone || '+91 98765 43210');
  const [editRoom, setEditRoom] = useState(user.roomNo || 'Room 312');
  const [profileSuccessMsg, setProfileSuccessMsg] = useState<string | null>(null);

  // Metrics Calculations
  const totalComplaints = complaints.length;
  const pendingCount = complaints.filter((c) => c.status === 'Pending').length;
  const inProgressCount = complaints.filter((c) => c.status === 'In Progress').length;
  const resolvedCount = complaints.filter((c) => c.status === 'Resolved').length;

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    const updatedFields = {
      phone: editPhone.trim(),
      roomNo: editRoom.trim(),
    };
    setStudentProfile({
      ...studentProfile,
      ...updatedFields,
    });
    await updateStudentProfileRecord(studentProfile.uid, updatedFields);
    setIsEditingProfile(false);
    setProfileSuccessMsg('Profile contact and room details updated successfully.');
    setTimeout(() => setProfileSuccessMsg(null), 3000);
  };

  const filteredComplaints = complaints.filter((c) => {
    const matchesStatus = statusFilter === 'All' || c.status === statusFilter;
    const matchesSearch = 
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const getCategoryIcon = (category: Complaint['category']) => {
    switch (category) {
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
      case 'Hostel':
        return <Building2 className="w-4 h-4 text-blue-700" />;
      case 'Infrastructure':
        return <Wrench className="w-4 h-4 text-amber-600" />;
      case 'Lab & IT':
        return <Wifi className="w-4 h-4 text-indigo-600" />;
      case 'Academic':
        return <BookOpen className="w-4 h-4 text-emerald-600" />;
      case 'Mess':
        return <Utensils className="w-4 h-4 text-orange-600" />;
      case 'Other':
      default:
        return <HelpCircle className="w-4 h-4 text-slate-500" />;
    }
  };

  const getStatusBadge = (status: Complaint['status']) => {
    switch (status) {
      case 'Resolved':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
            <CheckCircle2 className="w-3.5 h-3.5" /> Resolved
          </span>
        );
      case 'In Progress':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 border border-blue-200">
            <Clock className="w-3.5 h-3.5" /> In Progress
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-200">
            <AlertCircle className="w-3.5 h-3.5" /> Pending
          </span>
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col text-slate-900 selection:bg-blue-100 selection:text-blue-900">
      {/* 1. Header / Top Navigation Bar */}
      <header className="sticky top-0 z-30 bg-[#0b1f3a] text-white border-b border-slate-800 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Institutional Brand */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-blue-600 flex items-center justify-center text-amber-300 font-bold shadow-xs">
              <GraduationCap className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div>
              <div className="text-sm sm:text-base font-bold tracking-tight flex items-center gap-2">
                <span>Smart Campus Care IU</span>
                <span className="hidden sm:inline-block text-[10px] uppercase font-bold px-2 py-0.5 bg-amber-400/20 text-amber-300 rounded border border-amber-400/30">
                  Student Portal
                </span>
              </div>
              <div className="text-[11px] text-slate-300 font-medium">
                Indrashil University • Rajpur, Gujarat
              </div>
            </div>
          </div>

          {/* Quick Header Controls */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              id="student-dash-home-btn"
              onClick={onNavigateHome}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-200 hover:text-white hover:bg-white/10 transition-colors flex items-center gap-1.5"
            >
              <Home className="w-4 h-4" />
              <span className="hidden sm:inline">Home</span>
            </button>
            <button
              id="student-dash-header-logout-btn"
              onClick={() => setShowLogoutConfirm(true)}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-600/90 hover:bg-red-600 text-white transition-colors flex items-center gap-1.5 shadow-2xs"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Dashboard Canvas */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 w-full flex-1">
        {/* 2. Welcome Message & Student Name Header Card */}
        <section 
          id="welcome-header-card" 
          className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-7 shadow-xs mb-6 relative overflow-hidden"
        >
          {/* Subtle background decoration */}
          <div className="absolute top-0 right-0 w-80 h-full bg-gradient-to-l from-blue-50/70 via-slate-50/30 to-transparent pointer-events-none" />

          <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="flex items-start sm:items-center gap-4">
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br from-blue-700 via-blue-800 to-[#0b1f3a] text-white flex items-center justify-center font-bold text-2xl shadow-sm shrink-0 border border-blue-900/40">
                {studentProfile.name.charAt(0)}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded border border-blue-200">
                    Student Dashboard
                  </span>
                  <span className="text-xs text-slate-400">•</span>
                  <span className="text-xs text-emerald-700 font-semibold flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                    Verified Student
                  </span>
                </div>

                {/* Welcome message & Student name */}
                <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-slate-900 mt-1 tracking-tight">
                  Welcome, <span className="text-blue-700">{studentProfile.name}</span>!
                </h1>
                
                <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl">
                  Track and manage your campus grievances, hostel facilities, and technical requests directly with Indrashil University administration.
                </p>

                {/* Student Metadata Chips */}
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 mt-2.5 text-xs text-slate-500 font-medium">
                  <span className="text-slate-700 font-semibold">Roll No: {studentProfile.enrollmentNo}</span>
                  <span>•</span>
                  <span>{studentProfile.department}</span>
                  <span>•</span>
                  <span>{studentProfile.semester}</span>
                  <span>•</span>
                  <span className="text-blue-800 font-medium">{studentProfile.hostelBlock} ({studentProfile.roomNo})</span>
                </div>
              </div>
            </div>

            {/* Quick action button for lodging complaint */}
            <div className="flex items-center gap-2 self-start md:self-center shrink-0">
              <button
                id="welcome-card-new-complaint-btn"
                onClick={() => setActiveTab('new-complaint')}
                className="px-4 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs sm:text-sm font-bold flex items-center gap-2 shadow-xs hover:shadow-md transition-all"
              >
                <PlusCircle className="w-4 h-4" />
                <span>New Complaint</span>
              </button>
            </div>
          </div>
        </section>

        {/* 3. Four Metric Cards: Total complaints, Pending, In Progress, Resolved */}
        <section 
          id="complaint-metrics-grid" 
          aria-label="Complaint Statistics"
          className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4 mb-6"
        >
          {/* Metric 1: Total Complaints */}
          <button
            id="metric-card-total"
            onClick={() => {
              setActiveTab('my-complaints');
              setStatusFilter('All');
            }}
            className={`p-4 sm:p-5 rounded-2xl bg-white border text-left transition-all duration-200 shadow-xs hover:shadow-md group ${
              activeTab === 'my-complaints' && statusFilter === 'All'
                ? 'border-blue-500 ring-2 ring-blue-500/20'
                : 'border-slate-200 hover:border-blue-300'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Total Complaints
              </span>
              <div className="w-8 h-8 rounded-xl bg-slate-100 group-hover:bg-blue-50 text-slate-700 group-hover:text-blue-700 flex items-center justify-center transition-colors">
                <ClipboardList className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">
              {totalComplaints}
            </div>
            <div className="text-[11px] text-slate-500 mt-1 flex items-center gap-1">
              <span>All registered tickets</span>
            </div>
          </button>

          {/* Metric 2: Pending Complaints */}
          <button
            id="metric-card-pending"
            onClick={() => {
              setActiveTab('my-complaints');
              setStatusFilter('Pending');
            }}
            className={`p-4 sm:p-5 rounded-2xl bg-white border text-left transition-all duration-200 shadow-xs hover:shadow-md group ${
              activeTab === 'my-complaints' && statusFilter === 'Pending'
                ? 'border-amber-500 ring-2 ring-amber-500/20'
                : 'border-slate-200 hover:border-amber-300'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-700">
                Pending Complaints
              </span>
              <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
                <AlertCircle className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-amber-900 mt-2">
              {pendingCount}
            </div>
            <div className="text-[11px] text-amber-700/80 mt-1">
              Awaiting warden review
            </div>
          </button>

          {/* Metric 3: In Progress Complaints */}
          <button
            id="metric-card-in-progress"
            onClick={() => {
              setActiveTab('my-complaints');
              setStatusFilter('In Progress');
            }}
            className={`p-4 sm:p-5 rounded-2xl bg-white border text-left transition-all duration-200 shadow-xs hover:shadow-md group ${
              activeTab === 'my-complaints' && statusFilter === 'In Progress'
                ? 'border-blue-500 ring-2 ring-blue-500/20'
                : 'border-slate-200 hover:border-blue-300'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-700">
                In Progress
              </span>
              <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center">
                <Clock className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-blue-900 mt-2">
              {inProgressCount}
            </div>
            <div className="text-[11px] text-blue-700/80 mt-1">
              Assigned to technician
            </div>
          </button>

          {/* Metric 4: Resolved Complaints */}
          <button
            id="metric-card-resolved"
            onClick={() => {
              setActiveTab('my-complaints');
              setStatusFilter('Resolved');
            }}
            className={`p-4 sm:p-5 rounded-2xl bg-white border text-left transition-all duration-200 shadow-xs hover:shadow-md group ${
              activeTab === 'my-complaints' && statusFilter === 'Resolved'
                ? 'border-emerald-500 ring-2 ring-emerald-500/20'
                : 'border-slate-200 hover:border-emerald-300'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                Resolved Complaints
              </span>
              <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                <CheckCircle2 className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-emerald-900 mt-2">
              {resolvedCount}
            </div>
            <div className="text-[11px] text-emerald-700/80 mt-1">
              Completed &amp; verified
            </div>
          </button>
        </section>

        {/* 4. Four Primary Action Buttons (Requested in Prompt: New Complaint, My Complaints, Profile, Logout) */}
        <section 
          id="dashboard-action-buttons-bar" 
          aria-label="Dashboard Navigation Controls"
          className="bg-white rounded-2xl border border-slate-200 p-2 sm:p-2.5 shadow-xs mb-6 flex flex-wrap items-center justify-between gap-2"
        >
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            {/* Button 1: My Complaints */}
            <button
              id="btn-my-complaints"
              onClick={() => setActiveTab('my-complaints')}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all ${
                activeTab === 'my-complaints'
                  ? 'bg-blue-700 text-white shadow-xs'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              <ClipboardList className="w-4 h-4" />
              <span>My Complaints</span>
              <span className={`ml-1 text-[11px] px-1.5 py-0.2 rounded-full ${
                activeTab === 'my-complaints' ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
              }`}>
                {totalComplaints}
              </span>
            </button>

            {/* Button 2: New Complaint */}
            <button
              id="btn-new-complaint"
              onClick={() => setActiveTab('new-complaint')}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all ${
                activeTab === 'new-complaint'
                  ? 'bg-blue-700 text-white shadow-xs'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              <PlusCircle className="w-4 h-4 text-amber-400" />
              <span>New Complaint</span>
            </button>

            {/* Button 3: Profile */}
            <button
              id="btn-profile"
              onClick={() => setActiveTab('profile')}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all ${
                activeTab === 'profile'
                  ? 'bg-blue-700 text-white shadow-xs'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              <UserIcon className="w-4 h-4" />
              <span>Profile</span>
            </button>
          </div>

          {/* Button 4: Logout */}
          <button
            id="btn-logout"
            onClick={() => setShowLogoutConfirm(true)}
            className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-red-700 hover:bg-red-50 border border-red-200/80 transition-colors flex items-center gap-2 ml-auto"
          >
            <LogOut className="w-4 h-4 text-red-600" />
            <span>Logout</span>
          </button>
        </section>

        {/* 5. Dynamic Tab Views */}

        {/* VIEW A: My Complaints */}
        {activeTab === 'my-complaints' && (
          <div id="tab-my-complaints">
            <MyComplaintsPage
              user={studentProfile}
              onNavigateNewComplaint={() => setActiveTab('new-complaint')}
              onViewDetails={(complaint) => {
                setSelectedComplaintForDetails(complaint);
                setActiveTab('complaint-details');
              }}
            />
          </div>
        )}

        {/* VIEW: Complaint Details */}
        {activeTab === 'complaint-details' && selectedComplaintForDetails && (
          <div id="tab-complaint-details">
            <ComplaintDetailsPage
              complaint={selectedComplaintForDetails}
              user={studentProfile}
              onNavigateBack={() => setActiveTab('my-complaints')}
              onNavigateNewComplaint={() => setActiveTab('new-complaint')}
            />
          </div>
        )}

        {/* VIEW B: New Complaint Form */}
        {activeTab === 'new-complaint' && (
          <div id="tab-new-complaint">
            <NewComplaintPage
              user={studentProfile}
              onCancel={() => setActiveTab('my-complaints')}
              onSuccessNavigate={() => {
                setComplaints(getStoredComplaints());
                setActiveTab('my-complaints');
                setStatusFilter('All');
              }}
            />
          </div>
        )}

        {/* VIEW C: Student Profile */}
        {activeTab === 'profile' && (
          <section id="tab-student-profile" className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden max-w-3xl mx-auto">
            <div className="bg-gradient-to-r from-[#0b1f3a] to-[#1e3a8a] p-6 text-white flex items-center justify-between">
              <div>
                <div className="text-xs uppercase font-bold text-amber-400 tracking-wider">
                  Indrashil University Student ID
                </div>
                <h2 className="text-xl font-bold mt-0.5">Student Profile &amp; Residence Records</h2>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center text-amber-300 font-bold text-xl border border-white/10">
                {studentProfile.name.charAt(0)}
              </div>
            </div>

            <div className="p-6 sm:p-8 space-y-6">
              {profileSuccessMsg && (
                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{profileSuccessMsg}</span>
                </div>
              )}

              {/* Profile details grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-slate-500 font-semibold block uppercase tracking-wider text-[10px]">
                    Full Name
                  </span>
                  <span className="text-sm font-bold text-slate-900 mt-1 block">
                    {studentProfile.name}
                  </span>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-slate-500 font-semibold block uppercase tracking-wider text-[10px]">
                    Enrollment / Roll No
                  </span>
                  <span className="text-sm font-bold font-mono text-blue-700 mt-1 block">
                    {studentProfile.enrollmentNo}
                  </span>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-slate-500 font-semibold block uppercase tracking-wider text-[10px]">
                    University Email
                  </span>
                  <span className="text-sm font-medium text-slate-800 mt-1 block truncate">
                    {studentProfile.email}
                  </span>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-slate-500 font-semibold block uppercase tracking-wider text-[10px]">
                    Academic Department
                  </span>
                  <span className="text-sm font-medium text-slate-800 mt-1 block">
                    {studentProfile.department}
                  </span>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-slate-500 font-semibold block uppercase tracking-wider text-[10px]">
                    Current Academic Semester
                  </span>
                  <span className="text-sm font-medium text-slate-800 mt-1 block">
                    {studentProfile.semester}
                  </span>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-slate-500 font-semibold block uppercase tracking-wider text-[10px]">
                    Hostel Block
                  </span>
                  <span className="text-sm font-medium text-slate-800 mt-1 block">
                    {studentProfile.hostelBlock}
                  </span>
                </div>
              </div>

              {/* Editable hostel room & phone */}
              <div className="p-5 rounded-2xl bg-blue-50/50 border border-blue-200/80">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-blue-700" />
                    <h3 className="text-xs font-bold text-blue-950 uppercase tracking-wider">
                      Hostel Residence &amp; Emergency Phone
                    </h3>
                  </div>
                  {!isEditingProfile && (
                    <button
                      id="edit-profile-btn"
                      type="button"
                      onClick={() => setIsEditingProfile(true)}
                      className="text-xs font-semibold text-blue-700 hover:text-blue-900 flex items-center gap-1"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit Details</span>
                    </button>
                  )}
                </div>

                {isEditingProfile ? (
                  <form onSubmit={handleSaveProfile} className="space-y-3 text-xs">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">
                          Room Number
                        </label>
                        <input
                          type="text"
                          required
                          value={editRoom}
                          onChange={(e) => setEditRoom(e.target.value)}
                          className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/30"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">
                          Contact Phone Number
                        </label>
                        <input
                          type="text"
                          required
                          value={editPhone}
                          onChange={(e) => setEditPhone(e.target.value)}
                          className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/30"
                        />
                      </div>
                    </div>
                    <div className="flex items-center justify-end gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => setIsEditingProfile(false)}
                        className="px-3 py-1.5 text-xs text-slate-600 hover:text-slate-800"
                      >
                        Cancel
                      </button>
                      <button
                        id="save-profile-btn"
                        type="submit"
                        className="px-4 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white font-semibold text-xs flex items-center gap-1.5 shadow-2xs"
                      >
                        <Save className="w-3.5 h-3.5" />
                        <span>Save Changes</span>
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <span className="text-slate-500">Assigned Room:</span>{' '}
                      <strong className="text-slate-800">{studentProfile.roomNo}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500">Emergency Phone:</span>{' '}
                      <strong className="text-slate-800">{studentProfile.phone || '+91 98765 43210'}</strong>
                    </div>
                  </div>
                )}
              </div>

              {/* Guidelines Box */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-1.5">
                <div className="font-semibold text-slate-800 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-amber-500" />
                  <span>IU Student Care Code of Conduct</span>
                </div>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  All grievances submitted are monitored by Indrashil University Proctorial and Hostel committees. False reporting or intentional misuse of emergency channels is subject to university disciplinary guidelines.
                </p>
              </div>
            </div>
          </section>
        )}

        {/* 6. Emergency Helpline Callout */}
        <section className="mt-8 p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-blue-900 to-[#0b1f3a] text-white flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
          <div className="flex items-center gap-3.5">
            <div className="p-2.5 rounded-xl bg-white/10 text-amber-300">
              <PhoneCall className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold">Need Immediate Physical or Medical Assistance?</div>
              <div className="text-xs text-slate-300 mt-0.5">
                Indrashil University 24/7 Security &amp; Hostel Warden Control: <strong>+91 63591 08888 (Ext 201)</strong>
              </div>
            </div>
          </div>
          <button
            onClick={() => setActiveTab('new-complaint')}
            className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-900 font-bold text-xs shrink-0 transition-colors shadow-xs"
          >
            Lodge Urgent Ticket
          </button>
        </section>
      </main>

      {/* Selected Complaint Detail Modal */}
      {selectedComplaint && (
        <div
          id="complaint-detail-modal-backdrop"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedComplaint(null);
          }}
        >
          <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-gradient-to-r from-[#0b1f3a] to-[#1e3a8a] p-5 text-white flex items-center justify-between">
              <div>
                <span className="font-mono text-xs font-bold text-amber-300 bg-white/10 px-2 py-0.5 rounded">
                  {selectedComplaint.id}
                </span>
                <h3 className="text-base font-bold mt-1.5">{selectedComplaint.title}</h3>
              </div>
              <button
                onClick={() => setSelectedComplaint(null)}
                className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <div className="flex justify-between items-center pb-3 border-b border-slate-100">
                <span className="text-slate-500 font-medium">Status</span>
                <span>{getStatusBadge(selectedComplaint.status)}</span>
              </div>

              <div className="flex justify-between items-center pb-3 border-b border-slate-100">
                <span className="text-slate-500 font-medium">Category</span>
                <span className="font-bold text-slate-800">{selectedComplaint.category}</span>
              </div>

              <div className="flex justify-between items-center pb-3 border-b border-slate-100">
                <span className="text-slate-500 font-medium">Location</span>
                <span className="font-semibold text-slate-800">{selectedComplaint.location}</span>
              </div>

              <div className="flex justify-between items-center pb-3 border-b border-slate-100">
                <span className="text-slate-500 font-medium">Logged Date</span>
                <span className="text-slate-700">{selectedComplaint.createdAt}</span>
              </div>

              {selectedComplaint.assignedTo && (
                <div className="flex justify-between items-center pb-3 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Assigned Officer</span>
                  <span className="font-semibold text-slate-800">{selectedComplaint.assignedTo}</span>
                </div>
              )}

              <div>
                <div className="text-slate-500 font-medium mb-1">Issue Description</div>
                <div className="p-3.5 bg-slate-50 rounded-xl text-slate-700 leading-relaxed border border-slate-100">
                  {selectedComplaint.description}
                </div>
              </div>

              {selectedComplaint.remarks && (
                <div>
                  <div className="text-slate-500 font-medium mb-1">Official Resolution Remarks</div>
                  <div className="p-3.5 bg-blue-50/70 border border-blue-100 rounded-xl text-blue-950 leading-relaxed font-medium">
                    {selectedComplaint.remarks}
                  </div>
                </div>
              )}

              <div className="pt-2">
                <button
                  id="close-complaint-details-btn"
                  onClick={() => setSelectedComplaint(null)}
                  className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-xl transition-colors"
                >
                  Close Ticket Details
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Logout Confirmation Modal */}
      {showLogoutConfirm && (
        <div
          id="logout-confirmation-modal"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowLogoutConfirm(false);
          }}
        >
          <div className="relative w-full max-w-sm bg-white rounded-2xl shadow-2xl border border-slate-200 p-6 text-center animate-in fade-in zoom-in-95 duration-150">
            <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto mb-3">
              <LogOut className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Sign Out of Student Portal?</h3>
            <p className="text-xs text-slate-500 mt-1">
              Are you sure you want to log out from Smart Campus Care IU? You will be redirected to the homepage.
            </p>
            <div className="mt-5 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setShowLogoutConfirm(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                id="confirm-logout-btn"
                type="button"
                onClick={() => {
                  setShowLogoutConfirm(false);
                  onLogout();
                }}
                className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs transition-colors shadow-2xs"
              >
                Yes, Sign Out
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
