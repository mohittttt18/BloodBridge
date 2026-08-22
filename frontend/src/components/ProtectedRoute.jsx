import React from 'react';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ allowedRoles, children, fallbackPage = 'login', setActivePage }) {
  const { user, isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="py-20 text-center text-slate-400">
        <p className="text-sm font-semibold">Validating session credentials...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    if (setActivePage) setActivePage('login');
    return (
      <div className="max-w-md mx-auto my-12 p-6 bg-white rounded-3xl border border-slate-200 text-center space-y-3">
        <h3 className="font-bold text-slate-900">Authentication Required</h3>
        <p className="text-xs text-slate-500">Please sign in to access this portal.</p>
        <button
          onClick={() => setActivePage('login')}
          className="px-4 py-2 bg-rose-600 text-white font-bold text-xs rounded-xl shadow-xs"
        >
          Go to Sign In
        </button>
      </div>
    );
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <div className="max-w-md mx-auto my-12 p-6 bg-white rounded-3xl border border-slate-200 text-center space-y-3">
        <h3 className="font-bold text-rose-600">Access Restricted</h3>
        <p className="text-xs text-slate-500">
          This portal requires role: <strong>{allowedRoles.join(' or ')}</strong>. You are signed in as <strong>{user.role}</strong>.
        </p>
        <button
          onClick={() => setActivePage('home')}
          className="px-4 py-2 bg-slate-900 text-white font-bold text-xs rounded-xl shadow-xs"
        >
          Return to Home
        </button>
      </div>
    );
  }

  return children;
}
