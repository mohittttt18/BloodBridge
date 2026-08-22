import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import MapView from '../components/MapView';
import { 
  Search, 
  Filter, 
  Droplet, 
  Building2, 
  MapPin, 
  Phone, 
  CheckCircle, 
  AlertTriangle, 
  Map as MapIcon, 
  Grid,
  ShieldAlert,
  ArrowRight
} from 'lucide-react';

export default function SearchBloodPage({ setActivePage, onSelectForRequest }) {
  const [inventory, setInventory] = useState([]);
  const [summary, setSummary] = useState({});
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'map'

  // Filters
  const [bloodGroup, setBloodGroup] = useState('All');
  const [componentType, setComponentType] = useState('All');
  const [city, setCity] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const bloodGroupsList = ['All', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
  const componentsList = ['All', 'Whole Blood', 'Platelets', 'Plasma'];
  const citiesList = ['All', 'Mira Road', 'Bhayandar East', 'Bhayandar West'];

  useEffect(() => {
    fetchInventory();
  }, [bloodGroup, componentType, city]);

  const fetchInventory = async () => {
    try {
      setLoading(true);
      const params = {};
      if (bloodGroup !== 'All') params.bloodGroup = bloodGroup;
      if (componentType !== 'All') params.componentType = componentType;
      if (city !== 'All') params.city = city;

      const res = await api.inventory.getInventory(params);
      setInventory(res.inventory || []);
      setSummary(res.summary || {});
    } catch (err) {
      console.error('Error fetching inventory:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredItems = inventory.filter(item => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      (item.hospitalName && item.hospitalName.toLowerCase().includes(q)) ||
      (item.city && item.city.toLowerCase().includes(q)) ||
      (item.bloodGroup && item.bloodGroup.toLowerCase().includes(q))
    );
  });

  // Extract unique hospital objects for map view
  const hospitalMapList = Array.from(
    new Map(inventory.map(item => [item.hospitalId, {
      id: item.hospitalId,
      name: item.hospitalName,
      city: item.city,
      state: item.state,
      phone: item.contactPhone
    }])).values()
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="w-8 h-8 rounded-lg bg-rose-100 text-rose-600 flex items-center justify-center font-bold">
              <Search className="w-4 h-4" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Real-Time Blood Availability Search
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500">
            Live cross-hospital inventory mesh with automated availability tracking and low-stock alerts.
          </p>
        </div>

        {/* View Switcher */}
        <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-xl self-start md:self-auto">
          <button
            onClick={() => setViewMode('grid')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
              viewMode === 'grid'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Grid className="w-3.5 h-3.5" />
            <span>Grid Cards</span>
          </button>
          <button
            onClick={() => setViewMode('map')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
              viewMode === 'map'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <MapIcon className="w-3.5 h-3.5" />
            <span>Radar Map</span>
          </button>
        </div>
      </div>

      {/* Blood Group Summary Pills */}
      <div className="space-y-2">
        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Network Blood Units In Stock</p>
        <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
          {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(bg => {
            const count = summary[bg] || 0;
            const isLow = count < 6;
            return (
              <button
                key={bg}
                onClick={() => setBloodGroup(bloodGroup === bg ? 'All' : bg)}
                className={`p-3 rounded-2xl border text-center transition-all ${
                  bloodGroup === bg
                    ? 'bg-rose-600 text-white border-rose-600 shadow-md shadow-rose-200 scale-105 ring-2 ring-rose-400'
                    : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-800'
                }`}
              >
                <span className="block text-xs font-bold">{bg}</span>
                <span className={`block text-lg font-black ${bloodGroup === bg ? 'text-white' : isLow ? 'text-rose-600' : 'text-slate-900'}`}>
                  {count}
                </span>
                <span className={`text-[10px] block font-semibold ${bloodGroup === bg ? 'text-rose-100' : isLow ? 'text-rose-500' : 'text-slate-400'}`}>
                  {isLow ? 'Critical Low' : 'Units'}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Search by name */}
          <div>
            <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">Hospital / Center</label>
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
              <input
                type="text"
                placeholder="Search hospital or center..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:ring-2 focus:ring-rose-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Blood Group Filter */}
          <div>
            <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">Blood Group</label>
            <select
              value={bloodGroup}
              onChange={(e) => setBloodGroup(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:ring-2 focus:ring-rose-500 focus:outline-none"
            >
              {bloodGroupsList.map(bg => (
                <option key={bg} value={bg}>{bg === 'All' ? 'All Blood Types' : `Blood Group ${bg}`}</option>
              ))}
            </select>
          </div>

          {/* Component Type Filter */}
          <div>
            <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">Component</label>
            <select
              value={componentType}
              onChange={(e) => setComponentType(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:ring-2 focus:ring-rose-500 focus:outline-none"
            >
              {componentsList.map(c => (
                <option key={c} value={c}>{c === 'All' ? 'All Components' : c}</option>
              ))}
            </select>
          </div>

          {/* City Filter */}
          <div>
            <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">City / Region</label>
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:ring-2 focus:ring-rose-500 focus:outline-none"
            >
              {citiesList.map(c => (
                <option key={c} value={c}>{c === 'All' ? 'All Cities' : c}</option>
              ))}
            </select>
          </div>
        </div>

        {(bloodGroup !== 'All' || componentType !== 'All' || city !== 'All' || searchQuery) && (
          <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs">
            <span className="text-slate-500">
              Showing <strong>{filteredItems.length}</strong> matching blood units
            </span>
            <button
              onClick={() => {
                setBloodGroup('All');
                setComponentType('All');
                setCity('All');
                setSearchQuery('');
              }}
              className="text-rose-600 font-bold hover:underline"
            >
              Reset all filters
            </button>
          </div>
        )}
      </div>

      {/* Main Results View */}
      {viewMode === 'map' ? (
        <MapView
          hospitals={hospitalMapList}
          onSelectHospital={(hosp) => {
            setSearchQuery(hosp.name);
            setViewMode('grid');
          }}
          selectedBloodGroup={bloodGroup}
        />
      ) : (
        <div>
          {loading ? (
            <div className="py-20 text-center text-slate-400">
              <Droplet className="w-8 h-8 mx-auto mb-2 text-rose-500 animate-pulse" />
              <p className="text-sm font-semibold">Scanning live blood inventories...</p>
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 space-y-4">
              <div className="w-12 h-12 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center mx-auto">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-800">No matching blood units found</h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto mt-1">
                  Try broadening your search filters or raise an emergency blood request to broadcast an alert to compatible donors.
                </p>
              </div>
              <button
                onClick={() => setActivePage('emergency-request')}
                className="px-5 py-2.5 bg-rose-600 text-white text-xs font-bold rounded-xl shadow-md hover:bg-rose-700 transition-colors"
              >
                Raise Emergency Request Now
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredItems.map((item) => {
                const isCritical = item.units <= 2;
                const isLow = item.units <= item.minThreshold && !isCritical;

                return (
                  <div
                    key={item.id}
                    className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                  >
                    <div>
                      {/* Top Row: Blood Group & Status */}
                      <div className="flex items-start justify-between gap-2 mb-3">
                        <div className="flex items-center gap-2.5">
                          <span className="w-12 h-12 rounded-xl bg-gradient-to-br from-rose-500 to-rose-700 text-white font-black text-lg flex items-center justify-center shadow-md shadow-rose-200">
                            {item.bloodGroup}
                          </span>
                          <div>
                            <span className="text-xs font-extrabold text-slate-900 block leading-tight">
                              {item.componentType}
                            </span>
                            <span className="text-[11px] text-slate-400">
                              Updated {new Date(item.lastRestockedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                        </div>

                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold border ${
                          isCritical
                            ? 'bg-rose-100 text-rose-800 border-rose-200 animate-pulse'
                            : isLow
                            ? 'bg-amber-100 text-amber-800 border-amber-200'
                            : 'bg-emerald-100 text-emerald-800 border-emerald-200'
                        }`}>
                          {isCritical ? 'Critical Shortage' : isLow ? 'Low Stock' : 'Adequate Supply'}
                        </span>
                      </div>

                      {/* Hospital & Location */}
                      <div className="space-y-1.5 my-4 pt-3 border-t border-slate-100 text-xs">
                        <div className="flex items-center gap-1.5 font-bold text-slate-800">
                          <Building2 className="w-4 h-4 text-rose-500 shrink-0" />
                          <span className="truncate">{item.hospitalName}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-slate-500">
                          <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span>{item.city}, {item.state || 'Maharashtra'}</span>
                        </div>
                        {item.contactPhone && (
                          <div className="flex items-center gap-1.5 text-slate-500">
                            <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span>{item.contactPhone}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Stock Units & Request Action */}
                    <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-slate-400 block">Available</span>
                        <span className="text-xl font-black text-slate-900 leading-none">
                          {item.units} <span className="text-xs font-medium text-slate-500">Units</span>
                        </span>
                      </div>

                      <button
                        onClick={() => {
                          if (onSelectForRequest) {
                            onSelectForRequest({
                              bloodGroup: item.bloodGroup,
                              hospitalName: item.hospitalName,
                              city: item.city
                            });
                          }
                          setActivePage('emergency-request');
                        }}
                        className="px-3.5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 hover:scale-105"
                      >
                        <span>Request Blood</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
