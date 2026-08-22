import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { api } from '../../services/api';
import StatCard from '../../components/StatCard';
import { 
  Shield, 
  Users, 
  Building2, 
  Droplet, 
  ShieldAlert, 
  Search, 
  Trash2, 
  Power, 
  Activity, 
  Filter,
  CheckCircle,
  AlertTriangle,
  RotateCw
} from 'lucide-react';

export default function AdminDashboard({ setActivePage }) {
  const { user } = useAuth();
  const { triggerToast } = useNotifications();

  const [summary, setSummary] = useState(null);
  const [usersList, setUsersList] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      const [sumRes, usersRes] = await Promise.all([
        api.admin.getSummary(),
        api.admin.getUsers()
      ]);
      setSummary(sumRes);
      setUsersList(usersRes.users || []);
    } catch (err) {
      console.error('Failed to load admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async (targetUser) => {
    try {
      const newStatus = !targetUser.isActive;
      await api.admin.toggleUserStatus(targetUser.id, newStatus);
      setUsersList(prev =>
        prev.map(u => (u.id === targetUser.id ? { ...u, isActive: newStatus } : u))
      );
      triggerToast({
        title: 'User Status Updated',
        message: `${targetUser.name} is now ${newStatus ? 'Active' : 'Suspended'}`
      });
    } catch (err) {
      alert('Action failed: ' + (err.data?.message || err.message));
    }
  };

  const handleDeleteUser = async (targetUser) => {
    if (!window.confirm(`Are you sure you want to permanently delete user: ${targetUser.name}?`)) return;
    try {
      await api.admin.deleteUser(targetUser.id);
      setUsersList(prev => prev.filter(u => u.id !== targetUser.id));
      triggerToast({
        title: 'User Deleted',
        message: `${targetUser.name} removed from platform`
      });
    } catch (err) {
      alert('Delete failed: ' + (err.data?.message || err.message));
    }
  };

  const filteredUsers = usersList.filter(u => {
    if (roleFilter !== 'All' && u.role !== roleFilter.toLowerCase()) return false;
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      (u.name && u.name.toLowerCase().includes(q)) ||
      (u.email && u.email.toLowerCase().includes(q)) ||
      (u.city && u.city.toLowerCase().includes(q)) ||
      (u.role && u.role.toLowerCase().includes(q))
    );
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Admin Header Banner */}
      <div className="bg-gradient-to-r from-purple-900 via-slate-900 to-slate-950 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 border border-purple-800/40">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-purple-600/30 border border-purple-500/50 flex items-center justify-center text-purple-300 shadow-inner">
            <Shield className="w-8 h-8" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl sm:text-3xl font-black">{user?.name}</h1>
              <span className="px-2.5 py-0.5 rounded-full bg-purple-500/20 border border-purple-400/40 text-purple-200 text-xs font-extrabold uppercase">
                Chief Administrator
              </span>
            </div>
            <p className="text-xs sm:text-sm text-purple-200 mt-1">
              Global Platform Oversight • User Governance • System Audit Engine
            </p>
          </div>
        </div>

        <button
          onClick={fetchAdminData}
          className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-2 shadow-xs"
        >
          <RotateCw className="w-4 h-4" />
          <span>Refresh System Data</span>
        </button>
      </div>

      {/* Platform Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          title="Total Registered Accounts"
          value={summary?.stats?.totalUsers || usersList.length}
          subtitle="Donors, Hospitals & Patients"
          icon={Users}
          color="purple"
        />
        <StatCard
          title="Active Blood Hospitals"
          value={summary?.stats?.totalHospitals || 3}
          subtitle="Trauma centers & blood banks"
          icon={Building2}
          color="blue"
        />
        <StatCard
          title="Total Lifetime Requests"
          value={summary?.stats?.totalRequests || 5}
          subtitle="AI triage pipeline processed"
          icon={ShieldAlert}
          color="rose"
        />
        <StatCard
          title="Total Inventory Nodes"
          value={summary?.stats?.totalInventoryItems || 24}
          subtitle="Real-time stock partitions"
          icon={Droplet}
          color="emerald"
        />
      </div>

      {/* User Management Section */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <Users className="w-5 h-5 text-purple-600" />
              <span>Platform User Directory & Role Control</span>
            </h2>
            <p className="text-xs text-slate-500">Manage user access privileges, account statuses, and profiles.</p>
          </div>

          {/* Search & Filter Toolbar */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search user, email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>

            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:outline-none"
            >
              <option value="All">All Roles</option>
              <option value="donor">Donors</option>
              <option value="hospital">Hospitals</option>
              <option value="patient">Patients</option>
              <option value="admin">Admins</option>
            </select>
          </div>
        </div>

        {/* Users Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-500 uppercase font-bold border-y border-slate-200">
              <tr>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Blood Type / Specs</th>
                <th className="px-4 py-3">Location</th>
                <th className="px-4 py-3">Account Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredUsers.map(u => (
                <tr key={u.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="px-4 py-3">
                    <div className="font-bold text-slate-900">{u.name}</div>
                    <div className="text-[11px] text-slate-400">{u.email}</div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                      u.role === 'admin' ? 'bg-purple-100 text-purple-800' :
                      u.role === 'hospital' ? 'bg-blue-100 text-blue-800' :
                      u.role === 'donor' ? 'bg-emerald-100 text-emerald-800' :
                      'bg-rose-100 text-rose-800'
                    }`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-semibold text-slate-700">
                    {u.bloodGroup ? (
                      <span className="font-black text-rose-600">{u.bloodGroup}</span>
                    ) : u.hospitalType ? (
                      <span>{u.hospitalType}</span>
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {u.city || 'Maharashtra'}, {u.state || 'Maharashtra'}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      u.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                    }`}>
                      {u.isActive ? '● Active' : '○ Suspended'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right space-x-1">
                    {u.id !== user?.id && (
                      <>
                        <button
                          onClick={() => handleToggleStatus(u)}
                          className={`p-1.5 rounded-lg border transition-colors ${
                            u.isActive ? 'hover:bg-amber-50 text-amber-600 border-amber-200' : 'hover:bg-emerald-50 text-emerald-600 border-emerald-200'
                          }`}
                          title={u.isActive ? 'Suspend User' : 'Activate User'}
                        >
                          <Power className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteUser(u)}
                          className="p-1.5 rounded-lg border border-rose-200 hover:bg-rose-50 text-rose-600 transition-colors"
                          title="Delete User"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* System Audit Logs Section */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-indigo-600" />
            <h3 className="font-black text-slate-900 text-base">Real-Time Platform Audit Stream</h3>
          </div>
          <span className="text-xs text-slate-400">Chronological Event Stream</span>
        </div>

        <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 text-xs">
          {summary?.recentLogs && summary.recentLogs.length > 0 ? (
            summary.recentLogs.map((log) => (
              <div key={log.id} className="py-2.5 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="w-2 h-2 rounded-full bg-purple-500 shrink-0" />
                  <div>
                    <p className="font-bold text-slate-800">{log.description}</p>
                    <span className="text-[10px] text-slate-400">
                      Actor: {log.actorName} ({log.actorRole}) • Event: {log.action}
                    </span>
                  </div>
                </div>
                <span className="text-[10px] text-slate-400 shrink-0">
                  {new Date(log.createdAt).toLocaleTimeString()}
                </span>
              </div>
            ))
          ) : (
            <p className="text-slate-400 py-4 text-center">No recent audit logs available</p>
          )}
        </div>
      </div>
    </div>
  );
}
