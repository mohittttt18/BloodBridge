import React, { useState } from 'react';
import { Droplet, CheckCircle, ArrowRight, Info } from 'lucide-react';

const COMPATIBILITY_DATA = {
  'O-': { canGiveTo: ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'], canReceiveFrom: ['O-'], title: 'Universal Donor' },
  'O+': { canGiveTo: ['O+', 'A+', 'B+', 'AB+'], canReceiveFrom: ['O+', 'O-'], title: 'Common Red Cell Donor' },
  'A-': { canGiveTo: ['A-', 'A+', 'AB-', 'AB+'], canReceiveFrom: ['A-', 'O-'], title: 'Rare Negative Group' },
  'A+': { canGiveTo: ['A+', 'AB+'], canReceiveFrom: ['A+', 'A-', 'O+', 'O-'], title: 'Second Most Common' },
  'B-': { canGiveTo: ['B-', 'B+', 'AB-', 'AB+'], canReceiveFrom: ['B-', 'O-'], title: 'Rare Negative Group' },
  'B+': { canGiveTo: ['B+', 'AB+'], canReceiveFrom: ['B+', 'B-', 'O+', 'O-'], title: 'Common Group' },
  'AB-': { canGiveTo: ['AB-', 'AB+'], canReceiveFrom: ['AB-', 'A-', 'B-', 'O-'], title: 'Rarest Blood Group (<1%)' },
  'AB+': { canGiveTo: ['AB+'], canReceiveFrom: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'], title: 'Universal Recipient' }
};

export default function BloodCompatibilityCard() {
  const [selectedGroup, setSelectedGroup] = useState('O-');
  const bloodGroups = ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'];
  const activeData = COMPATIBILITY_DATA[selectedGroup];

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-6">
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-600">
            <Droplet className="w-5 h-5 fill-rose-500" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-lg">Intelligent Blood Compatibility Matrix</h3>
            <p className="text-xs text-slate-500">Select aMaharashtra blood type to explore universal giving & receiving rules</p>
          </div>
        </div>
        <span className="hidden sm:inline-flex text-xs px-3 py-1 bg-slate-100 text-slate-700 font-medium rounded-full">
          ABO & Rh immuno-hematology
        </span>
      </div>

      {/* Blood Group Selectors */}
      <div className="grid grid-cols-4 sm:grid-cols-8 gap-2 mb-6">
        {bloodGroups.map(bg => (
          <button
            key={bg}
            onClick={() => setSelectedGroup(bg)}
            className={`py-2.5 px-2 rounded-xl text-center font-bold text-sm transition-all ${
              selectedGroup === bg
                ? 'bg-rose-600 text-white shadow-md shadow-rose-200 scale-105 ring-2 ring-rose-400 ring-offset-2'
                : 'bg-slate-50 text-slate-700 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            {bg}
          </button>
        ))}
      </div>

      {/* Detailed Match View */}
      <div className="bg-gradient-to-br from-slate-50 to-rose-50/40 rounded-xl p-5 border border-slate-100">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <span className="text-2xl font-black text-rose-600">{selectedGroup}</span>
            <span className="text-sm font-semibold text-slate-800">({activeData.title})</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Can Donate To */}
          <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 uppercase tracking-wider mb-3">
              <CheckCircle className="w-4 h-4 text-emerald-500" />
              Can Donate Red Blood Cells To:
            </div>
            <div className="flex flex-wrap gap-1.5">
              {activeData.canGiveTo.map(bg => (
                <span
                  key={bg}
                  className="px-3 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold rounded-lg"
                >
                  {bg}
                </span>
              ))}
            </div>
          </div>

          {/* Can Receive From */}
          <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200">
            <div className="flex items-center gap-2 text-xs font-bold text-indigo-700 uppercase tracking-wider mb-3">
              <Droplet className="w-4 h-4 text-indigo-500" />
              Can Safely Receive From:
            </div>
            <div className="flex flex-wrap gap-1.5">
              {activeData.canReceiveFrom.map(bg => (
                <span
                  key={bg}
                  className="px-3 py-1 bg-indigo-50 text-indigo-800 border border-indigo-200 text-xs font-bold rounded-lg"
                >
                  {bg}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
