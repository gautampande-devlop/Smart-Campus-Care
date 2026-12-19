import React, { useState } from 'react';
import { ShieldCheck, GraduationCap, PhoneCall, Menu, X, ChevronDown, LogIn, LayoutDashboard, ClipboardList } from 'lucide-react';
import { PageView, StudentUser } from '../types';

interface NavbarProps {
  currentView: PageView;
  loggedInStudent: StudentUser | null;
  onNavigateHome: () => void;
  onNavigateStudentLogin: () => void;
  onNavigateDashboard: () => void;
  onNavigateMyComplaints?: () => void;
  onOpenAdminLogin: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  loggedInStudent,
  onNavigateHome,
  onNavigateStudentLogin,
  onNavigateDashboard,
  onNavigateMyComplaints,
  onOpenAdminLogin,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loginDropdownOpen, setLoginDropdownOpen] = useState(false);

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    setLoginDropdownOpen(false);
    if (currentView !== 'home') {
      onNavigateHome();
      setTimeout(() => {
        const element = document.getElementById(id);
        if (element) element.scrollIntoView({ behavior: 'smooth' });
      }, 100);
      return;
    }

    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white/95 backdrop-blur-md">
      {/* Top micro-bar for university accreditation & helpline */}
      <div className="bg-[#0b1f3a] text-slate-200 text-xs py-1.5 px-4 sm:px-8 flex justify-between items-center tracking-wide">
        <span className="truncate font-medium flex items-center gap-1.5">
          <span className="inline-block w-2 h-2 rounded-full bg-amber-400"></span>
          Indrashil University — Student Grievance Redressal &amp; Facility Care
        </span>
        <div className="hidden sm:flex items-center gap-4 text-slate-300">
          <span className="flex items-center gap-1.5 hover:text-white transition-colors">
            <PhoneCall className="w-3.5 h-3.5 text-amber-400" />
            Campus Helpline: +91 63591 08888
          </span>
          <span className="text-slate-500">|</span>
          <span className="text-slate-300">support@indrashiluniversity.edu.in</span>
        </div>
      </div>

      {/* Main navigation bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Logo and University text */}
        <div 
          onClick={onNavigateHome}
          className="flex items-center gap-3 cursor-pointer group"
          id="nav-logo"
        >
          <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-gradient-to-br from-[#0f294a] to-[#1e3a8a] flex items-center justify-center text-amber-400 shadow-sm border border-slate-200/50 group-hover:scale-105 transition-transform">
            <GraduationCap className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 bg-amber-50 border border-amber-200/80 px-1.5 py-0.2 rounded">
                Indrashil University
              </span>
            </div>
            <span className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight leading-tight block">
              Smart Campus Care <span className="text-blue-700">IU</span>
            </span>
          </div>
        </div>

        {/* Desktop Navigation Links: Home, About, Login, Contact */}
        <nav className="hidden md:flex items-center gap-1 lg:gap-2">
          <button
            id="nav-link-home"
            onClick={onNavigateHome}
            className={`px-3.5 py-2 text-sm font-semibold rounded-lg transition-colors ${
              currentView === 'home'
                ? 'text-blue-800 bg-blue-50/80 font-bold'
                : 'text-slate-700 hover:text-blue-800 hover:bg-slate-100'
            }`}
          >
            Home
          </button>
          
          <button
            id="nav-link-about"
            onClick={() => scrollToSection('about')}
            className="px-3.5 py-2 text-sm font-semibold text-slate-700 hover:text-blue-800 hover:bg-slate-100 rounded-lg transition-colors"
          >
            About
          </button>

          {/* Login Dropdown or Active Dashboard Link */}
          {loggedInStudent ? (
            <div className="flex items-center gap-1">
              <button
                id="nav-link-dashboard"
                onClick={onNavigateDashboard}
                className={`px-3 py-2 text-sm font-semibold rounded-lg transition-colors flex items-center gap-1.5 ${
                  currentView === 'student-dashboard'
                    ? 'text-blue-800 bg-blue-50 font-bold'
                    : 'text-slate-700 hover:text-blue-800 hover:bg-slate-100'
                }`}
              >
                <LayoutDashboard className="w-4 h-4 text-blue-700" />
                <span>Dashboard ({loggedInStudent.name.split(' ')[0]})</span>
              </button>

              {onNavigateMyComplaints && (
                <button
                  id="nav-link-my-complaints"
                  onClick={onNavigateMyComplaints}
                  className={`px-3 py-2 text-sm font-semibold rounded-lg transition-colors flex items-center gap-1.5 ${
                    currentView === 'my-complaints'
                      ? 'text-blue-800 bg-blue-50 font-bold'
                      : 'text-slate-700 hover:text-blue-800 hover:bg-slate-100'
                  }`}
                >
                  <ClipboardList className="w-4 h-4 text-blue-700" />
                  <span>My Complaints</span>
                </button>
              )}
            </div>
          ) : (
            <div className="relative">
              <button
                id="nav-link-login"
                onClick={() => setLoginDropdownOpen(!loginDropdownOpen)}
                className={`px-3.5 py-2 text-sm font-semibold rounded-lg transition-colors flex items-center gap-1.5 ${
                  currentView === 'student-login'
                    ? 'text-blue-800 bg-blue-50 font-bold'
                    : 'text-slate-700 hover:text-blue-800 hover:bg-slate-100'
                }`}
              >
                <LogIn className="w-4 h-4 text-blue-700" />
                <span>Login</span>
                <ChevronDown className={`w-3.5 h-3.5 text-slate-500 transition-transform ${loginDropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {loginDropdownOpen && (
                <div 
                  id="nav-login-dropdown-menu"
                  className="absolute left-0 mt-2 w-56 rounded-xl bg-white shadow-xl border border-slate-200 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150"
                >
                  <div className="px-3 py-1.5 border-b border-slate-100 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                    Select Portal Access
                  </div>
                  <button
                    id="dropdown-student-login"
                    onClick={() => {
                      setLoginDropdownOpen(false);
                      onNavigateStudentLogin();
                    }}
                    className="w-full text-left px-3.5 py-2.5 text-xs font-semibold text-slate-800 hover:bg-blue-50 hover:text-blue-900 flex items-center gap-2.5 transition-colors"
                  >
                    <div className="p-1 rounded bg-blue-100 text-blue-700">
                      <GraduationCap className="w-4 h-4" />
                    </div>
                    <div>
                      <div>Student Login</div>
                      <div className="text-[11px] text-slate-500 font-normal">Lodge &amp; track complaints</div>
                    </div>
                  </button>
                  <button
                    id="dropdown-admin-login"
                    onClick={() => {
                      setLoginDropdownOpen(false);
                      onOpenAdminLogin();
                    }}
                    className="w-full text-left px-3.5 py-2.5 text-xs font-semibold text-slate-800 hover:bg-blue-50 hover:text-blue-900 flex items-center gap-2.5 transition-colors"
                  >
                    <div className="p-1 rounded bg-slate-100 text-[#0f294a]">
                      <ShieldCheck className="w-4 h-4" />
                    </div>
                    <div>
                      <div>Admin / Staff Login</div>
                      <div className="text-[11px] text-slate-500 font-normal">Wardens &amp; maintenance staff</div>
                    </div>
                  </button>
                </div>
              )}
            </div>
          )}

          <button
            id="nav-link-contact"
            onClick={() => scrollToSection('contact')}
            className="px-3.5 py-2 text-sm font-semibold text-slate-700 hover:text-blue-800 hover:bg-slate-100 rounded-lg transition-colors"
          >
            Contact
          </button>
        </nav>

        {/* Quick Direct Action Buttons */}
        <div className="hidden lg:flex items-center gap-2.5">
          {loggedInStudent ? (
            <button
              id="nav-logged-in-profile-btn"
              onClick={onNavigateDashboard}
              className="px-3.5 py-2 text-xs font-bold rounded-lg text-blue-900 bg-blue-50 hover:bg-blue-100 border border-blue-200/80 transition-all flex items-center gap-2"
            >
              <div className="w-5 h-5 rounded-full bg-blue-700 text-white flex items-center justify-center text-[10px]">
                {loggedInStudent.name.charAt(0)}
              </div>
              <span>Student Desk</span>
            </button>
          ) : (
            <button
              id="nav-student-login-btn"
              onClick={onNavigateStudentLogin}
              className="px-3.5 py-2 text-xs font-bold rounded-lg text-blue-900 bg-blue-50 hover:bg-blue-100 border border-blue-200/80 transition-all duration-150 flex items-center gap-1.5"
            >
              <GraduationCap className="w-3.5 h-3.5 text-blue-700" />
              Student Login
            </button>
          )}

          <button
            id="nav-admin-login-btn"
            onClick={onOpenAdminLogin}
            className="px-3.5 py-2 text-xs font-bold rounded-lg bg-[#0f294a] hover:bg-[#163761] text-white transition-all duration-150 shadow-xs flex items-center gap-1.5 border border-slate-700"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
            <span>Admin Login</span>
          </button>
        </div>

        {/* Mobile Hamburger Button */}
        <button
          id="mobile-menu-toggle-btn"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100 transition-colors"
          aria-label="Toggle Navigation Menu"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div id="mobile-nav-drawer" className="md:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-6 space-y-2 shadow-lg">
          <button
            id="mobile-nav-home"
            onClick={() => {
              setMobileMenuOpen(false);
              onNavigateHome();
            }}
            className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors"
          >
            Home
          </button>
          <button
            id="mobile-nav-about"
            onClick={() => scrollToSection('about')}
            className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors"
          >
            About
          </button>
          <button
            id="mobile-nav-contact"
            onClick={() => scrollToSection('contact')}
            className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors"
          >
            Contact
          </button>
          
          <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
            {loggedInStudent ? (
              <>
                <button
                  id="mobile-student-dash-btn"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onNavigateDashboard();
                  }}
                  className="w-full py-2.5 px-4 text-center rounded-lg font-semibold text-sm bg-blue-700 text-white flex items-center justify-center gap-2"
                >
                  <LayoutDashboard className="w-4 h-4 text-amber-300" />
                  Go to Student Dashboard
                </button>
                {onNavigateMyComplaints && (
                  <button
                    id="mobile-my-complaints-btn"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onNavigateMyComplaints();
                    }}
                    className="w-full py-2.5 px-4 text-center rounded-lg font-semibold text-sm bg-blue-50 text-blue-900 border border-blue-200 flex items-center justify-center gap-2"
                  >
                    <ClipboardList className="w-4 h-4 text-blue-700" />
                    My Complaints
                  </button>
                )}
              </>
            ) : (
              <button
                id="mobile-student-login-btn"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onNavigateStudentLogin();
                }}
                className="w-full py-2.5 px-4 text-center rounded-lg font-semibold text-sm bg-blue-700 text-white flex items-center justify-center gap-2"
              >
                <GraduationCap className="w-4 h-4 text-amber-300" />
                Student Login
              </button>
            )}
            <button
              id="mobile-admin-login-btn"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenAdminLogin();
              }}
              className="w-full py-2.5 px-4 text-center rounded-lg font-semibold text-sm bg-[#0f294a] text-white flex items-center justify-center gap-2"
            >
              <ShieldCheck className="w-4 h-4 text-amber-400" />
              Admin Login
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
