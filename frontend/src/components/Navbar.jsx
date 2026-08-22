import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import NotificationCenter from './NotificationCenter';
import { 
  Droplet, 
  Search, 
  PlusCircle, 
  Users, 
  BarChart2, 
  LayoutDashboard, 
  LogOut, 
  Menu, 
  X, 
  ShieldAlert,
  ChevronDown
} from 'lucide-react';

export default function Navbar({ activePage, setActivePage }) {
  const { user, isAuthenticated, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const getDashboardPath = () => {
    if (!user) return 'login';
    switch (user.role) {
      case 'hospital': return 'hospital-dashboard';
      case 'donor': return 'donor-dashboard';
      case 'patient': return 'patient-dashboard';
      case 'admin': return 'admin-dashboard';
      default: return 'home';
    }
  };

  const navItems = [
    { id: 'home', label: 'Home', icon: null },
    { id: 'search-blood', label: 'Find Blood', icon: Search },
    { id: 'donor-matching', label: 'Donor Matcher', icon: Users },
    { id: 'analytics', label: 'Predictive Analytics', icon: BarChart2 },
  ];

  return (
    <nav className="bg-white border-b border-slate-200/80 sticky top-0 md:top-[37px] z-40 backdrop-blur-md bg-white/90">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* Brand Logo */}
          <div className="flex items-center gap-8">
            <button
              onClick={() => { setActivePage('home'); setMobileOpen(false); }}
              className="flex items-center gap-2.5 group text-left focus:outline-none"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-rose-600 to-rose-500 flex items-center justify-center text-white shadow-md shadow-rose-200 group-hover:scale-105 transition-transform">
                <Droplet className="w-6 h-6 fill-white" />
              </div>
              <div>
                <span className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-rose-700 to-rose-600 bg-clip-text text-transparent">
                  BloodBridge
                </span>
                <span className="hidden sm:block text-[10px] uppercase font-bold tracking-wider text-slate-400 -mt-1">
                  Intelligent Blood Network
                </span>
              </div>
            </button>

            {/* Desktop Navigation Links */}
            <div className="hidden lg:flex items-center space-x-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActivePage(item.id)}
                    className={`px-3.5 py-2 rounded-xl text-sm font-semibold transition-all flex items-center gap-2 ${
                      activePage === item.id
                        ? 'bg-rose-50 text-rose-700'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    {Icon && <Icon className="w-4 h-4 text-slate-400" />}
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Action Controls */}
          <div className="flex items-center gap-2.5">
            {/* Emergency CTA Button */}
            <button
              onClick={() => setActivePage('emergency-request')}
              className={`hidden sm:flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold shadow-sm transition-all ${
                activePage === 'emergency-request'
                  ? 'bg-rose-700 text-white ring-2 ring-rose-300'
                  : 'bg-rose-600 hover:bg-rose-700 text-white shadow-rose-200 hover:shadow-md'
              }`}
            >
              <ShieldAlert className="w-4 h-4 text-white animate-pulse" />
              <span>Raise Emergency Request</span>
            </button>

            {/* Notification Bell */}
            <NotificationCenter />

            {/* User Session / Auth Controls */}
            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center gap-2.5 p-1.5 pl-2 pr-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors focus:outline-none"
                >
                  <div className="w-7 h-7 rounded-lg bg-rose-100 text-rose-700 font-bold flex items-center justify-center text-xs">
                    {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                  </div>
                  <div className="hidden md:block text-left">
                    <p className="text-xs font-bold text-slate-800 leading-none truncate max-w-[120px]">
                      {user.name}
                    </p>
                    <span className="text-[10px] text-slate-400 capitalize font-medium">
                      {user.role}
                    </span>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>

                {userDropdownOpen && (
                  <div 
                    className="absolute right-0 mt-2 w-56 rounded-2xl bg-white shadow-xl border border-slate-200 py-1.5 z-50 animate-in fade-in zoom-in-95 duration-100"
                    onClick={() => setUserDropdownOpen(false)}
                  >
                    <div className="px-4 py-2.5 border-b border-slate-100 bg-slate-50/50">
                      <p className="text-xs font-bold text-slate-900">{user.name}</p>
                      <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
                      <span className="inline-block mt-1 px-2 py-0.5 rounded bg-rose-50 text-rose-700 text-[10px] font-bold uppercase">
                        Role: {user.role}
                      </span>
                    </div>

                    <button
                      onClick={() => setActivePage(getDashboardPath())}
                      className="w-full px-4 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                    >
                      <LayoutDashboard className="w-4 h-4 text-rose-500" />
                      Role Dashboard ({user.role})
                    </button>

                    <button
                      onClick={logout}
                      className="w-full px-4 py-2 text-left text-xs font-semibold text-rose-600 hover:bg-rose-50 flex items-center gap-2"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setActivePage('login')}
                  className="px-3.5 py-2 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-100 transition-colors"
                >
                  Sign In
                </button>
                <button
                  onClick={() => setActivePage('register')}
                  className="px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-900 text-white hover:bg-slate-800 transition-colors shadow-sm"
                >
                  Register
                </button>
              </div>
            )}

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 focus:outline-none"
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 pt-2 pb-6 space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => { setActivePage(item.id); setMobileOpen(false); }}
                className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold ${
                  activePage === item.id
                    ? 'bg-rose-50 text-rose-700'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {Icon && <Icon className="w-5 h-5 text-rose-500" />}
                {item.label}
              </button>
            );
          })}

          <button
            onClick={() => { setActivePage('emergency-request'); setMobileOpen(false); }}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold bg-rose-600 text-white shadow-md shadow-rose-200 mt-2"
          >
            <ShieldAlert className="w-5 h-5 text-white" />
            Raise Emergency Request
          </button>

          {isAuthenticated && (
            <button
              onClick={() => { setActivePage(getDashboardPath()); setMobileOpen(false); }}
              className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 mt-2"
            >
              <LayoutDashboard className="w-5 h-5 text-rose-600" />
              Go to {user.role.toUpperCase()} Dashboard
            </button>
          )}
        </div>
      )}
    </nav>
  );
}
