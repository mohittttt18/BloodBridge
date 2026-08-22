import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { api } from '../../services/api';
import LiveRequestBadge from '../../components/LiveRequestBadge';
import { 
  Building2, 
  Droplet, 
  Plus, 
  Minus, 
  ShieldAlert, 
  CheckCircle, 
  XCircle, 
  Send, 
  Truck, 
  AlertTriangle,
  RotateCw,
  Sliders,
  Phone
} from 'lucide-react';

export default function HospitalDashboard({ setActivePage }) {
  const { user } = useAuth();
  const { triggerToast } = useNotifications();

  const [stockItems, setStockItems] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  // Edit stock modal state
  const [selectedStock, setSelectedStock] = useState(null);
  const [modalUnits, setModalUnits] = useState(5);
  const [modalThreshold, setModalThreshold] = useState(5);

  useEffect(() => {
    fetchHospitalData();
  }, [user]);

  const fetchHospitalData = async () => {
    try {
      setLoading(true);
      // Fetch hospital stock
      const stockRes = await api.inventory.getMyStock();
      setStockItems(stockRes.inventory || []);

      // Fetch pending & active requests
      const reqRes = await api.requests.getAll({ sortBy: 'aiPriority' });
      setRequests(reqRes.requests || []);
    } catch (err) {
      console.error('Error loading hospital dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAdjustUnits = async (item, delta) => {
    try {
      setUpdatingId(item.id);
      const res = await api.inventory.adjustStock(item.id, delta, 'Quick adjustment');
      setStockItems(prev =>
        prev.map(s => (s.id === item.id ? res.item : s))
      );
      triggerToast({
        title: 'Stock Updated',
        message: `${item.bloodGroup} units adjusted to ${res.item.units}`
      });
    } catch (err) {
      alert('Failed to adjust stock: ' + (err.data?.message || err.message));
    } finally {
      setUpdatingId(null);
    }
  };

  const handleSaveModalStock = async (e) => {
    e.preventDefault();
    if (!selectedStock) return;
    try {
      const res = await api.inventory.updateStock({
        bloodGroup: selectedStock.bloodGroup,
        componentType: selectedStock.componentType,
        units: modalUnits,
        minThreshold: modalThreshold
      });
      setStockItems(prev =>
        prev.map(s => (s.bloodGroup === selectedStock.bloodGroup && s.componentType === selectedStock.componentType ? res.item : s))
      );
      triggerToast({
        title: 'Inventory Saved',
        message: `${selectedStock.bloodGroup} stock set to ${modalUnits} units`
      });
      setSelectedStock(null);
    } catch (err) {
      alert('Failed to save stock: ' + err.message);
    }
  };

  const handleUpdateStatus = async (requestId, newStatus, extra = {}) => {
    try {
      const res = await api.requests.updateStatus(requestId, newStatus, extra);
      setRequests(prev =>
        prev.map(r => (r.id === requestId ? res.request : r))
      );
      triggerToast({
        title: `Request #${requestId.slice(-6)} ${newStatus}`,
        message: `Status updated to ${newStatus}`
      });
      // Refresh stock in case auto-deduction happened
      const stockRes = await api.inventory.getMyStock();
      setStockItems(stockRes.inventory || []);
    } catch (err) {
      alert('Failed to update request: ' + (err.data?.message || err.message));
    }
  };

  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Hospital Header Banner */}
      <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center text-white shadow-inner">
            <Building2 className="w-8 h-8" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl sm:text-3xl font-black">{user?.name}</h1>
              <span className="px-2.5 py-0.5 rounded-full bg-blue-400/30 border border-blue-300/40 text-blue-100 text-xs font-extrabold uppercase">
                {user?.hospitalType || 'Medical Center'}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-blue-100 mt-1">
              Facility License: <strong>{user?.licenseNumber || 'Maharashtra-HOSP-99201'}</strong> • Location: <strong>{user?.city || 'Mira Road'}, {user?.state || 'Maharashtra'}</strong>
            </p>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={fetchHospitalData}
            className="px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5"
          >
            <RotateCw className="w-3.5 h-3.5" />
            <span>Sync Live Mesh</span>
          </button>
        </div>
      </div>

      {/* Section 1: Live Blood Stock Manager */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <Droplet className="w-5 h-5 text-rose-600 fill-rose-600" />
              <span>Hospital Blood Stock & Real-Time Availability</span>
            </h2>
            <p className="text-xs text-slate-500">
              Inline increment/decrement updates the city-wide live search immediately.
            </p>
          </div>
          <span className="text-xs font-bold text-slate-400">
            Whole Blood, Red Cells & Platelets
          </span>
        </div>

        {/* Stock Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {bloodGroups.map(bg => {
            const stock = stockItems.find(s => s.bloodGroup === bg && s.componentType === 'Whole Blood') || {
              id: 'temp_' + bg,
              bloodGroup: bg,
              componentType: 'Whole Blood',
              units: 0,
              minThreshold: 5,
              status: 'Low'
            };

            const isCritical = stock.units <= 2;
            const isLow = stock.units <= stock.minThreshold && !isCritical;

            return (
              <div
                key={bg}
                className={`rounded-2xl p-4 border text-center transition-all flex flex-col justify-between ${
                  isCritical
                    ? 'bg-rose-50/70 border-rose-300 ring-1 ring-rose-200'
                    : isLow
                    ? 'bg-amber-50/50 border-amber-300'
                    : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div>
                  <span className="text-base font-black text-slate-900 block">{bg}</span>
                  <span className="text-2xl font-black text-rose-600 block my-1">{stock.units}</span>
                  <span className={`inline-block text-[9px] font-extrabold px-2 py-0.5 rounded-full uppercase ${
                    isCritical
                      ? 'bg-rose-200 text-rose-900'
                      : isLow
                      ? 'bg-amber-200 text-amber-900'
                      : 'bg-emerald-100 text-emerald-800'
                  }`}>
                    {stock.units <= 2 ? 'Critical' : stock.units <= stock.minThreshold ? 'Low' : 'Adequate'}
                  </span>
                </div>

                {/* Inline +/- Controller */}
                <div className="flex items-center justify-center gap-1.5 mt-3 pt-2 border-t border-slate-200/60">
                  <button
                    onClick={() => handleAdjustUnits(stock, -1)}
                    disabled={stock.units <= 0 || updatingId === stock.id}
                    className="w-7 h-7 rounded-lg bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 font-bold flex items-center justify-center shadow-2xs disabled:opacity-30 text-xs"
                    title="Decrease 1 unit"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => {
                      setSelectedStock(stock);
                      setModalUnits(stock.units);
                      setModalThreshold(stock.minThreshold || 5);
                    }}
                    className="p-1 text-slate-400 hover:text-slate-700"
                    title="Configure stock"
                  >
                    <Sliders className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => handleAdjustUnits(stock, 1)}
                    disabled={updatingId === stock.id}
                    className="w-7 h-7 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold flex items-center justify-center shadow-xs text-xs"
                    title="Add 1 unit"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Stock Edit Modal */}
      {selectedStock && (
        <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-sm w-full border border-slate-200 shadow-2xl space-y-4 animate-in zoom-in-95">
            <h3 className="text-lg font-black text-slate-900">
              Set Exact Stock for {selectedStock.bloodGroup}
            </h3>

            <form onSubmit={handleSaveModalStock} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Available Units Count</label>
                <input
                  type="number"
                  min="0"
                  max="500"
                  value={modalUnits}
                  onChange={(e) => setModalUnits(parseInt(e.target.value, 10) || 0)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:ring-2 focus:ring-rose-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Minimum Alert Threshold</label>
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={modalThreshold}
                  onChange={(e) => setModalThreshold(parseInt(e.target.value, 10) || 5)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:ring-2 focus:ring-rose-500 focus:outline-none"
                />
                <span className="text-[10px] text-slate-400 mt-1 block">Triggers low-stock warning when below this amount.</span>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow-xs"
                >
                  Save Changes
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedStock(null)}
                  className="py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Section 2: AI-Prioritized Emergency Request Triage Queue */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-rose-600" />
              <span>Incoming Emergency Request Queue (Sorted by AI Triage Score)</span>
            </h2>
            <p className="text-xs text-slate-500">
              The AI engine ranks requests by clinical severity, required deadline, and blood group scarcity.
            </p>
          </div>
          <span className="text-xs font-extrabold px-3 py-1 bg-rose-50 text-rose-700 border border-rose-200 rounded-full self-start sm:self-auto">
            {requests.length} Requests Active
          </span>
        </div>

        {/* Requests Table / Cards */}
        {loading ? (
          <div className="py-12 text-center text-slate-400">
            <p className="text-xs font-semibold">Loading requests...</p>
          </div>
        ) : requests.length === 0 ? (
          <div className="py-12 text-center text-slate-400 space-y-2">
            <CheckCircle className="w-8 h-8 text-emerald-500 mx-auto" />
            <p className="text-sm font-bold text-slate-700">All emergency requests resolved!</p>
            <p className="text-xs text-slate-400">No pending triage cases in queue.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {requests.map(req => {
              const isPending = req.status === 'Pending';
              const isApproved = req.status === 'Approved';
              const isDispatched = req.status === 'Dispatched';
              const isCompleted = req.status === 'Completed';

              return (
                <div
                  key={req.id}
                  className={`p-5 rounded-2xl border transition-all space-y-4 ${
                    isCompleted
                      ? 'bg-slate-50/60 border-slate-200 opacity-75'
                      : req.aiPriorityScore >= 85
                      ? 'bg-rose-50/40 border-rose-300 shadow-xs'
                      : 'bg-white border-slate-200 shadow-xs'
                  }`}
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-rose-600 to-rose-700 text-white font-black text-lg flex items-center justify-center shadow-md shadow-rose-200">
                        {req.bloodGroup}
                      </span>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-extrabold text-slate-900 text-base">{req.patientName}</h4>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                            isCompleted ? 'bg-emerald-100 text-emerald-800' :
                            isDispatched ? 'bg-blue-100 text-blue-800' :
                            isApproved ? 'bg-indigo-100 text-indigo-800' :
                            'bg-amber-100 text-amber-800'
                          }`}>
                            Status: {req.status}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500">
                          Hospital: <strong>{req.hospitalName}</strong> • Needed within <strong>{req.requiredWithinHours} hours</strong> • Contact: {req.contactPhone}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <LiveRequestBadge
                        score={req.aiPriorityScore}
                        tier={req.aiPriorityTier}
                        factors={req.aiPriorityFactors}
                        rationale={req.aiPriorityRationale}
                      />
                    </div>
                  </div>

                  {/* Diagnosis & Units Info */}
                  <div className="bg-slate-50/80 p-3 rounded-xl text-xs space-y-1.5 text-slate-700">
                    <div className="flex flex-wrap justify-between gap-2">
                      <div>
                        <span className="text-slate-500">Clinical Diagnosis: </span>
                        <strong className="text-slate-900">{req.patientCondition}</strong>
                      </div>
                      <div>
                        <span className="text-slate-500">Units Requested: </span>
                        <strong className="text-rose-600 text-sm">{req.unitsRequested} units</strong> ({req.componentType})
                      </div>
                    </div>
                    {req.doctorName && (
                      <div className="text-slate-500 text-[11px]">
                        Attending: {req.doctorName} (IPD: {req.hospitalRegistrationNo || 'N/A'})
                      </div>
                    )}
                  </div>

                  {/* Hospital Action Workflow Toolbar */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                    <div className="text-xs text-slate-500">
                      {req.assignedHospitalName ? (
                        <span>Assigned to: <strong>{req.assignedHospitalName}</strong></span>
                      ) : (
                        <span>Unassigned / Open to All Hospitals</span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {isPending && (
                        <>
                          <button
                            onClick={() => handleUpdateStatus(req.id, 'Approved')}
                            className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs flex items-center gap-1.5"
                          >
                            <CheckCircle className="w-3.5 h-3.5" />
                            <span>Approve & Allocate Units</span>
                          </button>
                          <button
                            onClick={() => {
                              const reason = prompt('Reason for declining (e.g. Insufficient units):');
                              if (reason) handleUpdateStatus(req.id, 'Declined', { declinedReason: reason });
                            }}
                            className="px-3 py-1.5 bg-slate-100 hover:bg-rose-50 text-rose-600 font-bold text-xs rounded-xl"
                          >
                            Decline
                          </button>
                        </>
                      )}

                      {isApproved && (
                        <button
                          onClick={() => handleUpdateStatus(req.id, 'Dispatched')}
                          className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-xs flex items-center gap-1.5"
                        >
                          <Truck className="w-3.5 h-3.5" />
                          <span>Dispatch Blood Courier</span>
                        </button>
                      )}

                      {isDispatched && (
                        <button
                          onClick={() => handleUpdateStatus(req.id, 'Completed', { unitsFulfilled: req.unitsRequested })}
                          className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs flex items-center gap-1.5"
                        >
                          <CheckCircle className="w-3.5 h-3.5" />
                          <span>Confirm Transfusion Complete</span>
                        </button>
                      )}

                      <a
                        href={`tel:${req.contactPhone}`}
                        className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl flex items-center gap-1"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        <span>Call Patient</span>
                      </a>
                    </div>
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
