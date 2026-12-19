import React, { useState, FormEvent } from 'react';
import { 
  GraduationCap, 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  ArrowRight, 
  ArrowLeft, 
  AlertCircle, 
  CheckCircle2, 
  ShieldCheck,
  Sparkles,
  User,
  Building2,
  Hash
} from 'lucide-react';
import { StudentUser } from '../types';
import { loginStudentAccount, registerStudentAccount } from '../services/firebaseService';

interface StudentLoginPageProps {
  onSuccessLogin: (user: StudentUser) => void;
  onNavigateHome: () => void;
  onSwitchToAdmin: () => void;
}

export const StudentLoginPage: React.FC<StudentLoginPageProps> = ({
  onSuccessLogin,
  onNavigateHome,
  onSwitchToAdmin,
}) => {
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [enrollmentNo, setEnrollmentNo] = useState('');
  const [department, setDepartment] = useState('Computer Science & Engineering');
  const [hostelBlock, setHostelBlock] = useState('Hostel Block-B');
  const [roomNo, setRoomNo] = useState('Room 312');

  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const validateEmail = (input: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.trim());
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setInfoMessage(null);

    if (!email.trim() && !password.trim()) {
      setErrorMessage('Please enter both your university email and password.');
      return;
    }

    if (!email.trim()) {
      setErrorMessage('Email address cannot be empty.');
      return;
    }

    if (!validateEmail(email)) {
      setErrorMessage('Please enter a valid email address (e.g., student@indrashiluniversity.edu.in).');
      return;
    }

    if (!password.trim()) {
      setErrorMessage('Password cannot be empty.');
      return;
    }

    if (password.length < 6) {
      setErrorMessage('Password must be at least 6 characters.');
      return;
    }

    if (authMode === 'register' && (!fullName.trim() || !enrollmentNo.trim())) {
      setErrorMessage('Please enter your full name and enrollment number to create an account.');
      return;
    }

    setIsLoading(true);

    try {
      if (authMode === 'register') {
        const registeredUser = await registerStudentAccount(email, password, {
          name: fullName,
          enrollmentNo,
          department,
          semester: 'Semester 4',
          hostelBlock,
          roomNo,
          phone: '+91 98765 43210',
        });
        onSuccessLogin(registeredUser);
      } else {
        const loggedUser = await loginStudentAccount(email, password);
        onSuccessLogin(loggedUser);
      }
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Authentication failed. Please check your email and password.';
      setErrorMessage(msg.replace('Firebase: ', ''));
    } finally {
      setIsLoading(false);
    }
  };

  const fillDemoStudent = () => {
    setAuthMode('login');
    setEmail('aarav.patel@indrashiluniversity.edu.in');
    setPassword('student@123');
    setErrorMessage(null);
    setInfoMessage(null);
  };

  return (
    <div className="min-h-[calc(100vh-80px)] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-slate-50 via-blue-50/20 to-slate-100">
      <div className="max-w-md w-full mx-auto">
        {/* Back to Home Navigation Button */}
        <button
          id="back-to-home-btn"
          onClick={onNavigateHome}
          className="mb-6 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-blue-800 transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
          <span>Back to Homepage</span>
        </button>

        {/* Card Container */}
        <div className="bg-white rounded-2xl shadow-xl border border-slate-200/90 overflow-hidden">
          {/* Header Banner */}
          <div className="bg-gradient-to-r from-[#0b1f3a] via-[#0f294a] to-[#1e3a8a] p-6 sm:p-7 text-white text-center relative">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br from-blue-500/20 to-white/10 flex items-center justify-center text-amber-400 border border-white/20 mb-3 shadow-inner">
              <GraduationCap className="w-8 h-8" />
            </div>
            <div className="inline-block px-2.5 py-0.5 rounded text-[10px] uppercase font-bold tracking-widest bg-amber-400/20 text-amber-300 border border-amber-400/30 mb-1.5">
              Indrashil University
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
              {authMode === 'login' ? 'Student Portal Login' : 'Create Student Account'}
            </h2>
            <p className="text-xs text-slate-300 mt-1 max-w-xs mx-auto">
              {authMode === 'login'
                ? 'Sign in to lodge hostel or facility complaints and monitor resolution progress live.'
                : 'Register your university profile to submit and track campus care tickets.'}
            </p>
          </div>

          {/* Mode Toggle Tabs */}
          <div className="flex border-b border-slate-200 bg-slate-50 p-1">
            <button
              id="student-tab-signin"
              type="button"
              onClick={() => {
                setAuthMode('login');
                setErrorMessage(null);
              }}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
                authMode === 'login'
                  ? 'bg-white text-blue-900 shadow-2xs border border-slate-200/70 font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Sign In
            </button>
            <button
              id="student-tab-register"
              type="button"
              onClick={() => {
                setAuthMode('register');
                setErrorMessage(null);
              }}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
                authMode === 'register'
                  ? 'bg-white text-blue-900 shadow-2xs border border-slate-200/70 font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Register New Student
            </button>
          </div>

          {/* Body Form */}
          <div className="p-6 sm:p-8">
            {/* Quick Demo Fill Helper */}
            {authMode === 'login' && (
              <div className="mb-6 p-3 rounded-xl bg-blue-50/80 border border-blue-100 flex items-center justify-between text-xs text-blue-900">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
                  <span className="text-[11px] text-slate-700">Quick Test:</span>
                </div>
                <button
                  id="fill-demo-credentials-btn"
                  type="button"
                  onClick={fillDemoStudent}
                  className="px-2.5 py-1 rounded bg-blue-600 hover:bg-blue-700 text-white font-medium text-[11px] transition-colors shadow-2xs"
                >
                  Auto-fill Demo Student
                </button>
              </div>
            )}

            {/* Info Message Alert */}
            {infoMessage && (
              <div className="mb-5 p-3.5 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 text-xs">
                {infoMessage}
              </div>
            )}

            {/* Error Message Alert */}
            {errorMessage && (
              <div
                id="student-login-error-alert"
                className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-start gap-2.5 animate-in fade-in duration-150"
              >
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-red-900">Authentication Error</div>
                  <div className="mt-0.5 text-red-700 leading-normal">{errorMessage}</div>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {authMode === 'register' && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                      Full Name <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                        <User className="w-4 h-4" />
                      </div>
                      <input
                        id="student-register-name"
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="e.g. Aarav Patel"
                        className="w-full pl-9 pr-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                        Enrollment No. <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                          <Hash className="w-4 h-4" />
                        </div>
                        <input
                          id="student-register-enrollment"
                          type="text"
                          value={enrollmentNo}
                          onChange={(e) => setEnrollmentNo(e.target.value)}
                          placeholder="IU2023CSE042"
                          className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                        Department
                      </label>
                      <input
                        id="student-register-dept"
                        type="text"
                        value={department}
                        onChange={(e) => setDepartment(e.target.value)}
                        className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                        Hostel Block
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                          <Building2 className="w-4 h-4" />
                        </div>
                        <input
                          type="text"
                          value={hostelBlock}
                          onChange={(e) => setHostelBlock(e.target.value)}
                          className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                        Room No.
                      </label>
                      <input
                        type="text"
                        value={roomNo}
                        onChange={(e) => setRoomNo(e.target.value)}
                        className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600"
                      />
                    </div>
                  </div>
                </>
              )}

              {/* Email Field */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  University Email Address <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    id="student-email-input"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errorMessage) setErrorMessage(null);
                    }}
                    placeholder="e.g. student@indrashiluniversity.edu.in"
                    className={`w-full pl-9 pr-3.5 py-2.5 text-sm bg-slate-50 border rounded-xl focus:outline-none focus:ring-2 transition-all ${
                      errorMessage && (!email || !validateEmail(email))
                        ? 'border-red-400 focus:ring-red-300/40 bg-red-50/20'
                        : 'border-slate-200 focus:ring-blue-600/30 focus:border-blue-600'
                    }`}
                  />
                </div>
              </div>

              {/* Password Field */}
              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                    Password <span className="text-red-500">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setInfoMessage(
                        'If you forgot your password, contact the Indrashil University IT Help Desk at support@indrashiluniversity.edu.in.'
                      );
                    }}
                    className="text-[11px] text-blue-700 hover:text-blue-900 font-medium"
                  >
                    Forgot Password?
                  </button>
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    id="student-password-input"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (errorMessage) setErrorMessage(null);
                    }}
                    placeholder="Minimum 6 characters"
                    className={`w-full pl-9 pr-10 py-2.5 text-sm bg-slate-50 border rounded-xl focus:outline-none focus:ring-2 transition-all ${
                      errorMessage && !password
                        ? 'border-red-400 focus:ring-red-300/40 bg-red-50/20'
                        : 'border-slate-200 focus:ring-blue-600/30 focus:border-blue-600'
                    }`}
                  />
                  {/* Show / Hide Password Button */}
                  <button
                    id="toggle-show-password-btn"
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 transition-colors"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-2">
                <button
                  id="student-login-submit-btn"
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 px-4 rounded-xl bg-blue-700 hover:bg-blue-800 disabled:bg-blue-400 text-white font-semibold text-sm shadow-md hover:shadow-lg transition-all duration-150 flex items-center justify-center gap-2"
                >
                  {isLoading ? (
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>{authMode === 'register' ? 'Creating Account...' : 'Authenticating Student...'}</span>
                    </div>
                  ) : (
                    <>
                      <span>
                        {authMode === 'register' ? 'Create Account & Continue' : 'Login to Student Dashboard'}
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </form>

            {/* Switch to Admin Login */}
            <div className="mt-6 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
              <span className="text-slate-500">Are you a university officer or warden?</span>
              <button
                id="switch-to-admin-login-btn"
                type="button"
                onClick={onSwitchToAdmin}
                className="font-semibold text-slate-800 hover:text-blue-800 flex items-center gap-1.5 transition-colors"
              >
                <ShieldCheck className="w-4 h-4 text-amber-500" />
                <span>Switch to Admin Login</span>
              </button>
            </div>
          </div>
        </div>

        {/* Security & Verification note */}
        <div className="mt-6 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Protected by Indrashil University Unified Student Auth</span>
        </div>
      </div>
    </div>
  );
};

