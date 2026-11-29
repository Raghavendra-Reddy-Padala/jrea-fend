import React, { useEffect, useState } from 'react';
import { api } from '../api/client';
import { ShieldAlert, AlertTriangle, Users, RefreshCw } from 'lucide-react';

export const Admin: React.FC = () => {
  const [data, setData] = useState<{ tenants: any[]; errorLogs: any[] }>({ tenants: [], errorLogs: [] });
  const [loading, setLoading] = useState(true);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const res = await api.getAdminData();
      setData(res);
    } catch (e: any) {
      alert(`Admin fetch failed: ${e.message}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <ShieldAlert className="w-6 h-6 text-amber-400" />
            <span>Agency Admin Dashboard</span>
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Overview of all client tenants, active Instagram connections, and runtime error logs.
          </p>
        </div>
        <button
          onClick={fetchAdminData}
          className="p-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-400 hover:text-white rounded-xl transition"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Tenants Table */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4 shadow-xl">
        <h2 className="text-sm font-semibold text-white flex items-center gap-2">
          <Users className="w-4 h-4 text-purple-400" />
          <span>Registered Tenants ({data.tenants.length})</span>
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-950/70 border-b border-zinc-800 text-zinc-400 uppercase text-[10px]">
              <tr>
                <th className="py-3 px-3">Tenant Name</th>
                <th className="py-3 px-3">Email</th>
                <th className="py-3 px-3">Role</th>
                <th className="py-3 px-3">Instagram Status</th>
                <th className="py-3 px-3">IG Username</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60">
              {data.tenants.map((t: any) => (
                <tr key={t.id} className="hover:bg-zinc-800/30">
                  <td className="py-3 px-3 font-semibold text-zinc-200">{t.name}</td>
                  <td className="py-3 px-3 text-zinc-400">{t.email}</td>
                  <td className="py-3 px-3 capitalize font-mono text-purple-400">{t.role}</td>
                  <td className="py-3 px-3">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                        t.instagram?.status === 'connected'
                          ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                          : 'bg-zinc-800 text-zinc-400'
                      }`}
                    >
                      {t.instagram?.status || 'disconnected'}
                    </span>
                  </td>
                  <td className="py-3 px-3 font-mono text-zinc-300">
                    {t.instagram?.username ? `@${t.instagram.username}` : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Error Logs Table */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4 shadow-xl">
        <h2 className="text-sm font-semibold text-rose-400 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4" />
          <span>Recent Error Logs (Last 50)</span>
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-zinc-950/70 border-b border-zinc-800 text-zinc-400 uppercase text-[10px]">
              <tr>
                <th className="py-3 px-3">Time</th>
                <th className="py-3 px-3">Tenant ID</th>
                <th className="py-3 px-3">Type</th>
                <th className="py-3 px-3">Message</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60 text-[11px]">
              {data.errorLogs.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-zinc-500 font-sans">
                    No errors recorded. System healthy.
                  </td>
                </tr>
              ) : (
                data.errorLogs.map((log: any) => (
                  <tr key={log.id} className="hover:bg-zinc-800/30">
                    <td className="py-2.5 px-3 text-zinc-500">
                      {log.time?.toDate ? new Date(log.time.toDate()).toLocaleString() : 'Recent'}
                    </td>
                    <td className="py-2.5 px-3 text-zinc-400">{log.tenantId}</td>
                    <td className="py-2.5 px-3 text-rose-400 font-bold">{log.type}</td>
                    <td className="py-2.5 px-3 text-zinc-300 max-w-md truncate">{log.message}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
