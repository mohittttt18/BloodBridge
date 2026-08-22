import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import BloodCompatibilityCard from '../components/BloodCompatibilityCard';
import StatCard from '../components/StatCard';
import LiveRequestBadge from '../components/LiveRequestBadge';
import { 
  Droplet, 
  Search, 
  ShieldAlert, 
  Sparkles, 
  HeartHandshake, 
  Clock, 
  Building2, 
  ArrowRight, 
  Activity,
  CheckCircle2,
  Users,
  Award
} from 'lucide-react';

export default function HomePage({ setActivePage }) {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalDonors: 148,
    totalStockUnits: 342,
    activeRequestsCount: 5,
    estimatedLivesSaved: 1026
  });
  const [quickBloodGroup, setQuickBloodGroup] = useState('O-');
  const [quickCity, setQuickCity] = useState('');
  const [recentRequests, setRecentRequests] = useState([]);

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        const res = await api.analytics.getOverview();
        if (res.metrics) {
          setStats(res.metrics);
        }
      } catch (err) {
        console.warn('Could not load dynamic analytics:', err);
      }

      try {
        const reqRes = await api.requests.getAll({ sortBy: 'aiPriority' });
        if (reqRes.requests) {
          setRecentRequests(reqRes.requests.slice(0, 3));
        }
      } catch (err) {
        console.warn('Could not load recent requests:', err);
      }
    };

    loadHomeData();
  }, []);

  const handleQuickSearch = (e) => {
    e.preventDefault();
    setActivePage('search-blood');
  };

  return (
    <div className="space-y-16 pb-16">
      {/* Live Emergency Ticker */}
      <div className="bg-rose-50 border-y border-rose-200/80 px-4 py-2 text-xs">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 font-bold text-rose-700 uppercase tracking-wider shrink-0">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-600"></span>
            </span>
            <span>Live Triage Feed:</span>
          </div>
          <div className="overflow-hidden whitespace-nowrap text-slate-700 font-medium">
            <div className="inline-block animate-pulse">
              🚨 Active Critical Transfusion: <strong className="text-rose-600">O- Negative</strong> needed at Wockhardt Hospital (Mira Road) • 🩸 New donor registered in Beverly Park • ⚡ AI Priority Engine sorting queue requests across Mira Bhayandar in real-time
            </div>
          </div>
          <button
            onClick={() => setActivePage('search-blood')}
            className="text-xs text-rose-600 font-bold hover:underline shrink-0 hidden sm:inline"
          >
            View Live Grid →
          </button>
        </div>
      </div>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-rose-100/70 border border-rose-200 text-rose-800 text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5 text-rose-600" />
              <span>Next-Gen Medical Emergency Network</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight leading-[1.1]">
              Every Drop Matters. <br />
              <span className="bg-gradient-to-r from-rose-600 via-rose-500 to-amber-500 bg-clip-text text-transparent">
                Every Second Counts.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
              BloodBridge connects blood donors, hospitals, blood banks, and critical patients in real-time across Mira Bhayandar. Powered by explainable AI triage prioritization, automated compatibility matching, and live hospital stock sync.
            </p>

            {/* Quick Blood Search Box */}
            <div className="bg-white p-4 sm:p-5 rounded-2xl shadow-xl border border-slate-200/90 max-w-xl">
              <form onSubmit={handleQuickSearch} className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1">
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                    Blood Group
                  </label>
                  <select
                    value={quickBloodGroup}
                    onChange={(e) => setQuickBloodGroup(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-bold text-slate-800 focus:ring-2 focus:ring-rose-500 focus:outline-none"
                  >
                    {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(bg => (
                      <option key={bg} value={bg}>{bg}</option>
                    ))}
                  </select>
                </div>

                <div className="flex-1">
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                    Location / Zone
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Mira Road, Bhayandar West"
                    value={quickCity}
                    onChange={(e) => setQuickCity(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 focus:ring-2 focus:ring-rose-500 focus:outline-none"
                  />
                </div>

                <div className="sm:self-end">
                  <button
                    type="submit"
                    className="w-full sm:w-auto px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-sm shadow-md shadow-rose-200 flex items-center justify-center gap-2 transition-all hover:scale-105"
                  >
                    <Search className="w-4 h-4" />
                    <span>Search Stock</span>
                  </button>
                </div>
              </form>
            </div>

            {/* Quick Action Badges */}
            <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-600">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                Zero Delay Triage
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                Universal Compatibility Matrix
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                Verified Hospital Network
              </span>
            </div>
          </div>

          {/* Right Hero Visual Card */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-3xl p-6 shadow-2xl border border-slate-700 relative overflow-hidden">
              <div className="absolute -top-12 -right-12 w-40 h-40 bg-rose-500/20 rounded-full blur-3xl" />
              
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-700/80">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-rose-500/20 border border-rose-500/30 flex items-center justify-center text-rose-400">
                    <Activity className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm">AI Urgent Triage Stream</h3>
                    <p className="text-[11px] text-slate-400">Live priority score queue</p>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-rose-500/20 text-rose-300 text-[10px] font-bold border border-rose-500/30">
                  AI Real-Time
                </span>
              </div>

              {/* Sample prioritized cards */}
              <div className="space-y-3">
                {recentRequests.map((req, idx) => (
                  <div
                    key={req.id || idx}
                    className="p-3.5 rounded-2xl bg-slate-800/80 border border-slate-700 hover:border-slate-600 transition-colors flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-rose-600/30 border border-rose-500/40 flex items-center justify-center text-rose-300 font-extrabold text-sm">
                        {req.bloodGroup}
                      </div>
                      <div>
                        <p className="text-xs font-bold text-white truncate max-w-[130px]">{req.patientName}</p>
                        <p className="text-[11px] text-slate-400 truncate max-w-[130px]">{req.hospitalName}</p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <LiveRequestBadge
                        score={req.aiPriorityScore}
                        tier={req.aiPriorityTier}
                        factors={req.aiPriorityFactors}
                        rationale={req.aiPriorityRationale}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 pt-4 border-t border-slate-700/80 flex items-center justify-between text-xs text-slate-400">
                <span>Avg match time: <strong>4.2 mins</strong></span>
                <button
                  onClick={() => setActivePage('emergency-request')}
                  className="text-rose-400 hover:text-rose-300 font-bold flex items-center gap-1"
                >
                  Raise Emergency Case →
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Platform Key Stats */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <StatCard
            title="Estimated Lives Saved"
            value={stats.estimatedLivesSaved.toLocaleString()}
            subtitle="Based on multi-component transfusions"
            icon={Award}
            color="rose"
            trend="14% this month"
          />
          <StatCard
            title="Active Registered Donors"
            value={stats.totalDonors.toLocaleString()}
            subtitle="Ready for emergency dispatch"
            icon={Users}
            color="emerald"
            trend="28 new heroes"
          />
          <StatCard
            title="Real-Time Blood Units"
            value={stats.totalStockUnits.toLocaleString()}
            subtitle="Across hospital network"
            icon={Droplet}
            color="blue"
          />
          <StatCard
            title="Active Emergency Requests"
            value={stats.activeRequestsCount}
            subtitle="Sorted by AI Triage Queue"
            icon={ShieldAlert}
            color="amber"
          />
        </div>
      </section>

      {/* Core Innovation Pillars */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Designed to Eliminate Critical Transfusion Delays
          </h2>
          <p className="text-slate-600 text-sm sm:text-base mt-2">
            Traditional blood banks face fragmented inventory, slow manual donor phone calls, and triage bottlenecks. BloodBridge solves this with four intelligent engines.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Pillar 1 */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mb-4">
              <Droplet className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">Real-Time Inventory Mesh</h3>
            <p className="text-xs text-slate-600 leading-relaxed mb-4">
              Hospitals update and monitor stock in real-time. Patients and doctors can search city-wide for rare types (O-, AB-) instantly.
            </p>
            <button
              onClick={() => setActivePage('search-blood')}
              className="text-xs font-bold text-rose-600 hover:text-rose-700 flex items-center gap-1"
            >
              Explore Inventory Grid →
            </button>
          </div>

          {/* Pillar 2 */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4">
              <Sparkles className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">Explainable AI Triage Queue</h3>
            <p className="text-xs text-slate-600 leading-relaxed mb-4">
              Scores requests from 0–100 using clinical severity, hours remaining, blood scarcity, and diagnosis keywords, ensuring life-threatening emergencies jump to the top.
            </p>
            <button
              onClick={() => setActivePage('emergency-request')}
              className="text-xs font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
            >
              Test AI Simulator →
            </button>
          </div>

          {/* Pillar 3 */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4">
              <HeartHandshake className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">Smart Donor Matcher</h3>
            <p className="text-xs text-slate-600 leading-relaxed mb-4">
              Computes complete ABO/Rh compatibility and proximity rankings, notifying the nearest eligible available donors with 1-click alerts.
            </p>
            <button
              onClick={() => setActivePage('donor-matching')}
              className="text-xs font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
            >
              Find Compatible Donors →
            </button>
          </div>
        </div>
      </section>

      {/* Embedded Compatibility Matrix */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <BloodCompatibilityCard />
      </section>

      {/* Call to Action Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-rose-600 to-rose-800 rounded-3xl p-8 sm:p-12 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Are You Ready to Save a Life Today?
            </h3>
            <p className="text-rose-100 text-sm max-w-xl">
              Register as a donor in under 60 seconds. You’ll receive instant notifications whenever an emergency near you matches your blood group.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => setActivePage('register')}
              className="px-6 py-3 bg-white text-rose-700 font-bold rounded-xl text-sm shadow-md hover:bg-rose-50 transition-all hover:scale-105"
            >
              Become a Verified Donor
            </button>
            <button
              onClick={() => setActivePage('emergency-request')}
              className="px-6 py-3 bg-rose-900/60 hover:bg-rose-900 text-white font-bold rounded-xl text-sm border border-rose-400/40 transition-colors"
            >
              Raise Emergency Case
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
