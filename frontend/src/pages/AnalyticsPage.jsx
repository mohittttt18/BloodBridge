import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import StatCard from '../components/StatCard';
import { 
  BarChart2, 
  TrendingUp, 
  AlertTriangle, 
  Droplet, 
  Award, 
  Clock, 
  Calendar, 
  Activity,
  ShieldAlert
} from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export default function AnalyticsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const res = await api.analytics.getOverview();
      setData(res);
    } catch (err) {
      console.error('Failed to load analytics:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !data) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center text-slate-400">
        <BarChart2 className="w-10 h-10 mx-auto mb-2 text-rose-500 animate-pulse" />
        <p className="text-sm font-semibold">Generating predictive intelligence models...</p>
      </div>
    );
  }

  // 1. Monthly Trends Chart Data
  const monthlyData = {
    labels: data.monthlyTrend.map(m => m.month),
    datasets: [
      {
        label: 'Donations Completed',
        data: data.monthlyTrend.map(m => m.donations),
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        fill: true,
        tension: 0.35,
        pointBackgroundColor: '#10b981'
      },
      {
        label: 'Emergency Requests',
        data: data.monthlyTrend.map(m => m.requests),
        borderColor: '#e11d48',
        backgroundColor: 'rgba(225, 29, 72, 0.1)',
        fill: true,
        tension: 0.35,
        pointBackgroundColor: '#e11d48'
      }
    ]
  };

  // 2. Supply vs Demand by Blood Group
  const bloodGroups = Object.keys(data.stockDistribution || {});
  const supplyDemandData = {
    labels: bloodGroups,
    datasets: [
      {
        label: 'Current Units in Stock',
        data: bloodGroups.map(bg => data.stockDistribution[bg] || 0),
        backgroundColor: '#3b82f6',
        borderRadius: 8
      },
      {
        label: 'Active Demand Units',
        data: bloodGroups.map(bg => data.demandDistribution[bg] || 0),
        backgroundColor: '#f43f5e',
        borderRadius: 8
      }
    ]
  };

  // 3. Urgency Breakdown Doughnut
  const urgencyLabels = Object.keys(data.urgencyBreakdown || {});
  const urgencyData = {
    labels: urgencyLabels,
    datasets: [
      {
        data: urgencyLabels.map(u => data.urgencyBreakdown[u] || 0),
        backgroundColor: ['#e11d48', '#f59e0b', '#eab308', '#3b82f6'],
        borderWidth: 2,
        borderColor: '#ffffff'
      }
    ]
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="border-b border-slate-200 pb-6">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold">
            <TrendingUp className="w-4 h-4" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Predictive Analytics & Inventory Intelligence
          </h1>
        </div>
        <p className="text-xs sm:text-sm text-slate-500">
          Machine-assisted forecasting for blood demand, seasonal depletion projections, and emergency triage volume.
        </p>
      </div>

      {/* Critical Shortage Warnings */}
      {data.shortageAlerts && data.shortageAlerts.length > 0 && (
        <div className="bg-rose-50 border border-rose-200 rounded-3xl p-5 sm:p-6 space-y-3">
          <div className="flex items-center gap-2 text-rose-800 font-extrabold text-sm">
            <ShieldAlert className="w-5 h-5 text-rose-600 animate-pulse" />
            <span>Active Blood Shortage & Depletion Warnings</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {data.shortageAlerts.map(alert => (
              <div key={alert.bloodGroup} className="bg-white p-3.5 rounded-2xl border border-rose-200 shadow-xs flex justify-between items-center">
                <div>
                  <span className="text-lg font-black text-rose-600 mr-2">{alert.bloodGroup}</span>
                  <span className="text-xs font-bold text-slate-800">Only {alert.currentUnits} units remaining</span>
                  <p className="text-[11px] text-slate-500 mt-0.5">{alert.urgency}</p>
                </div>
                <span className="px-2 py-1 bg-rose-100 text-rose-800 font-black text-[10px] rounded-lg">
                  {alert.estimatedDaysLeft}d supply
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          title="Total Transfusions Completed"
          value={data.metrics?.completedRequestsCount || 0}
          subtitle="Direct emergency fulfillment"
          icon={Award}
          color="emerald"
        />
        <StatCard
          title="Lives Saved Estimate"
          value={(data.metrics?.estimatedLivesSaved || 0).toLocaleString()}
          subtitle="Impact calculation algorithm"
          icon={Droplet}
          color="rose"
        />
        <StatCard
          title="Active Emergency Cases"
          value={data.metrics?.activeRequestsCount || 0}
          subtitle="Currently in transit / triage"
          icon={ShieldAlert}
          color="amber"
        />
        <StatCard
          title="Fulfillment Rate"
          value="96.4%"
          subtitle="Hospital request resolution"
          icon={TrendingUp}
          color="blue"
        />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Trend Line Chart */}
        <div className="lg:col-span-8 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-extrabold text-slate-900 text-base">Donation Volume vs. Emergency Demand</h3>
              <p className="text-xs text-slate-500">6-month longitudinal tracking</p>
            </div>
            <span className="text-xs font-bold px-2.5 py-1 bg-slate-100 rounded-lg text-slate-700">
              Monthly
            </span>
          </div>

          <div className="h-72">
            <Line
              data={monthlyData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { position: 'top', labels: { boxWidth: 12, font: { size: 11 } } } },
                scales: { y: { beginAtZero: true, grid: { color: '#f1f5f9' } }, x: { grid: { display: false } } }
              }}
            />
          </div>
        </div>

        {/* Urgency Doughnut */}
        <div className="lg:col-span-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <div>
            <h3 className="font-extrabold text-slate-900 text-base">Triage Urgency Mix</h3>
            <p className="text-xs text-slate-500">Breakdown by emergency level</p>
          </div>

          <div className="h-64 flex items-center justify-center">
            <Doughnut
              data={urgencyData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 11 } } } }
              }}
            />
          </div>
        </div>

        {/* Supply vs Demand Bar Chart */}
        <div className="lg:col-span-12 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-extrabold text-slate-900 text-base">Blood Group Supply vs. Active Demand</h3>
              <p className="text-xs text-slate-500">Real-time units comparison per blood type</p>
            </div>
          </div>

          <div className="h-72">
            <Bar
              data={supplyDemandData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { position: 'top', labels: { boxWidth: 12, font: { size: 11 } } } },
                scales: { y: { beginAtZero: true, grid: { color: '#f1f5f9' } }, x: { grid: { display: false } } }
              }}
            />
          </div>
        </div>
      </div>

      {/* Depletion Forecast Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden p-6 space-y-4">
        <div>
          <h3 className="font-extrabold text-slate-900 text-base">Predictive Stock Depletion Forecast</h3>
          <p className="text-xs text-slate-500">Estimated days of supply remaining based on 14-day average consumption burn rates.</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-500 uppercase font-bold border-y border-slate-200">
              <tr>
                <th className="px-4 py-3">Blood Group</th>
                <th className="px-4 py-3">Units in Stock</th>
                <th className="px-4 py-3">Daily Consumption</th>
                <th className="px-4 py-3">Estimated Days Remaining</th>
                <th className="px-4 py-3">Depletion Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {bloodGroups.map(bg => {
                const info = data.daysOfSupplyRemaining?.[bg] || { stock: 0, dailyBurnRate: 1, estimatedDaysLeft: 0, status: 'Healthy' };
                const isCritical = info.status === 'Critical Deficit';
                const isVuln = info.status === 'Vulnerable';

                return (
                  <tr key={bg} className="hover:bg-slate-50/80">
                    <td className="px-4 py-3 font-extrabold text-slate-900 text-sm">{bg}</td>
                    <td className="px-4 py-3 font-bold text-slate-800">{info.stock} units</td>
                    <td className="px-4 py-3 text-slate-500">{info.dailyBurnRate} units/day</td>
                    <td className="px-4 py-3 font-bold text-slate-900">{info.estimatedDaysLeft} Days</td>
                    <td className="px-4 py-3">
                      <span className={`px-2.5 py-1 rounded-full font-bold text-[10px] border ${
                        isCritical
                          ? 'bg-rose-100 text-rose-800 border-rose-200'
                          : isVuln
                          ? 'bg-amber-100 text-amber-800 border-amber-200'
                          : 'bg-emerald-100 text-emerald-800 border-emerald-200'
                      }`}>
                        {info.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
