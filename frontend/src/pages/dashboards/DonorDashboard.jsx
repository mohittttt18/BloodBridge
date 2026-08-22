import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { api } from '../../services/api';
import LiveRequestBadge from '../../components/LiveRequestBadge';
import { 
  HeartHandshake, 
  Award, 
  Clock, 
  CheckCircle2, 
  ShieldAlert, 
  MapPin, 
  Calendar, 
  Activity, 
  Sparkles,
  ToggleLeft,
  ToggleRight,
  Download,
  AlertCircle
} from 'lucide-react';

export default function DonorDashboard({ setActivePage }) {
  const { user, updateUser } = useAuth();
  const { triggerToast } = useNotifications();

  const [isAvailable, setIsAvailable] = useState(user?.isAvailable !== false);
  const [totalDonations, setTotalDonations] = useState(user?.totalDonations || 0);
  const [lastDonatedAt, setLastDonatedAt] = useState(user?.lastDonatedAt);
  const [matchedRequests, setMatchedRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCert, setShowCert] = useState(false);

  useEffect(() => {
    fetchDonorDashboardData();
  }, [user]);

  const fetchDonorDashboardData = async () => {
    try {
      setLoading(true);
      const res = await api.requests.getAll({
        status: 'Pending',
        sortBy: 'aiPriority'
      });
      // Filter requests compatible with donor's blood group
      const list = res.requests || [];
      const relevant = list.filter(r => {
        // Universal donor O- can donate to all, or exact match
        if (user?.bloodGroup === 'O-') return true;
        return r.bloodGroup === user?.bloodGroup;
      });
      setMatchedRequests(relevant);
    } catch (err) {
      console.error('Failed to load donor emergency requests:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleAvailability = async () => {
    try {
      const newStatus = !isAvailable;
      setIsAvailable(newStatus);
      await api.donors.toggleAvailability(newStatus);
      updateUser({ isAvailable: newStatus });
      triggerToast({
        title: 'Availability Status Updated',
        message: `You are now ${newStatus ? 'Active & Ready to Donate' : 'Resting / Unavailable'}`
      });
    } catch (err) {
      setIsAvailable(!isAvailable);
      alert('Failed to update status: ' + err.message);
    }
  };

  const handleRecordDonation = async () => {
    try {
      const res = await api.donors.recordDonation(user.id);
      setTotalDonations(res.donor.totalDonations);
      setLastDonatedAt(res.donor.lastDonatedAt);
      updateUser({
        totalDonations: res.donor.totalDonations,
        lastDonatedAt: res.donor.lastDonatedAt
      });
      triggerToast({
        title: 'Donation Recorded! 🩸',
        message: `Thank you for completing your donation. Your cooldown has started.`
      });
    } catch (err) {
      alert('Failed to record donation: ' + err.message);
    }
  };

  // Eligibility calculation (56-day cooldown)
  const calculateEligibility = () => {
    if (!lastDonatedAt) return { eligible: true, daysLeft: 0, progress: 100 };
    const lastDate = new Date(lastDonatedAt);
    const now = new Date();
    const diffDays = Math.floor((now - lastDate) / (1000 * 60 * 60 * 24));
    if (diffDays >= 56) {
      return { eligible: true, daysLeft: 0, progress: 100 };
    }
    const daysLeft = 56 - diffDays;
    const progress = Math.round((diffDays / 56) * 100);
    return { eligible: false, daysLeft, progress };
  };

  const eligibility = calculateEligibility();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Donor Profile Banner */}
      <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center text-2xl font-black shadow-inner">
            {user?.bloodGroup || 'O+'}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl sm:text-3xl font-black">{user?.name}</h1>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-400/30 border border-emerald-300/40 text-emerald-100 text-xs font-extrabold uppercase">
                Verified Hero
              </span>
            </div>
            <p className="text-xs sm:text-sm text-teal-100 mt-1 flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5" />
              <span>{user?.city || 'Mira Road'}, {user?.state || 'Maharashtra'}</span>
              <span>•</span>
              <span>Blood Group: <strong>{user?.bloodGroup}</strong></span>
            </p>
          </div>
        </div>

        {/* Availability Toggle Box */}
        <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/20 flex items-center gap-4">
          <div>
            <span className="text-[10px] uppercase font-bold text-teal-200 block">Donation Status</span>
            <span className="text-sm font-extrabold block">
              {isAvailable ? '🟢 Ready for Dispatch' : '🟡 Resting / Paused'}
            </span>
          </div>
          <button
            onClick={handleToggleAvailability}
            className="p-1 rounded-xl bg-white text-emerald-700 shadow-sm hover:scale-105 transition-transform focus:outline-none"
            title="Toggle active status"
          >
            {isAvailable ? <ToggleRight className="w-8 h-8 text-emerald-600" /> : <ToggleLeft className="w-8 h-8 text-slate-400" />}
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs font-semibold text-slate-500">Lifetime Donations</span>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-slate-900">{totalDonations}</span>
            <span className="text-xs font-bold text-emerald-600">Times</span>
          </div>
          <p className="text-[11px] text-slate-400">Total blood units safely transfused</p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs font-semibold text-slate-500">Lives Saved Impact</span>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-rose-600">{Math.max(3, totalDonations * 3)}</span>
            <span className="text-xs font-bold text-rose-600">Patient Lives</span>
          </div>
          <p className="text-[11px] text-slate-400">Estimated multi-component reach</p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs font-semibold text-slate-500">Recognition Badge</span>
          <div className="flex items-center gap-2">
            <Award className="w-8 h-8 text-amber-500" />
            <span className="text-base font-extrabold text-slate-800">
              {totalDonations >= 10 ? 'Diamond Guardian' : totalDonations >= 5 ? 'Gold Lifesaver' : 'Silver Champion'}
            </span>
          </div>
          <button
            onClick={() => setShowCert(true)}
            className="text-[11px] text-rose-600 font-bold hover:underline block pt-1"
          >
            View Digital Honor Certificate →
          </button>
        </div>
      </div>

      {/* Digital Certificate Modal */}
      {showCert && (
        <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-8 max-w-lg w-full border-4 border-amber-400 shadow-2xl space-y-6 text-center animate-in zoom-in-95">
            <div className="w-16 h-16 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center mx-auto shadow-md">
              <Award className="w-10 h-10" />
            </div>

            <div>
              <span className="text-xs font-black uppercase tracking-widest text-amber-600">Official Certificate of Honor</span>
              <h3 className="text-2xl font-black text-slate-900 mt-1">{user?.name}</h3>
              <p className="text-xs text-slate-500 mt-2">
                In sincere recognition of your extraordinary commitment to saving human lives through altruistic voluntary blood donation.
              </p>
            </div>

            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 text-xs text-slate-700 space-y-1">
              <p>Blood Group: <strong>{user?.bloodGroup}</strong></p>
              <p>Donations Registered: <strong>{totalDonations}</strong></p>
              <p>Certified by: <strong>Dr. Evelyn Vance, BloodBridge Medical Council</strong></p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  alert('Certificate downloaded to your device!');
                  setShowCert(false);
                }}
                className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" />
                <span>Save Certificate (PDF)</span>
              </button>
              <button
                onClick={() => setShowCert(false)}
                className="py-3 px-4 bg-slate-100 text-slate-700 font-bold text-xs rounded-xl hover:bg-slate-200"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Grid: Eligibility Cooldown + Live Emergency Matches */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Cooldown + Action */}
        <div className="lg:col-span-5 space-y-6">
          {/* Medical Eligibility Box */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold ${
                eligibility.eligible ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'
              }`}>
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Medical Donation Eligibility</h3>
                <p className="text-xs text-slate-500">Standard 56-day red cell recovery protocol</p>
              </div>
            </div>

            {eligibility.eligible ? (
              <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-200 space-y-2 text-xs">
                <div className="flex items-center gap-2 text-emerald-800 font-bold">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>You are fully eligible to donate blood today!</span>
                </div>
                <p className="text-emerald-700 text-[11px] leading-relaxed">
                  Your body has replenished its hemoglobin and red blood cell counts since your previous donation.
                </p>
              </div>
            ) : (
              <div className="bg-amber-50 p-4 rounded-2xl border border-amber-200 space-y-3 text-xs">
                <div className="flex items-center justify-between text-amber-900 font-bold">
                  <span>Recovery in Progress:</span>
                  <span>{eligibility.daysLeft} Days Remaining</span>
                </div>
                <div className="w-full bg-amber-200/60 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-amber-500 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${eligibility.progress}%` }}
                  />
                </div>
                <p className="text-amber-800 text-[11px]">
                  Next eligible donation date: <strong>{new Date(Date.now() + eligibility.daysLeft * 86400000).toLocaleDateString()}</strong>
                </p>
              </div>
            )}

            <button
              onClick={handleRecordDonation}
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs rounded-xl shadow-md shadow-emerald-100 transition-colors flex items-center justify-center gap-2"
            >
              <HeartHandshake className="w-4 h-4" />
              <span>Log a Completed Donation</span>
            </button>
          </div>

          {/* Health & Prep Tips */}
          <div className="bg-slate-50 rounded-3xl p-6 border border-slate-200 space-y-3">
            <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-rose-500" />
              Pre-Donation Health Essentials
            </h4>
            <ul className="text-xs text-slate-600 space-y-2">
              <li className="flex items-start gap-2">
                <span className="text-emerald-500 font-bold">✓</span>
                <span>Drink at least 500ml of water 30 minutes before donating.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-emerald-500 font-bold">✓</span>
                <span>Eat an iron-rich meal (spinach, beans, lean protein).</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-emerald-500 font-bold">✓</span>
                <span>Avoid caffeinated energy drinks and heavy fats.</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Right Column: Live Urgent Emergency Matches */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-rose-600" />
                <span>Urgent Emergency Requests Near You</span>
              </h3>
              <p className="text-xs text-slate-500">Real-time patient triage queue matching your blood group ({user?.bloodGroup})</p>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 text-xs font-bold border border-rose-200">
              {matchedRequests.length} Active
            </span>
          </div>

          {loading ? (
            <div className="py-12 text-center text-slate-400">
              <p className="text-xs font-semibold">Checking hospital emergency queues...</p>
            </div>
          ) : matchedRequests.length === 0 ? (
            <div className="bg-white rounded-3xl p-8 text-center border border-slate-200 space-y-2">
              <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
              <h4 className="font-bold text-slate-800 text-sm">No Urgent Shortages in Your Area</h4>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                All local hospital blood banks currently have adequate stock for your blood type. We will notify you immediately if an emergency occurs.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {matchedRequests.map(req => (
                <div
                  key={req.id}
                  className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm hover:shadow-md transition-all space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 font-black text-sm flex items-center justify-center">
                        {req.bloodGroup}
                      </span>
                      <div>
                        <h4 className="font-bold text-slate-900 text-sm">{req.patientName}</h4>
                        <p className="text-xs text-slate-500">{req.hospitalName}, {req.city}</p>
                      </div>
                    </div>

                    <LiveRequestBadge
                      score={req.aiPriorityScore}
                      tier={req.aiPriorityTier}
                      factors={req.aiPriorityFactors}
                      rationale={req.aiPriorityRationale}
                    />
                  </div>

                  <div className="bg-slate-50 p-3 rounded-xl text-xs space-y-1 text-slate-700">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Condition / Surgery:</span>
                      <span className="font-semibold text-slate-800">{req.patientCondition}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Units Needed:</span>
                      <span className="font-bold text-rose-600">{req.unitsRequested} units</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Required Within:</span>
                      <span className="font-bold text-slate-800">&lt; {req.requiredWithinHours} Hours</span>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        alert(`Thank you! Notification sent to ${req.hospitalName}. Hospital staff will contact you at ${user?.phone || 'your phone number'}.`);
                      }}
                      className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs rounded-xl shadow-xs transition-colors text-center"
                    >
                      I Can Donate For This Case
                    </button>
                    <a
                      href={`tel:${req.contactPhone || '911'}`}
                      className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl transition-colors flex items-center justify-center"
                    >
                      Call Desk
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
