import React, { useState } from 'react';
import { ShieldAlert, Zap, AlertTriangle, Info, ChevronDown, ChevronUp } from 'lucide-react';

export default function LiveRequestBadge({ score = 50, tier = 'Medium', factors = {}, rationale = [] }) {
  const [showDetails, setShowDetails] = useState(false);

  let badgeColor = 'bg-blue-100 text-blue-800 border-blue-200';
  let dotColor = 'bg-blue-500';
  let icon = <Info className="w-3.5 h-3.5" />;
  let label = tier || 'Standard';

  if (score >= 85) {
    badgeColor = 'bg-rose-100 text-rose-800 border-rose-300';
    dotColor = 'bg-rose-600 animate-ping';
    icon = <ShieldAlert className="w-3.5 h-3.5 text-rose-600" />;
    label = 'Critical Priority';
  } else if (score >= 65) {
    badgeColor = 'bg-amber-100 text-amber-800 border-amber-300';
    dotColor = 'bg-amber-500';
    icon = <Zap className="w-3.5 h-3.5 text-amber-600" />;
    label = 'High Priority';
  } else if (score >= 40) {
    badgeColor = 'bg-yellow-100 text-yellow-800 border-yellow-200';
    dotColor = 'bg-yellow-500';
    icon = <AlertTriangle className="w-3.5 h-3.5 text-yellow-600" />;
    label = 'Moderate';
  }

  return (
    <div className="relative inline-block text-left">
      <button
        onClick={() => setShowDetails(!showDetails)}
        type="button"
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border shadow-sm transition-all hover:scale-105 ${badgeColor}`}
        title="Click to view AI Triage Score Factors"
      >
        <span className="relative flex h-2 w-2">
          <span className={`absolute inline-flex h-full w-full rounded-full opacity-75 ${dotColor}`} />
          <span className={`relative inline-flex rounded-full h-2 w-2 ${score >= 85 ? 'bg-rose-600' : 'bg-current'}`} />
        </span>
        {icon}
        <span>AI Score: {score}/100</span>
        <span className="opacity-60 text-[10px]">({label})</span>
        {showDetails ? <ChevronUp className="w-3 h-3 ml-0.5" /> : <ChevronDown className="w-3 h-3 ml-0.5" />}
      </button>

      {showDetails && (
        <div className="absolute z-50 mt-2 w-72 p-3 bg-white rounded-xl shadow-xl border border-slate-200 text-xs text-slate-700 right-0 sm:left-0 sm:right-auto animate-in fade-in zoom-in-95 duration-150">
          <div className="flex items-center justify-between border-b pb-2 mb-2 font-bold text-slate-900">
            <span className="flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-rose-500" />
              AI Triage Explainability
            </span>
            <span className="px-2 py-0.5 rounded bg-rose-50 text-rose-700 font-bold">
              {score} pts
            </span>
          </div>

          <div className="space-y-1.5 mb-2 text-[11px]">
            {rationale && rationale.length > 0 ? (
              rationale.map((r, i) => (
                <div key={i} className="flex items-start gap-1.5">
                  <span className="text-rose-500 font-bold">•</span>
                  <span>{r}</span>
                </div>
              ))
            ) : (
              <p className="text-slate-500 italic">Score calculated from clinical severity, required delivery time, and blood rarity.</p>
            )}
          </div>

          {factors && Object.keys(factors).length > 0 && (
            <div className="grid grid-cols-2 gap-1.5 pt-2 border-t border-slate-100 text-[10px] text-slate-500">
              <div>Urgency: +{factors.urgencyBase || 0}</div>
              <div>Scarcity: +{factors.bloodRarity || 0}</div>
              <div>Time Window: +{factors.timeCriticality || 0}</div>
              <div>Volume: +{factors.volumeDemand || 0}</div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
