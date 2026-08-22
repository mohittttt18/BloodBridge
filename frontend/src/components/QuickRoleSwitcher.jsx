import React, { useState } from 'react';
import { useAuth, DEMO_ACCOUNTS } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { Shield, Building2, HeartHandshake, User, ArrowRightLeft, Check, Sparkles } from 'lucide-react';

export default function QuickRoleSwitcher() {
  const { user, demoLogin, logout } = useAuth();
  const { triggerToast } = useNotifications();
  const [loadingRole, setLoadingRole] = useState(null);

  const handleSwitch = async (roleKey) => {
    try {
      setLoadingRole(roleKey);
      const loggedUser = await demoLogin(roleKey);
      triggerToast({
        title: `Switched to ${loggedUser.role.toUpperCase()}`,
        message: `Logged in as ${loggedUser.name}`
      });
    } catch (err) {
      console.error('Failed demo switch:', err);
    } finally {
      setLoadingRole(null);
    }
  };

  return (
    <div className="bg-slate-900 text-white px-4 py-2.5 border-b border-slate-800 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
          </span>
          <span className="font-bold tracking-wide uppercase text-slate-300 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-rose-400" />
            1-Click Demo Switcher:
          </span>
          <span className="hidden md:inline text-slate-400">
            {user ? (
              <span>Active as <strong className="text-white">{user.name}</strong> ({user.role})</span>
            ) : (
              'Select any demo role to test platform live'
            )}
          </span>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto py-0.5">
          {/* Admin Switch */}
          <button
            onClick={() => handleSwitch('admin')}
            disabled={loadingRole !== null}
            className={`px-2.5 py-1 rounded-lg font-medium flex items-center gap-1.5 transition-all ${
              user?.role === 'admin'
                ? 'bg-purple-600 text-white shadow-sm ring-1 ring-purple-400'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white'
            }`}
          >
            <Shield className="w-3.5 h-3.5 text-purple-300" />
            <span>Admin</span>
            {user?.role === 'admin' && <Check className="w-3 h-3 ml-0.5" />}
          </button>

          {/* Hospital Switch */}
          <button
            onClick={() => handleSwitch('hospital')}
            disabled={loadingRole !== null}
            className={`px-2.5 py-1 rounded-lg font-medium flex items-center gap-1.5 transition-all ${
              user?.role === 'hospital'
                ? 'bg-blue-600 text-white shadow-sm ring-1 ring-blue-400'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white'
            }`}
          >
            <Building2 className="w-3.5 h-3.5 text-blue-300" />
            <span>Hospital</span>
            {user?.role === 'hospital' && <Check className="w-3 h-3 ml-0.5" />}
          </button>

          {/* Donor Switch */}
          <button
            onClick={() => handleSwitch('donor')}
            disabled={loadingRole !== null}
            className={`px-2.5 py-1 rounded-lg font-medium flex items-center gap-1.5 transition-all ${
              user?.role === 'donor'
                ? 'bg-emerald-600 text-white shadow-sm ring-1 ring-emerald-400'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white'
            }`}
          >
            <HeartHandshake className="w-3.5 h-3.5 text-emerald-300" />
            <span>Donor (O-)</span>
            {user?.role === 'donor' && <Check className="w-3 h-3 ml-0.5" />}
          </button>

          {/* Patient Switch */}
          <button
            onClick={() => handleSwitch('patient')}
            disabled={loadingRole !== null}
            className={`px-2.5 py-1 rounded-lg font-medium flex items-center gap-1.5 transition-all ${
              user?.role === 'patient'
                ? 'bg-rose-600 text-white shadow-sm ring-1 ring-rose-400'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white'
            }`}
          >
            <User className="w-3.5 h-3.5 text-rose-300" />
            <span>Patient</span>
            {user?.role === 'patient' && <Check className="w-3 h-3 ml-0.5" />}
          </button>

          {user && (
            <button
              onClick={logout}
              className="px-2 py-1 ml-2 text-slate-400 hover:text-slate-200 underline text-[11px]"
            >
              Sign out
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
