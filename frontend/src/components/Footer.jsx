import React from 'react';
import { Droplet, Phone, ShieldCheck, Heart, ExternalLink, MapPin } from 'lucide-react';

export default function Footer({ setActivePage }) {
  return (
    <footer className="bg-slate-950 text-slate-400 border-t border-slate-900 pt-12 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          {/* Col 1: Brand & Mission */}
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-rose-600 flex items-center justify-center text-white">
                <Droplet className="w-5 h-5 fill-white" />
              </div>
              <span className="text-xl font-bold text-white tracking-tight">BloodBridge</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Real-time intelligent blood inventory tracking, AI-powered emergency triage, and donor matching network saving lives every second.
            </p>
            <div className="flex items-center gap-2 text-xs text-emerald-400 font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Operational 24/7 across network hospitals
            </div>
          </div>

          {/* Col 2: Quick Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">Platform Hub</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button onClick={() => setActivePage('search-blood')} className="hover:text-rose-400 transition-colors">
                  Search Live Blood Stock
                </button>
              </li>
              <li>
                <button onClick={() => setActivePage('emergency-request')} className="hover:text-rose-400 transition-colors">
                  Submit Emergency Request
                </button>
              </li>
              <li>
                <button onClick={() => setActivePage('donor-matching')} className="hover:text-rose-400 transition-colors">
                  Intelligent Donor Matcher
                </button>
              </li>
              <li>
                <button onClick={() => setActivePage('analytics')} className="hover:text-rose-400 transition-colors">
                  Predictive Analytics & Trends
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Medical Network */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">Emergency Hotlines</h4>
            <div className="space-y-2 text-xs">
              <div className="flex items-center gap-2 text-slate-300 font-medium">
                <Phone className="w-4 h-4 text-rose-500" />
                <span>108 / 104 National Health Helpline</span>
              </div>
              <div className="flex items-center gap-2 text-slate-300 font-medium">
                <ShieldCheck className="w-4 h-4 text-rose-500" />
                <span>Mira Bhayandar Emergency Dispatch: 112</span>
              </div>
              <div className="flex items-center gap-2 text-slate-300 font-medium">
                <MapPin className="w-4 h-4 text-rose-500" />
                <span>Centers in Mira Road, Bhayandar East & West</span>
              </div>
            </div>
          </div>

          {/* Col 4: Fact of the Day */}
          <div className="bg-slate-900/80 rounded-2xl p-4 border border-slate-800 space-y-2">
            <div className="flex items-center gap-2 text-rose-400 font-bold text-xs">
              <Heart className="w-4 h-4 fill-rose-500 text-rose-500" />
              Did You Know?
            </div>
            <p className="text-[11px] text-slate-300 leading-relaxed">
              A single blood donation of 450ml can be separated into Red Cells, Platelets, and Plasma, potentially saving up to <strong>3 critical patient lives</strong>.
            </p>
          </div>
        </div>

        <div className="pt-8 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© 2026 BloodBridge – Intelligent Blood Donation & Management System. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <span className="hover:text-slate-400 cursor-pointer">HIPAA Compliant</span>
            <span className="hover:text-slate-400 cursor-pointer">Privacy Policy</span>
            <span className="hover:text-slate-400 cursor-pointer">Terms of Service</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
