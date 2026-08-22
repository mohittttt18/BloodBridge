import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { api } from '../services/api';
import { 
  ShieldAlert, 
  Zap, 
  Clock, 
  Droplet, 
  Building2, 
  User, 
  Phone, 
  CheckCircle2, 
  AlertCircle,
  FileText,
  Sparkles,
  ArrowRight
} from 'lucide-react';

export default function EmergencyRequestPage({ setActivePage, initialData = {} }) {
  const { user } = useAuth();
  const { triggerToast } = useNotifications();

  const [formData, setFormData] = useState({
    patientName: user?.role === 'patient' ? user.name : '',
    contactPhone: user?.phone || '',
    email: user?.email || '',
    hospitalName: initialData.hospitalName || 'Metropolitan General Hospital',
    city: initialData.city || (user?.city || 'Mira Road'),
    state: user?.state || 'Maharashtra',
    address: '',
    bloodGroup: initialData.bloodGroup || 'O-',
    componentType: 'Whole Blood',
    unitsRequested: 2,
    urgencyLevel: 'Critical', // Critical, Urgent, Medium, Low
    requiredWithinHours: 2,
    patientCondition: 'Emergency ICU / Severe Hemorrhage',
    doctorName: 'Dr. Robert Marcus',
    hospitalRegistrationNo: 'MGH-ER-98214',
    notes: ''
  });

  const [aiPreview, setAiPreview] = useState({
    score: 95,
    tier: 'Critical',
    badgeColor: 'red',
    rationale: ['Clinical urgency classified as Critical (+40 pts)', 'Urgent transfusion deadline: < 2h (+25 pts)', 'High scarcity blood group O- (+16 pts)', 'Multi-unit request (+5 pts)', 'Clinical condition tags [hemorrhage] (+3 pts)'],
    factors: { urgencyBase: 40, timeCriticality: 25, bloodRarity: 16, volumeDemand: 5, conditionModifier: 3 }
  });

  const [submitting, setSubmitting] = useState(false);
  const [successResult, setSuccessResult] = useState(null);

  // Re-calculate AI preview whenever triage-sensitive fields change
  useEffect(() => {
    const fetchAIPreview = async () => {
      try {
        const res = await api.requests.previewAI({
          urgencyLevel: formData.urgencyLevel,
          bloodGroup: formData.bloodGroup,
          requiredWithinHours: formData.requiredWithinHours,
          unitsRequested: formData.unitsRequested,
          patientCondition: formData.patientCondition
        });
        if (res.data) {
          setAiPreview(res.data);
        }
      } catch (err) {
        console.warn('AI preview fetch fallback:', err.message);
      }
    };

    const timeout = setTimeout(fetchAIPreview, 250);
    return () => clearTimeout(timeout);
  }, [formData.urgencyLevel, formData.bloodGroup, formData.requiredWithinHours, formData.unitsRequested, formData.patientCondition]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const res = await api.requests.create(formData);
      setSuccessResult(res.request);
      triggerToast({
        title: 'Emergency Request Transmitted',
        message: `Request created with AI Triage Score: ${res.request.aiPriorityScore}/100`
      });
    } catch (err) {
      alert('Failed to submit emergency request: ' + (err.data?.message || err.message));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Success Modal */}
      {successResult && (
        <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95">
            <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div className="text-center space-y-2 mb-6">
              <h3 className="text-2xl font-black text-slate-900">Emergency Request Dispatched!</h3>
              <p className="text-xs sm:text-sm text-slate-500">
                Your emergency request has been transmitted across the hospital inventory mesh and sent to matching donors.
              </p>
            </div>

            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2 text-xs mb-6">
              <div className="flex justify-between">
                <span className="text-slate-500">Request ID:</span>
                <span className="font-mono font-bold text-slate-800">#{successResult.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Patient:</span>
                <span className="font-bold text-slate-800">{successResult.patientName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Blood Needed:</span>
                <span className="font-bold text-rose-600">{successResult.bloodGroup} ({successResult.unitsRequested} units)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Hospital:</span>
                <span className="font-bold text-slate-800">{successResult.hospitalName}</span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-slate-200">
                <span className="text-slate-500 font-bold">AI Triage Urgency:</span>
                <span className="px-2.5 py-1 rounded-full bg-rose-100 text-rose-800 font-black">
                  {successResult.aiPriorityScore}/100 ({successResult.aiPriorityTier})
                </span>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setSuccessResult(null);
                  setActivePage('patient-dashboard');
                }}
                className="flex-1 py-3 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow-md transition-colors"
              >
                Track Request on Dashboard
              </button>
              <button
                onClick={() => {
                  setSuccessResult(null);
                  setActivePage('donor-matching');
                }}
                className="py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-colors"
              >
                View Donors
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Request Form + AI Simulator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Form Column */}
        <div className="lg:col-span-7 space-y-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-8 h-8 rounded-lg bg-rose-100 text-rose-600 flex items-center justify-center font-bold">
                <ShieldAlert className="w-4 h-4" />
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                Emergency Blood Request
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-slate-500">
              Submit an urgent blood transfusion requirement to activate the automated matching and hospital allocation protocol.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
            {/* Section 1: Patient Information */}
            <div className="space-y-4">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                <User className="w-3.5 h-3.5 text-rose-500" />
                1. Patient & Contact Information
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Patient Full Name *</label>
                  <input
                    type="text"
                    required
                    name="patientName"
                    value={formData.patientName}
                    onChange={handleChange}
                    placeholder="e.g. David Miller"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:ring-2 focus:ring-rose-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Emergency Phone *</label>
                  <input
                    type="tel"
                    required
                    name="contactPhone"
                    value={formData.contactPhone}
                    onChange={handleChange}
                    placeholder="+1 (555) 000-0000"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:ring-2 focus:ring-rose-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Section 2: Clinical Urgency & Blood Requirements */}
            <div className="space-y-4 pt-4 border-t border-slate-100">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                <Droplet className="w-3.5 h-3.5 text-rose-500" />
                2. Blood Group & Transfusion Urgency
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Required Blood Group *</label>
                  <select
                    name="bloodGroup"
                    value={formData.bloodGroup}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 bg-rose-50 border border-rose-200 text-rose-900 font-extrabold rounded-xl text-xs focus:ring-2 focus:ring-rose-500 focus:outline-none"
                  >
                    {['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'].map(bg => (
                      <option key={bg} value={bg}>{bg}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Component Type</label>
                  <select
                    name="componentType"
                    value={formData.componentType}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:ring-2 focus:ring-rose-500 focus:outline-none"
                  >
                    <option value="Whole Blood">Whole Blood</option>
                    <option value="Red Blood Cells">Red Blood Cells</option>
                    <option value="Platelets">Platelets</option>
                    <option value="Plasma">Plasma</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Units Needed ({formData.unitsRequested})</label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    name="unitsRequested"
                    value={formData.unitsRequested}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 font-bold focus:ring-2 focus:ring-rose-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Urgency Level Buttons */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-2">Clinical Urgency Tier *</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { id: 'Critical', label: 'Critical (Immediate)', desc: '< 2 hrs, trauma/surgery', color: 'rose' },
                    { id: 'Urgent', label: 'Urgent (< 6 hrs)', desc: 'Cancer, hemorrhage', color: 'amber' },
                    { id: 'Medium', label: 'Medium (< 24 hrs)', desc: 'Routine scheduled', color: 'yellow' },
                    { id: 'Low', label: 'Low (< 48 hrs)', desc: 'Elective / standby', color: 'slate' },
                  ].map(u => (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, urgencyLevel: u.id }))}
                      className={`p-3 rounded-xl border text-left transition-all ${
                        formData.urgencyLevel === u.id
                          ? 'bg-rose-600 text-white border-rose-600 shadow-sm ring-2 ring-rose-300'
                          : 'bg-slate-50 text-slate-700 hover:bg-slate-100 border-slate-200'
                      }`}
                    >
                      <span className="block text-xs font-extrabold">{u.label}</span>
                      <span className={`text-[10px] block ${formData.urgencyLevel === u.id ? 'text-rose-100' : 'text-slate-400'}`}>
                        {u.desc}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Time window slider */}
              <div>
                <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                  <span>Required Delivery Window:</span>
                  <span className="text-rose-600 font-extrabold">Within {formData.requiredWithinHours} Hours</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="48"
                  name="requiredWithinHours"
                  value={formData.requiredWithinHours}
                  onChange={handleChange}
                  className="w-full accent-rose-600 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400 font-semibold mt-1">
                  <span>1 Hour (Stat/MTP)</span>
                  <span>6 Hours</span>
                  <span>24 Hours</span>
                  <span>48 Hours</span>
                </div>
              </div>
            </div>

            {/* Section 3: Hospital & Diagnosis */}
            <div className="space-y-4 pt-4 border-t border-slate-100">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                <Building2 className="w-3.5 h-3.5 text-rose-500" />
                3. Hospital Location & Clinical Diagnosis
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Hospital / Medical Center *</label>
                  <input
                    type="text"
                    required
                    name="hospitalName"
                    value={formData.hospitalName}
                    onChange={handleChange}
                    placeholder="e.g. Metropolitan General Hospital"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:ring-2 focus:ring-rose-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">City / Region *</label>
                  <input
                    type="text"
                    required
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    placeholder="e.g. Mira Road"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:ring-2 focus:ring-rose-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Clinical Diagnosis / Reason (Keywords boost AI Triage evaluation)
                </label>
                <input
                  type="text"
                  name="patientCondition"
                  value={formData.patientCondition}
                  onChange={handleChange}
                  placeholder="e.g. Severe Trauma, Post-Partum Bleeding, ICU Cardiac Surgery..."
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:ring-2 focus:ring-rose-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Attending Physician / Doctor</label>
                  <input
                    type="text"
                    name="doctorName"
                    value={formData.doctorName}
                    onChange={handleChange}
                    placeholder="e.g. Dr. Robert Marcus"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:ring-2 focus:ring-rose-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Hospital IPD / Reg Number</label>
                  <input
                    type="text"
                    name="hospitalRegistrationNo"
                    value={formData.hospitalRegistrationNo}
                    onChange={handleChange}
                    placeholder="e.g. MGH-ER-98214"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:ring-2 focus:ring-rose-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-4">
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-700 hover:to-rose-800 text-white font-extrabold text-sm rounded-xl shadow-lg shadow-rose-200 transition-all hover:scale-[1.01] flex items-center justify-center gap-2"
              >
                <ShieldAlert className="w-5 h-5" />
                <span>{submitting ? 'Submitting & Evaluating AI Triage...' : 'Transmit Emergency Blood Request'}</span>
              </button>
            </div>
          </form>
        </div>

        {/* Right Column: Live AI Triage Urgency Simulator */}
        <div className="lg:col-span-5 space-y-6">
          <div className="sticky top-28 bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800 text-white rounded-3xl p-6 sm:p-7 shadow-2xl border border-slate-700 space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-700">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-rose-500/20 border border-rose-500/30 flex items-center justify-center text-rose-400">
                  <Zap className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-sm">AI Triage Urgency Simulator</h3>
                  <p className="text-[11px] text-slate-400">Dynamic real-time clinical score calculation</p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-rose-500/20 text-rose-300 text-[10px] font-bold border border-rose-500/30 animate-pulse">
                Live Simulator
              </span>
            </div>

            {/* Score Radial / Big Gauge */}
            <div className="text-center py-4 bg-slate-800/80 rounded-2xl border border-slate-700/80">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">
                Estimated AI Priority Score
              </span>
              <div className="text-5xl font-black text-rose-400 tracking-tight">
                {aiPreview.score} <span className="text-xl text-slate-400 font-bold">/ 100</span>
              </div>
              <span className={`inline-block mt-2 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider ${
                aiPreview.score >= 85
                  ? 'bg-rose-500 text-white shadow-lg shadow-rose-900/50 animate-pulse'
                  : aiPreview.score >= 65
                  ? 'bg-amber-500 text-white'
                  : 'bg-yellow-500 text-slate-900'
              }`}>
                {aiPreview.tier} Priority Tier
              </span>
            </div>

            {/* Factor Breakdown */}
            <div className="space-y-2 text-xs">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Score Weight Breakdown:
              </p>
              
              <div className="space-y-2 text-slate-300">
                <div className="flex justify-between items-center bg-slate-800/60 p-2.5 rounded-xl border border-slate-700/50">
                  <span>1. Clinical Severity Base:</span>
                  <span className="font-bold text-rose-400">+{aiPreview.factors?.urgencyBase || 0} pts</span>
                </div>
                <div className="flex justify-between items-center bg-slate-800/60 p-2.5 rounded-xl border border-slate-700/50">
                  <span>2. Delivery Window (&lt; {formData.requiredWithinHours}h):</span>
                  <span className="font-bold text-rose-400">+{aiPreview.factors?.timeCriticality || 0} pts</span>
                </div>
                <div className="flex justify-between items-center bg-slate-800/60 p-2.5 rounded-xl border border-slate-700/50">
                  <span>3. Blood Scarcity ({formData.bloodGroup}):</span>
                  <span className="font-bold text-rose-400">+{aiPreview.factors?.bloodRarity || 0} pts</span>
                </div>
                <div className="flex justify-between items-center bg-slate-800/60 p-2.5 rounded-xl border border-slate-700/50">
                  <span>4. Units Needed ({formData.unitsRequested} units):</span>
                  <span className="font-bold text-rose-400">+{aiPreview.factors?.volumeDemand || 0} pts</span>
                </div>
                {aiPreview.factors?.conditionModifier > 0 && (
                  <div className="flex justify-between items-center bg-slate-800/60 p-2.5 rounded-xl border border-slate-700/50">
                    <span>5. Critical Keyword Match:</span>
                    <span className="font-bold text-rose-400">+{aiPreview.factors?.conditionModifier} pts</span>
                  </div>
                )}
              </div>
            </div>

            {/* Rationale Bullet Points */}
            <div className="pt-2 space-y-1.5 text-[11px] text-slate-300 bg-slate-800/40 p-3 rounded-xl border border-slate-700/50">
              <span className="font-bold text-slate-200 block mb-1">AI Rationale:</span>
              {aiPreview.rationale && aiPreview.rationale.map((r, i) => (
                <div key={i} className="flex items-start gap-1.5">
                  <span className="text-rose-400 font-bold">•</span>
                  <span>{r}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
