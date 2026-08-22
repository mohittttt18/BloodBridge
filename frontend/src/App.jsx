import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NotificationProvider, useNotifications } from './context/NotificationContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import QuickRoleSwitcher from './components/QuickRoleSwitcher';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import HomePage from './pages/HomePage';
import SearchBloodPage from './pages/SearchBloodPage';
import EmergencyRequestPage from './pages/EmergencyRequestPage';
import DonorMatchingPage from './pages/DonorMatchingPage';
import AnalyticsPage from './pages/AnalyticsPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DonorDashboard from './pages/dashboards/DonorDashboard';
import HospitalDashboard from './pages/dashboards/HospitalDashboard';
import PatientDashboard from './pages/dashboards/PatientDashboard';
import AdminDashboard from './pages/dashboards/AdminDashboard';

function AppContent() {
  const [activePage, setActivePage] = useState('home');
  const [emergencyPrefill, setEmergencyPrefill] = useState({});
  const { latestToast } = useNotifications();

  const renderPage = () => {
    switch (activePage) {
      case 'home':
        return <HomePage setActivePage={setActivePage} />;
      case 'search-blood':
        return (
          <SearchBloodPage
            setActivePage={setActivePage}
            onSelectForRequest={(prefill) => {
              setEmergencyPrefill(prefill);
              setActivePage('emergency-request');
            }}
          />
        );
      case 'emergency-request':
        return (
          <EmergencyRequestPage
            setActivePage={setActivePage}
            initialData={emergencyPrefill}
          />
        );
      case 'donor-matching':
        return <DonorMatchingPage setActivePage={setActivePage} />;
      case 'analytics':
        return <AnalyticsPage setActivePage={setActivePage} />;
      case 'login':
        return <LoginPage setActivePage={setActivePage} />;
      case 'register':
        return <RegisterPage setActivePage={setActivePage} />;
      case 'donor-dashboard':
        return (
          <ProtectedRoute allowedRoles={['donor']} setActivePage={setActivePage}>
            <DonorDashboard setActivePage={setActivePage} />
          </ProtectedRoute>
        );
      case 'hospital-dashboard':
        return (
          <ProtectedRoute allowedRoles={['hospital', 'admin']} setActivePage={setActivePage}>
            <HospitalDashboard setActivePage={setActivePage} />
          </ProtectedRoute>
        );
      case 'patient-dashboard':
        return (
          <ProtectedRoute allowedRoles={['patient', 'admin']} setActivePage={setActivePage}>
            <PatientDashboard setActivePage={setActivePage} />
          </ProtectedRoute>
        );
      case 'admin-dashboard':
        return (
          <ProtectedRoute allowedRoles={['admin']} setActivePage={setActivePage}>
            <AdminDashboard setActivePage={setActivePage} />
          </ProtectedRoute>
        );
      default:
        return <HomePage setActivePage={setActivePage} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 font-sans text-slate-800">
      {/* 1-Click Role Switcher Demo Toolbar */}
      <QuickRoleSwitcher />

      {/* Global Toast Notification */}
      {latestToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-2xl border border-slate-700 flex items-center gap-3 animate-in fade-in slide-in-from-bottom-3 duration-200">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping shrink-0" />
          <div className="text-xs">
            <p className="font-bold text-white">{latestToast.title}</p>
            <p className="text-slate-300">{latestToast.message}</p>
          </div>
        </div>
      )}

      {/* Main Navbar */}
      <Navbar activePage={activePage} setActivePage={setActivePage} />

      {/* Page Body */}
      <main className="flex-1">
        {renderPage()}
      </main>

      {/* Footer */}
      <Footer setActivePage={setActivePage} />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <AppContent />
      </NotificationProvider>
    </AuthProvider>
  );
}
