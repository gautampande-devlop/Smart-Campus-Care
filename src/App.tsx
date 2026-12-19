import { useState, FormEvent } from 'react';
import { 
  GraduationCap, 
  ShieldCheck, 
  ArrowRight,
  ClipboardPenLine,
  SearchCheck,
  Zap,
  Building2, 
  Wrench, 
  Wifi, 
  BookOpen, 
  CheckCircle2, 
  Clock, 
  Shield, 
  Mail, 
  Phone, 
  MapPin, 
  Send 
} from 'lucide-react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { LoginModal } from './components/LoginModal';
import { TrackModal } from './components/TrackModal';
import { StudentLoginPage } from './components/StudentLoginPage';
import { StudentDashboard } from './components/StudentDashboard';
import { AdminDashboard } from './components/AdminDashboard';
import { NewComplaintPage } from './components/NewComplaintPage';
import { MyComplaintsPage } from './components/MyComplaintsPage';
import { ComplaintDetailsPage } from './components/ComplaintDetailsPage';
import { AdminUser, LoginRole, PageView, StudentUser, Complaint } from './types';
import { getStoredComplaints } from './utils/complaintStorage';
import { logoutFirebaseUser } from './services/firebaseService';

export default function App() {
  const [currentView, setCurrentView] = useState<PageView>('home');
  const [loggedInStudent, setLoggedInStudent] = useState<StudentUser | null>(null);
  const [loggedInAdmin, setLoggedInAdmin] = useState<AdminUser | null>(null);
  const [activeLoginRole, setActiveLoginRole] = useState<LoginRole>(null);
  const [trackModalOpen, setTrackModalOpen] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(() => {
    const all = getStoredComplaints();
    return all.length > 0 ? all[0] : null;
  });

  // Contact Form State
  const [contactFormSubmitted, setContactFormSubmitted] = useState(false);
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMessage, setContactMessage] = useState('');

  const navigateTo = (view: PageView) => {
    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenStudentLogin = () => {
    if (loggedInStudent) {
      navigateTo('student-dashboard');
    } else {
      navigateTo('student-login');
    }
  };

  const handleOpenAdminLogin = () => {
    if (loggedInAdmin) {
      navigateTo('admin-dashboard');
    } else {
      setActiveLoginRole('admin');
    }
  };

  const handleStudentLoginSuccess = (user: StudentUser) => {
    setLoggedInStudent(user);
    navigateTo('student-dashboard');
  };

  const handleAdminLoginSuccess = (admin: AdminUser) => {
    setLoggedInAdmin(admin);
    navigateTo('admin-dashboard');
  };

  const handleStudentLogout = async () => {
    await logoutFirebaseUser();
    setLoggedInStudent(null);
    navigateTo('home');
  };

  const handleAdminLogout = async () => {
    await logoutFirebaseUser();
    setLoggedInAdmin(null);
    navigateTo('home');
  };

  const handleContactSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!contactName || !contactEmail || !contactMessage) return;
    setContactFormSubmitted(true);
  };

  // If in Admin Dashboard view
  if (currentView === 'admin-dashboard' && loggedInAdmin) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50">
        <AdminDashboard
          admin={loggedInAdmin}
          onLogout={handleAdminLogout}
          onNavigateHome={() => navigateTo('home')}
        />
        <Footer />
      </div>
    );
  }

  // If in Student Dashboard view
  if (currentView === 'student-dashboard' && loggedInStudent) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50">
        <StudentDashboard
          user={loggedInStudent}
          onLogout={handleStudentLogout}
          onNavigateHome={() => navigateTo('home')}
        />
        <Footer />
      </div>
    );
  }

  // If in Student Login Page view
  if (currentView === 'student-login') {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 selection:bg-blue-100 selection:text-blue-900">
        <Navbar
          currentView={currentView}
          loggedInStudent={loggedInStudent}
          onNavigateHome={() => navigateTo('home')}
          onNavigateStudentLogin={handleOpenStudentLogin}
          onNavigateDashboard={() => navigateTo('student-dashboard')}
          onOpenAdminLogin={handleOpenAdminLogin}
        />
        <main className="flex-1 flex flex-col justify-center">
          <StudentLoginPage
            onSuccessLogin={handleStudentLoginSuccess}
            onNavigateHome={() => navigateTo('home')}
            onSwitchToAdmin={handleOpenAdminLogin}
          />
        </main>
        <Footer />

        {/* Modal for Admin if toggled from login page */}
        <LoginModal
          role={activeLoginRole}
          onClose={() => setActiveLoginRole(null)}
          onAdminSuccess={handleAdminLoginSuccess}
          onStudentSuccess={handleStudentLoginSuccess}
          onSwitchRole={(role) => {
            if (role === 'student') {
              setActiveLoginRole(null);
              navigateTo('student-login');
            } else {
              setActiveLoginRole('admin');
            }
          }}
        />
      </div>
    );
  }

  // If in New Complaint Page view
  if (currentView === 'new-complaint') {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 selection:bg-blue-100 selection:text-blue-900">
        <Navbar
          currentView={currentView}
          loggedInStudent={loggedInStudent}
          onNavigateHome={() => navigateTo('home')}
          onNavigateStudentLogin={handleOpenStudentLogin}
          onNavigateDashboard={() => navigateTo('student-dashboard')}
          onNavigateMyComplaints={() => navigateTo('my-complaints')}
          onOpenAdminLogin={handleOpenAdminLogin}
        />
        <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <NewComplaintPage
            user={loggedInStudent || undefined}
            onCancel={() => {
              if (loggedInStudent) {
                navigateTo('student-dashboard');
              } else {
                navigateTo('home');
              }
            }}
            onSuccessNavigate={() => {
              if (loggedInStudent) {
                navigateTo('student-dashboard');
              } else {
                navigateTo('home');
              }
            }}
          />
        </main>
        <Footer />

        <LoginModal
          role={activeLoginRole}
          onClose={() => setActiveLoginRole(null)}
          onAdminSuccess={handleAdminLoginSuccess}
          onStudentSuccess={handleStudentLoginSuccess}
          onSwitchRole={(role) => {
            if (role === 'student') {
              setActiveLoginRole(null);
              navigateTo('student-login');
            } else {
              setActiveLoginRole('admin');
            }
          }}
        />
      </div>
    );
  }

  // If in My Complaints Page view
  if (currentView === 'my-complaints') {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 selection:bg-blue-100 selection:text-blue-900">
        <Navbar
          currentView={currentView}
          loggedInStudent={loggedInStudent}
          onNavigateHome={() => navigateTo('home')}
          onNavigateStudentLogin={handleOpenStudentLogin}
          onNavigateDashboard={() => navigateTo('student-dashboard')}
          onNavigateMyComplaints={() => navigateTo('my-complaints')}
          onOpenAdminLogin={handleOpenAdminLogin}
        />
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <MyComplaintsPage
            user={loggedInStudent || undefined}
            onNavigateNewComplaint={() => navigateTo('new-complaint')}
            onViewDetails={(complaint) => {
              setSelectedComplaint(complaint);
              navigateTo('complaint-details');
            }}
            onNavigateBack={() => {
              if (loggedInStudent) {
                navigateTo('student-dashboard');
              } else {
                navigateTo('home');
              }
            }}
          />
        </main>
        <Footer />

        <LoginModal
          role={activeLoginRole}
          onClose={() => setActiveLoginRole(null)}
          onAdminSuccess={handleAdminLoginSuccess}
          onStudentSuccess={handleStudentLoginSuccess}
          onSwitchRole={(role) => {
            if (role === 'student') {
              setActiveLoginRole(null);
              navigateTo('student-login');
            } else {
              setActiveLoginRole('admin');
            }
          }}
        />
      </div>
    );
  }

  // If in Complaint Details Page view
  if (currentView === 'complaint-details' && selectedComplaint) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 selection:bg-blue-100 selection:text-blue-900">
        <Navbar
          currentView={currentView}
          loggedInStudent={loggedInStudent}
          onNavigateHome={() => navigateTo('home')}
          onNavigateStudentLogin={handleOpenStudentLogin}
          onNavigateDashboard={() => navigateTo('student-dashboard')}
          onNavigateMyComplaints={() => navigateTo('my-complaints')}
          onOpenAdminLogin={handleOpenAdminLogin}
        />
        <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <ComplaintDetailsPage
            complaint={selectedComplaint}
            user={loggedInStudent || undefined}
            onNavigateBack={() => {
              if (loggedInStudent) {
                navigateTo('my-complaints');
              } else {
                navigateTo('my-complaints');
              }
            }}
            onNavigateNewComplaint={() => navigateTo('new-complaint')}
          />
        </main>
        <Footer />

        <LoginModal
          role={activeLoginRole}
          onClose={() => setActiveLoginRole(null)}
          onAdminSuccess={handleAdminLoginSuccess}
          onStudentSuccess={handleStudentLoginSuccess}
          onSwitchRole={(role) => {
            if (role === 'student') {
              setActiveLoginRole(null);
              navigateTo('student-login');
            } else {
              setActiveLoginRole('admin');
            }
          }}
        />
      </div>
    );
  }

  // Default: Homepage View
  return (
    <div id="home" className="min-h-screen flex flex-col bg-slate-50 text-slate-900 selection:bg-blue-100 selection:text-blue-900 scroll-smooth">
      {/* 1. Navigation Bar */}
      <Navbar
        currentView={currentView}
        loggedInStudent={loggedInStudent}
        onNavigateHome={() => navigateTo('home')}
        onNavigateStudentLogin={handleOpenStudentLogin}
        onNavigateDashboard={() => navigateTo('student-dashboard')}
        onNavigateMyComplaints={() => navigateTo('my-complaints')}
        onOpenAdminLogin={handleOpenAdminLogin}
      />

      {/* Main Content */}
      <main className="flex-1">
        {/* 2. Hero Section */}
        <section className="relative overflow-hidden bg-gradient-to-b from-white via-slate-50 to-blue-50/40 border-b border-slate-200">
          {/* Geometric decorative background grid */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f01f_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f01f_1px,transparent_1px)] bg-[size:3.5rem_3.5rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none" />

          <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16 sm:pt-16 sm:pb-20 text-center">
            {/* University Tag */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200/80 text-blue-900 text-xs sm:text-sm font-semibold mb-6 shadow-xs">
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
              <span>Indrashil University • Student Grievance &amp; Care Portal</span>
            </div>

            {/* Title */}
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-tight">
              Smart Campus Care <span className="text-blue-700">IU</span>
            </h1>

            {/* Hero Section Explanation */}
            <p className="mt-4 sm:mt-6 text-lg sm:text-2xl font-medium text-slate-700 max-w-3xl mx-auto leading-relaxed">
              Report campus and hostel problems easily and track their status.
            </p>

            <p className="mt-2 text-sm sm:text-base text-slate-500 max-w-2xl mx-auto">
              Empowering Indrashil University students with transparent grievance lodging, 
              direct warden communication, and rapid maintenance turnaround.
            </p>

            {/* Login Action Buttons */}
            <div className="mt-8 sm:mt-10 flex flex-col sm:flex-row items-center justify-center gap-4 max-w-lg mx-auto">
              {/* Student Login Button */}
              <button
                id="hero-student-login-btn"
                onClick={handleOpenStudentLogin}
                className="w-full sm:w-1/2 group relative px-6 py-4 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-semibold text-base shadow-md hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-3 border border-blue-800"
              >
                <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center text-white shrink-0 group-hover:scale-105 transition-transform">
                  <GraduationCap className="w-5 h-5 text-amber-300" />
                </div>
                <div className="text-left">
                  <div className="text-[11px] font-medium text-blue-200 uppercase tracking-wider">Students</div>
                  <div className="text-sm sm:text-base font-bold flex items-center gap-1">
                    {loggedInStudent ? 'Go to Dashboard' : 'Student Login'}
                    <ArrowRight className="w-4 h-4 ml-0.5 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </button>

              {/* Admin Login Button */}
              <button
                id="hero-admin-login-btn"
                onClick={handleOpenAdminLogin}
                className="w-full sm:w-1/2 group relative px-6 py-4 rounded-xl bg-[#0f294a] hover:bg-[#163761] text-white font-semibold text-base shadow-md hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-3 border border-slate-700"
              >
                <div className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center text-white shrink-0 group-hover:scale-105 transition-transform">
                  <ShieldCheck className="w-5 h-5 text-amber-400" />
                </div>
                <div className="text-left">
                  <div className="text-[11px] font-medium text-amber-300 uppercase tracking-wider">Faculty &amp; Staff</div>
                  <div className="text-sm sm:text-base font-bold flex items-center gap-1">
                    Admin Login
                    <ArrowRight className="w-4 h-4 ml-0.5 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </button>
            </div>
          </div>
        </section>

        {/* 3. Three Feature Cards */}
        <section id="features" className="py-14 sm:py-18 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-2.5 py-1 rounded border border-blue-200">
              Core Capabilities
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-3">
              How Smart Campus Care Helps You
            </h2>
            <p className="text-sm text-slate-600 mt-2">
              Three streamlined pillars designed for a hassle-free student campus life.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            {/* Card 1: Submit Complaint */}
            <div 
              id="feature-card-submit"
              className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between group"
            >
              <div>
                <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-100 text-blue-700 flex items-center justify-center mb-5 group-hover:bg-blue-700 group-hover:text-white transition-colors duration-200">
                  <ClipboardPenLine className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 tracking-tight">
                  Submit Complaint
                </h3>
                <p className="text-sm text-slate-600 mt-3 leading-relaxed">
                  Lodge complaints effortlessly for hostel rooms, mess food quality, electrical repairs, Wi-Fi connectivity, or laboratory equipment. Add your room or block details in seconds.
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100">
                <button
                  id="card-submit-complaint-btn"
                  onClick={() => navigateTo('new-complaint')}
                  className="w-full py-2.5 px-4 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-800 text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <span>Submit a Complaint</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Card 2: Track Complaint */}
            <div 
              id="feature-card-track"
              className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between group"
            >
              <div>
                <div className="w-12 h-12 rounded-xl bg-amber-50 border border-amber-100 text-amber-700 flex items-center justify-center mb-5 group-hover:bg-amber-600 group-hover:text-white transition-colors duration-200">
                  <SearchCheck className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 tracking-tight">
                  Track Complaint
                </h3>
                <p className="text-sm text-slate-600 mt-3 leading-relaxed">
                  Monitor the real-time status of your submitted grievance. View assigned maintenance technicians, timeline progress milestones, and official resolution remarks.
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex flex-col gap-2">
                <button
                  id="card-track-complaint-btn"
                  onClick={() => navigateTo('my-complaints')}
                  className="w-full py-2.5 px-4 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <span>Track My Complaints</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  id="card-search-ticket-btn"
                  onClick={() => setTrackModalOpen(true)}
                  className="w-full py-1.5 text-[11px] font-medium text-slate-500 hover:text-slate-800 transition-colors"
                >
                  Quick search ticket demo...
                </button>
              </div>
            </div>

            {/* Card 3: Quick Resolution */}
            <div 
              id="feature-card-resolution"
              className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between group"
            >
              <div>
                <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-700 flex items-center justify-center mb-5 group-hover:bg-emerald-700 group-hover:text-white transition-colors duration-200">
                  <Zap className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 tracking-tight">
                  Quick Resolution
                </h3>
                <p className="text-sm text-slate-600 mt-3 leading-relaxed">
                  Direct routing to designated Indrashil University estate officers, wardens, and IT department staff ensures immediate escalation and swift resolution timelines.
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100">
                <div className="flex items-center justify-between text-xs text-slate-500 py-1">
                  <span className="font-medium text-emerald-700 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> 24-48 hr resolution target
                  </span>
                  <span className="font-semibold text-slate-700">Verified by Student</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. About Section */}
        <section id="about" className="py-14 sm:py-20 bg-white border-y border-slate-200">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-2.5 py-1 rounded border border-blue-200">
                  About the Portal
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-3 leading-tight">
                  Built for the Students of Indrashil University
                </h2>
                <p className="text-sm sm:text-base text-slate-600 mt-4 leading-relaxed">
                  <strong>Smart Campus Care IU</strong> is the dedicated institutional grievance redressal 
                  and facility management platform created to ensure that every student at Indrashil University 
                  enjoys a safe, comfortable, and top-tier academic and residential experience.
                </p>
                <p className="text-sm text-slate-600 mt-3 leading-relaxed">
                  Whether living in campus hostels or attending laboratories across our Engineering, 
                  Pharmacy, and Applied Sciences faculties, issues are logged digitally, eliminating lost paperwork 
                  and providing full accountability.
                </p>

                {/* Key Pillars */}
                <div className="mt-6 grid grid-cols-2 gap-3 text-xs">
                  <div className="flex items-center gap-2 p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                    <Building2 className="w-4 h-4 text-blue-700 shrink-0" />
                    <span className="font-semibold text-slate-800">Hostel &amp; Mess Care</span>
                  </div>
                  <div className="flex items-center gap-2 p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                    <Wrench className="w-4 h-4 text-amber-600 shrink-0" />
                    <span className="font-semibold text-slate-800">Estate &amp; Maintenance</span>
                  </div>
                  <div className="flex items-center gap-2 p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                    <Wifi className="w-4 h-4 text-indigo-600 shrink-0" />
                    <span className="font-semibold text-slate-800">Campus Wi-Fi &amp; Labs</span>
                  </div>
                  <div className="flex items-center gap-2 p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                    <BookOpen className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span className="font-semibold text-slate-800">Academic Support</span>
                  </div>
                </div>
              </div>

              {/* Quality & Trust Card */}
              <div className="bg-gradient-to-br from-[#0b1f3a] to-[#1e3a8a] text-white p-7 sm:p-8 rounded-2xl shadow-lg border border-slate-800">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-amber-400">
                    <Shield className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="text-xs uppercase font-semibold text-amber-300">Institutional Governance</div>
                    <div className="text-lg font-bold">Safe, Confidential &amp; Verified</div>
                  </div>
                </div>

                <ul className="space-y-3.5 text-xs text-slate-200 mt-4">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Every complaint is timestamped and acknowledged with a unique tracking token.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Hostel wardens and department chairs receive immediate email and dashboard notifications.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Resolution is only marked complete after verification and satisfaction sign-off.</span>
                  </li>
                </ul>

                <div className="mt-6 pt-5 border-t border-white/10 flex items-center justify-between">
                  <div className="text-[11px] text-slate-300">
                    Official Portal of Indrashil University
                  </div>
                  <button
                    onClick={handleOpenStudentLogin}
                    className="px-3.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-900 text-xs font-bold transition-colors"
                  >
                    Open Student Portal
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 5. Contact Section */}
        <section id="contact" className="py-14 sm:py-20 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-2.5 py-1 rounded border border-blue-200">
              Get in Touch
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-3">
              Campus Care Contact &amp; Help Desk
            </h2>
            <p className="text-sm text-slate-600 mt-2">
              Have an urgent facility emergency or require immediate assistance from the administration?
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Campus Info Card */}
            <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs space-y-6">
              <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3">
                Indrashil University Help Desks
              </h3>

              <div className="space-y-4 text-sm text-slate-600">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-blue-50 text-blue-700 shrink-0">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-semibold text-slate-800">Campus Address</div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      Indrashil University, Rajpur, Taluka - Kadi, Dist. Mehsana - 382715, Gujarat, India.
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-amber-50 text-amber-700 shrink-0">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-semibold text-slate-800">Direct Helpline</div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      +91 63591 08888 (Central Campus Office)
                    </div>
                    <div className="text-xs text-slate-500">
                      Hostel Control Room: Ext 201 / 202
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-indigo-50 text-indigo-700 shrink-0">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-semibold text-slate-800">Care Email Support</div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      support@indrashiluniversity.edu.in
                    </div>
                    <div className="text-xs text-slate-500">
                      grievance.cell@indrashiluniversity.edu.in
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-emerald-50 text-emerald-700 shrink-0">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-semibold text-slate-800">Office Working Hours</div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      Monday to Friday: 9:00 AM – 5:00 PM
                    </div>
                    <div className="text-xs text-emerald-700 font-medium">
                      Hostel Emergency Desk: Available 24 Hours
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Contact Form */}
            <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs">
              <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3 mb-5">
                Send a Message to Campus Care
              </h3>

              {contactFormSubmitted ? (
                <div className="p-5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-center">
                  <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
                  <h4 className="text-base font-bold">Message Received</h4>
                  <p className="text-xs text-emerald-800 mt-1">
                    Thank you, {contactName}. The Indrashil University Campus Care help desk has received your note and will reach out via {contactEmail}.
                  </p>
                  <button
                    onClick={() => {
                      setContactFormSubmitted(false);
                      setContactMessage('');
                    }}
                    className="mt-4 px-4 py-2 rounded-lg bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 transition-colors"
                  >
                    Send Another Note
                  </button>
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                      Your Full Name
                    </label>
                    <input
                      id="contact-name-input"
                      type="text"
                      required
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      placeholder="e.g. Rahul Sharma"
                      className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                      Student / Staff Email
                    </label>
                    <input
                      id="contact-email-input"
                      type="email"
                      required
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      placeholder="e.g. rahul.s@indrashiluniversity.edu.in"
                      className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                      Message / Inquired Department
                    </label>
                    <textarea
                      id="contact-message-input"
                      required
                      rows={3}
                      value={contactMessage}
                      onChange={(e) => setContactMessage(e.target.value)}
                      placeholder="Describe your inquiry or request..."
                      className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600"
                    />
                  </div>

                  <button
                    id="contact-submit-btn"
                    type="submit"
                    className="w-full py-2.5 px-4 rounded-lg bg-blue-700 hover:bg-blue-800 text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2 shadow-xs"
                  >
                    <span>Send Message to Help Desk</span>
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>
      </main>

      {/* University Footer */}
      <Footer />

      {/* Interactive Login Modal for Admin */}
      <LoginModal
        role={activeLoginRole}
        onClose={() => setActiveLoginRole(null)}
        onAdminSuccess={handleAdminLoginSuccess}
        onStudentSuccess={handleStudentLoginSuccess}
        onSwitchRole={(newRole) => {
          if (newRole === 'student') {
            setActiveLoginRole(null);
            handleOpenStudentLogin();
          } else {
            setActiveLoginRole('admin');
          }
        }}
      />

      {/* Interactive Live Status Track Modal */}
      <TrackModal
        isOpen={trackModalOpen}
        onClose={() => setTrackModalOpen(false)}
        onOpenLogin={(role) => {
          setTrackModalOpen(false);
          if (role === 'student') {
            handleOpenStudentLogin();
          } else {
            handleOpenAdminLogin();
          }
        }}
      />
    </div>
  );
}
