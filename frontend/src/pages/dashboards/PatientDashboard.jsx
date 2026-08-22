import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import LiveRequestBadge from '../../components/LiveRequestBadge';
import { 
  User, 
  Droplet, 
  ShieldAlert, 
  Clock, 
  CheckCircle2, 
  Truck, 
  Building2, 
  Phone, 
  PlusCircle, 
  AlertCircle,
  Users
} from 'lucide-react';

export default function PatientDashboard({ setActivePage }) {
  const { user } = useAuth();
  const [myRequests, setMyRequests] = useState([]);
  const [matchedDonors, setMatchedDonors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPatientData();
  }, [user]);

  const fetchPatientData = async () => {
    try {
      setLoading(true);
      // Fetch patient's requests
      const res = await api.requests.getMyRequests();
      const reqList = res.requests || [];
      setMyRequests(reqList);

      // Fetch nearby matching donors for patient's blood group
      if (user?.bloodGroup) {
        const donorRes = await api.donors.match({
          bloodGroup: user.bloodGroup,
          city: user.city || '',
          onlyAvailable: true
        });
        setMatchedDonors(donorRes.donors || []);
      }
    } catch (err) {
      console.error('Failed to load patient dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  const getStepIndex = (status) => {
    switch (status) {
      case 'Pending': return 1;
      case 'Approved': return 2;
      case 'Dispatched': return 3;
      case 'Completed': return 4;
      case 'Declined': return -1;
      default: return 1;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Patient Banner */}
      <div className="bg-gradient-to-r from-rose-600 via-rose-700 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center text-2xl font-black shadow-inner">
            {user?.bloodGroup || 'O+'}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl sm:text-3xl font-black">{user?.name}</h1>
              <span className="px-2.5 py-0.5 rounded-full bg-rose-400/30 border border-rose-300/40 text-rose-100 text-xs font-extrabold uppercase">
                Patient Account
              </span>
            </div>
            <p className="text-xs sm:text-sm text-rose-100 mt-1">
              Registered Blood Group: <strong>{user?.bloodGroup || 'O-'}</strong> • City: <strong>{user?.city || 'Mira Road'}</strong>
            </p>
          </div>
        </div>

        <button
          onClick={() => setActivePage('emergency-request')}
          className="px-5 py-3 bg-white hover:bg-rose-50 text-rose-700 font-extrabold text-xs rounded-xl shadow-md transition-transform hover:scale-105 flex items-center gap-2"
        >
          <PlusCircle className="w-4 h-4 text-rose-600" />
          <span>Raise New Blood Request</span>
        </button>
      </div>

      {/* Active Requests Tracker */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-black text-slate-900">Your Blood Requests & Tracking Status</h2>
            <p className="text-xs text-slate-500">Live multi-stage fulfillment pipeline</p>
          </div>
          <span className="text-xs font-bold text-slate-400">
            {myRequests.length} Total Requests
          </span>
        </div>

        {loading ? (
          <div className="py-12 text-center text-slate-400">
            <p className="text-xs font-semibold">Loading your requests...</p>
          </div>
        ) : myRequests.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 space-y-4">
            <Droplet className="w-10 h-10 text-rose-500 mx-auto opacity-70" />
            <div>
              <h3 className="text-base font-bold text-slate-800">No active emergency requests found</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
                If you or a loved one requires blood transfusion, raise an emergency request to activate instant donor and hospital allocation.
              </p>
            </div>
            <button
              onClick={() => setActivePage('emergency-request')}
              className="px-5 py-2.5 bg-rose-600 text-white font-bold text-xs rounded-xl shadow-md"
            >
              Submit First Request
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {myRequests.map(req => {
              const step = getStepIndex(req.status);
              const isDeclined = req.status === 'Declined';

              return (
                <div
                  key={req.id}
                  className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-6"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                    <div className="flex items-center gap-3">
                      <span className="w-12 h-12 rounded-2xl bg-rose-600 text-white font-black text-lg flex items-center justify-center shadow-md shadow-rose-200">
                        {req.bloodGroup}
                      </span>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-extrabold text-slate-900 text-base">Request #{req.id.slice(-6)}</h4>
                          <span className="text-xs text-slate-400">({req.unitsRequested} units {req.componentType})</span>
                        </div>
                        <p className="text-xs text-slate-500">
                          Hospital: <strong>{req.hospitalName}</strong> • Logged {new Date(req.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>

                    <LiveRequestBadge
                      score={req.aiPriorityScore}
                      tier={req.aiPriorityTier}
                      factors={req.aiPriorityFactors}
                      rationale={req.aiPriorityRationale}
                    />
                  </div>

                  {/* 4-Stage Visual Progress Stepper */}
                  {!isDeclined ? (
                    <div className="grid grid-cols-4 gap-2 text-center text-xs">
                      {[
                        { num: 1, label: '1. Transmitted', desc: 'In Triage Queue' },
                        { num: 2, label: '2. Approved', desc: 'Stock Allocated' },
                        { num: 3, label: '3. Dispatched', desc: 'Courier In-Transit' },
                        { num: 4, label: '4. Completed', desc: 'Transfused' },
                      ].map(s => {
                        const isDone = step >= s.num;
                        const isCurrent = step === s.num;

                        return (
                          <div key={s.num} className="space-y-1.5">
                            <div className={`h-2.5 rounded-full transition-all ${
                              isDone ? 'bg-emerald-500 shadow-xs' : 'bg-slate-200'
                            }`} />
                            <p className={`font-extrabold text-xs ${isCurrent ? 'text-rose-600' : isDone ? 'text-slate-800' : 'text-slate-400'}`}>
                              {s.label}
                            </p>
                            <p className="text-[10px] text-slate-400 hidden sm:block">{s.desc}</p>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="bg-rose-50 p-4 rounded-2xl border border-rose-200 text-xs text-rose-800 flex items-center gap-2">
                      <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
                      <div>
                        <strong>Request Declined by Center: </strong>
                        <span>{req.declinedReason || 'Inventory stock unavailable.'} Other centers remain notified.</span>
                      </div>
                    </div>
                  )}

                  {/* Assigned Hospital Info */}
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase font-bold">Assigned Center</span>
                      <span className="font-bold text-slate-800 text-sm">
                        {req.assignedHospitalName || 'Pending hospital acceptance'}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase font-bold">Required Delivery</span>
                      <span className="font-bold text-rose-600 text-sm">
                        Within {req.requiredWithinHours} Hours
                      </span>
                    </div>
                    <button
                      onClick={() => setActivePage('donor-matching')}
                      className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-xs"
                    >
                      Find Extra Donors →
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Matching Donors Available Section */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 className="font-black text-slate-900 text-base flex items-center gap-2">
              <Users className="w-5 h-5 text-emerald-600" />
              <span>Compatible Donors in Your City ({matchedDonors.length})</span>
            </h3>
            <p className="text-xs text-slate-500">Volunteers ready to donate {user?.bloodGroup || 'compatible'} blood on short notice.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {matchedDonors.slice(0, 3).map(donor => (
            <div key={donor.id} className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-800 font-black text-xs flex items-center justify-center">
                  {donor.bloodGroup}
                </span>
                <div>
                  <h5 className="font-bold text-slate-800 text-xs">{donor.name}</h5>
                  <span className="text-[10px] text-slate-500">{donor.city} • {donor.totalDonations || 0} donations</span>
                </div>
              </div>
              <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-lg">
                Available
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
