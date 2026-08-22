import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { 
  Users, 
  Search, 
  MapPin, 
  Phone, 
  HeartHandshake, 
  Sparkles, 
  CheckCircle2, 
  Clock, 
  Send, 
  Award,
  AlertCircle
} from 'lucide-react';

export default function DonorMatchingPage({ setActivePage }) {
  const { user } = useAuth();
  const { triggerToast } = useNotifications();

  const [targetBloodGroup, setTargetBloodGroup] = useState('O-');
  const [city, setCity] = useState('');
  const [onlyAvailable, setOnlyAvailable] = useState(true);
  const [onlyEligible, setOnlyEligible] = useState(false);

  const [donors, setDonors] = useState([]);
  const [compatibleGroups, setCompatibleGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alertingId, setAlertingId] = useState(null);

  useEffect(() => {
    fetchMatches();
  }, [targetBloodGroup, city, onlyAvailable, onlyEligible]);

  const fetchMatches = async () => {
    try {
      setLoading(true);
      const res = await api.donors.match({
        bloodGroup: targetBloodGroup,
        city,
        onlyAvailable,
        onlyEligible
      });
      setDonors(res.donors || []);
      setCompatibleGroups(res.compatibleGroups || []);
    } catch (err) {
      console.error('Error fetching matched donors:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAlertDonor = async (donor) => {
    try {
      setAlertingId(donor.id);
      await api.donors.alertDonor(donor.id, {
        patientName: user?.name || 'Emergency Patient',
        bloodGroup: targetBloodGroup,
        hospitalName: user?.hospitalName || 'Emergency Trauma Center',
        contactPhone: user?.phone || '+1 (555) 911-0000'
      });

      triggerToast({
        title: `Donor Alert Sent!`,
        message: `Direct notification transmitted to ${donor.name} (${donor.bloodGroup})`
      });
    } catch (err) {
      alert('Failed to send alert: ' + (err.data?.message || err.message));
    } finally {
      setAlertingId(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold">
              <Users className="w-4 h-4" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Intelligent Donor Matcher
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500">
            Multi-variable donor discovery matching immuno-hematology compatibility, distance proximity, and donation cooldowns.
          </p>
        </div>

        <button
          onClick={() => setActivePage('emergency-request')}
          className="self-start md:self-auto px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow-sm transition-colors"
        >
          Submit Emergency Request
        </button>
      </div>

      {/* Matching Search Control Box */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Patient Blood Group *</label>
            <select
              value={targetBloodGroup}
              onChange={(e) => setTargetBloodGroup(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-rose-50 border border-rose-200 text-rose-900 font-black rounded-xl text-xs focus:ring-2 focus:ring-rose-500 focus:outline-none"
            >
              {['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'].map(bg => (
                <option key={bg} value={bg}>{bg}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Search City / Region</label>
            <input
              type="text"
              placeholder="e.g. Mira Road, Brooklyn, Queens"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:ring-2 focus:ring-rose-500 focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2 pt-6">
            <input
              type="checkbox"
              id="onlyAvail"
              checked={onlyAvailable}
              onChange={(e) => setOnlyAvailable(e.target.checked)}
              className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 cursor-pointer"
            />
            <label htmlFor="onlyAvail" className="text-xs font-bold text-slate-700 cursor-pointer">
              Only Active & Available Donors
            </label>
          </div>

          <div className="flex items-center gap-2 pt-6">
            <input
              type="checkbox"
              id="onlyElig"
              checked={onlyEligible}
              onChange={(e) => setOnlyEligible(e.target.checked)}
              className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer"
            />
            <label htmlFor="onlyElig" className="text-xs font-bold text-slate-700 cursor-pointer">
              Eligible (56-day Cooldown Passed)
            </label>
          </div>
        </div>

        {/* Compatibility Rule Insight */}
        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span className="font-semibold text-slate-700">
              Compatible blood types for a <strong className="text-rose-600">{targetBloodGroup}</strong> recipient:
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {compatibleGroups.map(g => (
              <span
                key={g}
                className={`px-2.5 py-0.5 rounded-lg text-xs font-bold ${
                  g === targetBloodGroup
                    ? 'bg-rose-600 text-white shadow-xs'
                    : 'bg-emerald-100 text-emerald-800'
                }`}
              >
                {g} {g === targetBloodGroup && '(Exact)'}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Matched Donors Grid */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-extrabold text-slate-900 text-lg">
            Matched Compatible Donors ({donors.length})
          </h3>
          <span className="text-xs text-slate-500">Sorted by Proximity + Match Score</span>
        </div>

        {loading ? (
          <div className="py-20 text-center text-slate-400">
            <Users className="w-8 h-8 mx-auto mb-2 text-emerald-500 animate-pulse" />
            <p className="text-sm font-semibold">Running matching matrix algorithms...</p>
          </div>
        ) : donors.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 space-y-4">
            <AlertCircle className="w-10 h-10 text-amber-500 mx-auto" />
            <h4 className="font-bold text-slate-800 text-base">No compatible donors found with these filters</h4>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Uncheck filters or expand location to view other registered donors in neighboring regions.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {donors.map(donor => {
              const isEligible = donor.eligibility?.eligible;
              const daysLeft = donor.eligibility?.daysRemaining || 0;

              return (
                <div
                  key={donor.id}
                  className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div>
                    {/* Top Row: Blood Group & Match Score */}
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white font-black text-lg flex items-center justify-center shadow-md shadow-emerald-100">
                          {donor.bloodGroup}
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-900 text-sm leading-tight">{donor.name}</h4>
                          <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full mt-0.5 ${
                            donor.isAvailable
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-slate-100 text-slate-500'
                          }`}>
                            {donor.isAvailable ? '● Ready to Donate' : '○ Resting'}
                          </span>
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="text-xs font-extrabold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-xl border border-emerald-100 block">
                          {donor.matchScore}% Match
                        </span>
                        {donor.distanceKm && (
                          <span className="text-[10px] text-slate-400 font-semibold block mt-0.5">
                            ~{donor.distanceKm} km away
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Donor Details */}
                    <div className="space-y-1.5 my-4 pt-3 border-t border-slate-100 text-xs">
                      <div className="flex items-center gap-1.5 text-slate-600">
                        <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                        <span>{donor.city}, {donor.state || 'Maharashtra'}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-slate-600">
                        <Award className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                        <span><strong>{donor.totalDonations || 0}</strong> Lifetime Donations Completed</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-slate-600">
                        <Clock className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                        <span>
                          {isEligible ? (
                            <strong className="text-emerald-600">Medically Eligible to Donate Now</strong>
                          ) : (
                            <span className="text-slate-400">Cooldown active ({daysLeft} days left)</span>
                          )}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* 1-Click Alert Action */}
                  <div className="pt-4 border-t border-slate-100">
                    <button
                      onClick={() => handleAlertDonor(donor)}
                      disabled={alertingId === donor.id}
                      className="w-full py-2.5 bg-slate-900 hover:bg-rose-600 text-white rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-2 shadow-xs"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{alertingId === donor.id ? 'Sending Emergency Alert...' : 'Transmit Emergency Alert'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
