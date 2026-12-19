import React from 'react';
import { MapPin, Phone, Mail, Clock, Shield } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#0b1f3a] text-slate-300 border-t border-slate-800 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Col 1: University Identity */}
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2 text-white">
              <span className="text-amber-400 font-bold text-lg tracking-wide">
                INDRASHIL UNIVERSITY
              </span>
            </div>
            <p className="text-sm font-semibold text-white">
              Smart Campus Care IU — Student Grievance &amp; Maintenance Redressal
            </p>
            <p className="text-xs text-slate-400 max-w-md leading-relaxed">
              Established by an Act under Gujarat Private Universities Act, 2009. 
              Smart Campus Care IU is the unified university platform to ensure swift resolution 
              of academic, hostel, lab, and campus infrastructure concerns.
            </p>
            <div className="flex items-center gap-2 pt-2 text-xs text-slate-400">
              <Shield className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Confidential &amp; Verified Institutional Redressal System</span>
            </div>
          </div>

          {/* Col 2: Campus Contact */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-white tracking-wider uppercase border-b border-slate-700 pb-1">
              Campus Location
            </h4>
            <div className="space-y-2 text-xs text-slate-300">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>
                  Indrashil University Campus,
                  Rajpur, Taluka - Kadi, Dist. Mehsana - 382715, Gujarat, India
                </span>
              </div>
              <div className="flex items-center gap-2 pt-1">
                <Clock className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Office Hours: Mon - Fri (9:00 AM - 5:00 PM)</span>
              </div>
            </div>
          </div>

          {/* Col 3: Assistance & Helplines */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-white tracking-wider uppercase border-b border-slate-700 pb-1">
              Care Support
            </h4>
            <ul className="space-y-2 text-xs text-slate-300">
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-amber-400 shrink-0" />
                <span>General Helpline: +91 63591 08888</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-amber-400 shrink-0" />
                <span>support@indrashiluniversity.edu.in</span>
              </li>
              <li className="text-slate-400 pt-1">
                Hostel Warden Desk &amp; Anti-Ragging Cell available 24x7 via campus control room.
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom copyright */}
        <div className="mt-10 pt-6 border-t border-slate-800 text-xs text-slate-400 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p>© {new Date().getFullYear()} Indrashil University. All Rights Reserved. Smart Campus Care IU.</p>
          <div className="flex items-center gap-6">
            <span className="hover:text-slate-200 transition-colors">Privacy Policy</span>
            <span className="hover:text-slate-200 transition-colors">Terms of Campus Care</span>
            <span className="hover:text-slate-200 transition-colors">Student Guidelines</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
