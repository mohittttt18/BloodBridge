import React, { useState } from 'react';
import { MapPin, Building2, Droplet, Phone, Navigation, ShieldCheck } from 'lucide-react';

export default function MapView({ hospitals = [], onSelectHospital, selectedBloodGroup = 'All' }) {
  const [activeCity, setActiveCity] = useState('All');
  const [selectedHosp, setSelectedHosp] = useState(null);

  const cityList = ['All', 'Mira Road', 'Bhayandar East', 'Bhayandar West'];

  const filteredHospitals = hospitals.filter(h => {
    if (activeCity !== 'All' && h.city !== activeCity) return false;
    return true;
  });

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Map Control Header */}
      <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3 bg-slate-50/70">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-rose-100 text-rose-600 flex items-center justify-center">
            <Navigation className="w-4 h-4" />
          </div>
          <div>
            <h4 className="font-bold text-slate-900 text-sm">Mira Bhayandar Hospital & Blood Bank Radar</h4>
            <p className="text-xs text-slate-500">Live geographic distribution of medical blood stocks & trauma units in Mira Bhayandar</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 bg-white p-1 rounded-xl border border-slate-200 text-xs">
          <span className="text-slate-400 font-semibold px-2">Zone Filter:</span>
          {cityList.map(c => (
            <button
              key={c}
              onClick={() => setActiveCity(c)}
              className={`px-3 py-1 rounded-lg font-bold transition-colors ${
                activeCity === c
                  ? 'bg-rose-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Visual Simulated Map Canvas */}
      <div className="relative bg-slate-900 h-80 sm:h-96 w-full overflow-hidden p-6 select-none flex items-center justify-center">
        {/* Radar concentric rings */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20">
          <div className="w-[500px] h-[500px] rounded-full border border-rose-500/40 animate-ping-slow" />
          <div className="absolute w-[400px] h-[400px] rounded-full border border-slate-600" />
          <div className="absolute w-[250px] h-[250px] rounded-full border border-slate-600" />
          <div className="absolute w-[100px] h-[100px] rounded-full border border-rose-500/60" />
          {/* Crosshairs */}
          <div className="absolute w-full h-[1px] bg-slate-800" />
          <div className="absolute h-full w-[1px] bg-slate-800" />
        </div>

        {/* City Zone Labels */}
        <div className="absolute top-4 left-6 text-[11px] font-bold text-slate-400 uppercase tracking-widest">
          Zone: Mira Road (East / Station)
        </div>
        <div className="absolute bottom-4 left-6 text-[11px] font-bold text-slate-400 uppercase tracking-widest">
          Zone: Bhayandar (West / Tembha)
        </div>
        <div className="absolute top-4 right-6 text-[11px] font-bold text-slate-400 uppercase tracking-widest">
          Zone: Bhayandar (East / Goddev)
        </div>

        {/* Hospital Interactive Markers */}
        <div className="relative z-10 w-full max-w-2xl h-full flex flex-wrap items-center justify-around">
          {filteredHospitals.map((hosp, idx) => {
            const isSelected = selectedHosp?.id === hosp.id;
            return (
              <div
                key={hosp.id || idx}
                onClick={() => {
                  setSelectedHosp(hosp);
                  if (onSelectHospital) onSelectHospital(hosp);
                }}
                className="cursor-pointer group flex flex-col items-center transition-transform hover:scale-110"
              >
                {/* Pulsing Pin */}
                <div className="relative flex items-center justify-center">
                  <span className="animate-ping absolute inline-flex h-8 w-8 rounded-full bg-rose-400 opacity-60"></span>
                  <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shadow-lg transition-all ${
                    isSelected ? 'bg-rose-500 text-white ring-4 ring-rose-300' : 'bg-slate-800 text-rose-400 border border-rose-500/50 group-hover:bg-rose-600 group-hover:text-white'
                  }`}>
                    <Building2 className="w-5 h-5" />
                  </div>
                  <span className="absolute -top-1 -right-1 px-1.5 py-0.2 bg-emerald-500 text-white text-[9px] font-bold rounded-full">
                    Live
                  </span>
                </div>

                {/* Pin Label */}
                <div className="mt-2 text-center bg-slate-950/80 backdrop-blur-md px-2.5 py-1 rounded-lg border border-slate-800 text-white shadow-md">
                  <p className="text-xs font-bold leading-tight truncate max-w-[130px]">{hosp.name || hosp.hospitalName}</p>
                  <p className="text-[10px] text-rose-400 flex items-center justify-center gap-1">
                    <MapPin className="w-2.5 h-2.5" />
                    {hosp.city || 'Maharashtra'}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Selected Hospital Overlay Card */}
        {selectedHosp && (
          <div className="absolute bottom-4 right-4 max-w-xs bg-white rounded-xl shadow-2xl p-3.5 border border-slate-200 z-20 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-start justify-between gap-2 mb-1.5">
              <span className="font-bold text-slate-900 text-xs">{selectedHosp.name || selectedHosp.hospitalName}</span>
              <button onClick={() => setSelectedHosp(null)} className="text-slate-400 hover:text-slate-600 text-xs font-bold">×</button>
            </div>
            <p className="text-[11px] text-slate-600 flex items-center gap-1 mb-2">
              <MapPin className="w-3 h-3 text-rose-500 shrink-0" />
              {selectedHosp.address || selectedHosp.city}
            </p>
            <div className="flex items-center justify-between text-[10px] bg-slate-50 p-2 rounded-lg border border-slate-100 mb-2">
              <span className="text-slate-500">Contact Desk:</span>
              <span className="font-bold text-slate-800">{selectedHosp.phone || selectedHosp.contactPhone || '+1 (555) 000-0000'}</span>
            </div>
            <button
              onClick={() => {
                if (onSelectHospital) onSelectHospital(selectedHosp);
              }}
              className="w-full py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-bold rounded-lg transition-colors"
            >
              View Available Blood Stock
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
