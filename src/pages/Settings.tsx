import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../api/client';
import { User, Shield, Unlink, Trash2, CheckCircle2 } from 'lucide-react';

export const Settings: React.FC = () => {
  const { tenant, igAccount, refreshTenantStatus, logout } = useAuth();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);

  const handleDisconnect = async () => {
    if (!window.confirm('Disconnect Instagram account? Active automations will stop.')) return;
    setLoading(true);
    try {
      await api.disconnectInstagram();
      await refreshTenantStatus();
      setSuccess('Instagram account disconnected.');
    } catch (e: any) {
      alert(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">Settings</h1>
        <p className="text-sm text-zinc-400 mt-1">Manage your account and integration preferences.</p>
      </div>

      {success && (
        <div className="p-4 bg-emerald-950/40 border border-emerald-800 rounded-xl text-xs text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>{success}</span>
        </div>
      )}

      {/* Account Info */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4">
        <h2 className="text-sm font-semibold text-white flex items-center gap-2">
          <User className="w-4 h-4 text-purple-400" />
          <span>Tenant Profile</span>
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800">
            <span className="text-zinc-500 block text-[10px]">ORGANIZATION / NAME</span>
            <span className="font-semibold text-zinc-200">{tenant?.name || 'Client'}</span>
          </div>
          <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800">
            <span className="text-zinc-500 block text-[10px]">EMAIL ADDRESS</span>
            <span className="font-semibold text-zinc-200">{tenant?.email}</span>
          </div>
          <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800">
            <span className="text-zinc-500 block text-[10px]">TENANT ID</span>
            <span className="font-mono text-zinc-300">{tenant?.id}</span>
          </div>
          <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800">
            <span className="text-zinc-500 block text-[10px]">ROLE</span>
            <span className="capitalize text-purple-400 font-semibold">{tenant?.role}</span>
          </div>
        </div>
      </div>

      {/* Connected Account Management */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4">
        <h2 className="text-sm font-semibold text-white flex items-center gap-2">
          <Shield className="w-4 h-4 text-purple-400" />
          <span>Instagram Integration</span>
        </h2>

        {igAccount && igAccount.status === 'connected' ? (
          <div className="flex items-center justify-between p-4 bg-zinc-950 rounded-xl border border-zinc-800">
            <div>
              <p className="text-xs font-semibold text-zinc-200">Connected as @{igAccount.username}</p>
              <p className="text-[11px] text-zinc-500">IG User ID: {igAccount.igUserId}</p>
            </div>
            <button
              onClick={handleDisconnect}
              disabled={loading}
              className="px-3.5 py-1.5 bg-rose-950/40 hover:bg-rose-900/50 text-rose-300 border border-rose-800 text-xs font-medium rounded-lg transition flex items-center gap-1.5"
            >
              <Unlink className="w-3.5 h-3.5" />
              <span>Disconnect Instagram</span>
            </button>
          </div>
        ) : (
          <p className="text-xs text-zinc-400">No Instagram account currently linked.</p>
        )}
      </div>

      {/* Danger Zone */}
      <div className="bg-zinc-900 border border-rose-950/60 rounded-2xl p-6 space-y-4">
        <h2 className="text-sm font-semibold text-rose-400 flex items-center gap-2">
          <Trash2 className="w-4 h-4" />
          <span>Danger Zone</span>
        </h2>
        <p className="text-xs text-zinc-400">
          Permanently delete your account and all associated rules, leads, and integration tokens.
        </p>
        <button
          onClick={() => alert('Please contact agency support to delete your tenant account.')}
          className="px-4 py-2 bg-rose-950 hover:bg-rose-900 text-rose-300 border border-rose-800 text-xs font-medium rounded-xl transition"
        >
          Request Account Deletion
        </button>
      </div>
    </div>
  );
};
