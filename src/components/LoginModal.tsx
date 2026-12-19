import React, { useState, useEffect } from 'react';
import { X, GraduationCap, ShieldCheck, Lock, User, Mail, ArrowRight, Sparkles, AlertCircle } from 'lucide-react';
import { AdminUser, LoginRole, StudentUser } from '../types';
import { loginAdminAccount, loginStudentAccount } from '../services/firebaseService';

interface LoginModalProps {
  role: LoginRole;
  onClose: () => void;
  onSwitchRole: (newRole: 'student' | 'admin') => void;
  onAdminSuccess?: (admin: AdminUser) => void;
  onStudentSuccess?: (student: StudentUser) => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({
  role,
  onClose,
  onSwitchRole,
  onAdminSuccess,
  onStudentSuccess,
}) => {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  useEffect(() => {
    setIdentifier('');
    setPassword('');
    setErrorMessage(null);
    setInfoMessage(null);
  }, [role]);

  if (!role) return null;

  const isStudent = role === 'student';

  const fillDemoAdmin = () => {
    setIdentifier('admin@indrashiluniversity.edu.in');
    setPassword('admin@123');
    setErrorMessage(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim() || !password.trim()) {
      setErrorMessage('Please enter both credentials.');
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);

    try {
      if (isStudent) {
        const emailVal = identifier.includes('@')
          ? identifier.trim()
          : `${identifier.trim().toLowerCase()}@indrashiluniversity.edu.in`;
        const student = await loginStudentAccount(emailVal, password);
        if (onStudentSuccess) {
          onStudentSuccess(student);
        }
        onClose();
      } else {
        const admin = await loginAdminAccount(identifier, password);
        if (onAdminSuccess) {
          onAdminSuccess(admin);
        }
        onClose();
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Login failed. Please check credentials.';
      setErrorMessage(msg.replace('Firebase: ', ''));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      id="login-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs transition-opacity duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        id="login-modal-card"
        className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden"
      >
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-[#0b1f3a] to-[#163761] p-6 text-white relative">
          <button
            id="login-modal-close-btn"
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3 mb-2">
            <div className="p-2.5 rounded-xl bg-white/10 text-amber-400 border border-white/10">
              {isStudent ? <GraduationCap className="w-6 h-6" /> : <ShieldCheck className="w-6 h-6" />}
            </div>
            <div>
              <span className="text-xs uppercase font-bold tracking-wider text-amber-400">
                Indrashil University
              </span>
              <h3 className="text-xl font-bold tracking-tight">
                {isStudent ? 'Student Portal Login' : 'Administrative Login'}
              </h3>
            </div>
          </div>
          <p className="text-xs text-slate-300 mt-1">
            {isStudent
              ? 'Access your grievance tickets, track resolution status, and submit facility requests.'
              : 'Authorized department heads, hostel wardens, and campus maintenance personnel.'}
          </p>
        </div>

        {/* Role Toggle Bar */}
        <div className="flex border-b border-slate-200 bg-slate-50 p-1">
          <button
            id="tab-student-toggle"
            type="button"
            onClick={() => onSwitchRole('student')}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg flex items-center justify-center gap-2 transition-all ${
              isStudent
                ? 'bg-white text-[#0f294a] shadow-xs border border-slate-200/60 font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <GraduationCap className="w-4 h-4" />
            Student Login
          </button>
          <button
            id="tab-admin-toggle"
            type="button"
            onClick={() => onSwitchRole('admin')}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg flex items-center justify-center gap-2 transition-all ${
              !isStudent
                ? 'bg-white text-[#0f294a] shadow-xs border border-slate-200/60 font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            Admin / Staff Login
          </button>
        </div>

        {/* Modal Form */}
        <div className="p-6">
          {!isStudent && (
            <div className="mb-4 p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 text-slate-700">
                <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
                <span className="text-[11px]">Quick Demo Access:</span>
              </div>
              <button
                id="fill-demo-admin-btn"
                type="button"
                onClick={fillDemoAdmin}
                className="px-2.5 py-1 rounded bg-[#0f294a] hover:bg-[#163761] text-white font-medium text-[11px] transition-colors"
              >
                Auto-fill Demo Admin
              </button>
            </div>
          )}

          {infoMessage && (
            <div className="mb-4 p-3 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 text-xs">
              {infoMessage}
            </div>
          )}

          {errorMessage && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                {isStudent ? 'Enrollment No. / University Email' : 'Official University Email'}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  {isStudent ? <User className="w-4 h-4" /> : <Mail className="w-4 h-4" />}
                </div>
                <input
                  id="login-identifier-input"
                  type={isStudent ? 'text' : 'email'}
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder={isStudent ? 'e.g. IU2023CSE042' : 'admin@indrashiluniversity.edu.in'}
                  className="w-full pl-9 pr-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600 transition-colors"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setInfoMessage(
                      'Please contact the Indrashil University IT Help Desk at support@indrashiluniversity.edu.in for password resets.'
                    );
                  }}
                  className="text-xs text-blue-700 hover:text-blue-900 font-medium"
                >
                  Forgot Password?
                </button>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  id="login-password-input"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your portal password"
                  className="w-full pl-9 pr-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600 transition-colors"
                />
              </div>
            </div>

            <div className="pt-2">
              <button
                id="modal-submit-login-btn"
                type="submit"
                disabled={isLoading}
                className={`w-full py-2.5 px-4 rounded-lg text-white font-semibold text-sm flex items-center justify-center gap-2 transition-all shadow-sm ${
                  isStudent
                    ? 'bg-blue-700 hover:bg-blue-800 disabled:bg-blue-400'
                    : 'bg-[#0f294a] hover:bg-[#163761] disabled:bg-slate-400'
                }`}
              >
                <span>
                  {isLoading
                    ? 'Signing In...'
                    : `Sign In to ${isStudent ? 'Student Desk' : 'Admin Console'}`}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="text-center pt-2">
              <p className="text-xs text-slate-500">
                {isStudent ? (
                  <>
                    New student?{' '}
                    <span className="text-slate-700 font-medium">Use Student Login page to register</span>
                  </>
                ) : (
                  <>
                    Administrative access is monitored &amp; restricted to authorized university officers.
                  </>
                )}
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

