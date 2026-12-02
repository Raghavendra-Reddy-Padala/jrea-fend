import React, { useEffect, useState } from 'react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  Search,
  RotateCcw,
  Trash2,
  Server,
  Clock,
  Info,
  XCircle,
  Zap,
} from 'lucide-react';

type TabType = 'activity' | 'errors' | 'failed_jobs';

export const Logs: React.FC = () => {
  const { igAccount } = useAuth();
  const [activeTab, setActiveTab] = useState<TabType>('activity');
  const [data, setData] = useState<Awaited<ReturnType<typeof api.getLogs>> | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [banner, setBanner] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [autoRefresh, setAutoRefresh] = useState(false);

  const fetchLogs = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await api.getLogs();
      setData(res);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch system logs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  useEffect(() => {
    if (!autoRefresh) return;
    const timer = setInterval(() => fetchLogs(true), 8000);
    return () => clearInterval(timer);
  }, [autoRefresh]);

  const handleScanComments = async () => {
    setActionLoading('scan');
    setBanner(null);
    setError(null);
    try {
      const res = await api.scanMissedComments();
      setBanner(res.message);
      await fetchLogs(true);
    } catch (err: any) {
      setError(err.message || 'Failed to scan missed comments');
    } finally {
      setActionLoading(null);
    }
  };

  const handleRetryFailed = async () => {
    setActionLoading('retry');
    setBanner(null);
    setError(null);
    try {
      const res = await api.retryFailedJobs();
      setBanner(res.message);
      await fetchLogs(true);
    } catch (err: any) {
      setError(err.message || 'Failed to retry failed jobs');
    } finally {
      setActionLoading(null);
    }
  };

  const handleClearFailed = async () => {
    if (!window.confirm('Clear all failed queue jobs from Redis history?')) return;
    setActionLoading('clear');
    try {
      const res = await api.clearFailedJobs();
      setBanner(res.message);
      await fetchLogs(true);
    } catch (err: any) {
      setError(err.message || 'Failed to clear failed jobs');
    } finally {
      setActionLoading(null);
    }
  };

  const formatUptime = (seconds: number) => {
    if (seconds < 60) return `${seconds}s`;
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m`;
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    return `${hrs}h ${mins}m`;
  };

  const formatTimestamp = (ts: any) => {
    if (!ts) return 'Recent';
    if (typeof ts === 'string') {
      return new Date(ts).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' });
    }
    if (ts._seconds) {
      return new Date(ts._seconds * 1000).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' });
    }
    if (ts.toDate) {
      return new Date(ts.toDate()).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' });
    }
    return 'Recent';
  };

  const getLevelBadge = (level: string) => {
    switch (level) {
      case 'success':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-950 text-emerald-400 border border-emerald-800">
            <CheckCircle2 className="w-3 h-3" /> OK
          </span>
        );
      case 'warn':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-950 text-amber-400 border border-amber-800">
            <AlertTriangle className="w-3 h-3" /> WARN
          </span>
        );
      case 'error':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-rose-950 text-rose-400 border border-rose-800">
            <XCircle className="w-3 h-3" /> ERROR
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-950 text-blue-400 border border-blue-800">
            <Info className="w-3 h-3" /> INFO
          </span>
        );
    }
  };

  const q = searchQuery.trim().toLowerCase();
  const filteredActivity = (data?.activityLogs || []).filter(
    (l) => !q || l.message.toLowerCase().includes(q) || l.category.toLowerCase().includes(q)
  );
  const filteredErrors = (data?.errorLogs || []).filter(
    (e) =>
      !q ||
      String(e.message || '').toLowerCase().includes(q) ||
      String(e.type || '').toLowerCase().includes(q) ||
      JSON.stringify(e.payloadSummary || {}).toLowerCase().includes(q)
  );
  const failedJobs = data?.failedJobs || [];

  const totalFailedCount =
    (data?.queues?.comments?.failed || 0) + (data?.queues?.buttons?.failed || 0);

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <Activity className="w-5 h-5 sm:w-6 sm:h-6 text-purple-400" />
            <span>Logs &amp; System Monitor</span>
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1">
            Monitor live comment triggers, DM delivery failures, Redis queues, and catch up any missed comments.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
          <button
            onClick={() => setAutoRefresh(!autoRefresh)}
            className={`px-3 py-2 rounded-xl text-xs font-medium border transition flex items-center gap-1.5 ${
              autoRefresh
                ? 'bg-emerald-950/60 border-emerald-700 text-emerald-400'
                : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white'
            }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${autoRefresh ? 'bg-emerald-400 animate-ping' : 'bg-zinc-500'}`} />
            <span>{autoRefresh ? 'Live (8s)' : 'Auto-Refresh'}</span>
          </button>

          <button
            onClick={handleScanComments}
            disabled={actionLoading === 'scan'}
            className="px-3.5 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-semibold rounded-xl transition flex items-center gap-1.5 shadow-md"
          >
            <Zap className={`w-3.5 h-3.5 ${actionLoading === 'scan' ? 'animate-pulse' : ''}`} />
            <span>{actionLoading === 'scan' ? 'Scanning...' : 'Scan Missed Comments'}</span>
          </button>

          <button
            onClick={() => fetchLogs()}
            disabled={loading}
            className="p-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-400 hover:text-white rounded-xl transition"
            title="Refresh Logs"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Banners */}
      {banner && (
        <div className="p-3.5 bg-emerald-950/60 border border-emerald-700 rounded-xl text-xs text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
          <span>{banner}</span>
        </div>
      )}
      {error && (
        <div className="p-3.5 bg-rose-950/60 border border-rose-800 rounded-xl text-xs text-rose-300 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-400 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* System Health Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-4 bg-zinc-900 border border-zinc-800 rounded-2xl space-y-1.5">
          <div className="flex items-center justify-between text-[11px] text-zinc-400">
            <span>Backend &amp; Redis</span>
            <Server className="w-3.5 h-3.5 text-purple-400" />
          </div>
          <div className="flex items-center gap-2">
            <span
              className={`w-2 h-2 rounded-full ${
                data?.system?.redisStatus === 'ready' ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
              }`}
            />
            <span className="text-sm font-bold text-white capitalize">
              {data?.system?.redisStatus || 'Checking...'}
            </span>
          </div>
          <div className="text-[11px] text-zinc-500">
            Uptime: {data?.system ? formatUptime(data.system.uptimeSeconds) : '—'} • {data?.system?.memoryMb || 0} MB
          </div>
        </div>

        <div className="p-4 bg-zinc-900 border border-zinc-800 rounded-2xl space-y-1.5">
          <div className="flex items-center justify-between text-[11px] text-zinc-400">
            <span>Instagram Account</span>
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="text-sm font-bold text-white truncate">
            {igAccount?.status === 'connected' ? `@${igAccount.username}` : 'Not Connected'}
          </div>
          <div className="text-[11px] text-zinc-500">
            Status: <span className={igAccount?.status === 'connected' ? 'text-emerald-400' : 'text-rose-400'}>{igAccount?.status || 'disconnected'}</span>
          </div>
        </div>

        <div className="p-4 bg-zinc-900 border border-zinc-800 rounded-2xl space-y-1.5">
          <div className="flex items-center justify-between text-[11px] text-zinc-400">
            <span>Delivery Errors</span>
            <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
          </div>
          <div className="text-sm font-bold text-white">{data?.errorLogs?.length || 0}</div>
          <div className="text-[11px] text-zinc-500">Last 50 logged DM/API errors</div>
        </div>

        <div className="p-4 bg-zinc-900 border border-zinc-800 rounded-2xl space-y-1.5">
          <div className="flex items-center justify-between text-[11px] text-zinc-400">
            <span>Failed Queue Jobs</span>
            <Clock className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className={`text-sm font-bold ${totalFailedCount > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
            {totalFailedCount}
          </div>
          <div className="text-[11px] text-zinc-500">
            Waiting: {(data?.queues?.comments?.wait || 0) + (data?.queues?.buttons?.wait || 0)} • Active: {(data?.queues?.comments?.active || 0) + (data?.queues?.buttons?.active || 0)}
          </div>
        </div>
      </div>

      {/* Tabs + Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 bg-zinc-900 p-1 rounded-xl border border-zinc-800 self-start">
          <button
            onClick={() => setActiveTab('activity')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
              activeTab === 'activity'
                ? 'bg-purple-600 text-white shadow'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            Live Activity ({filteredActivity.length})
          </button>
          <button
            onClick={() => setActiveTab('errors')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 ${
              activeTab === 'errors'
                ? 'bg-rose-600 text-white shadow'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <span>Delivery Errors ({filteredErrors.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('failed_jobs')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 ${
              activeTab === 'failed_jobs'
                ? 'bg-amber-600 text-white shadow'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <span>Failed Queue ({failedJobs.length})</span>
          </button>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Filter by @username, comment, error..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-zinc-900 border border-zinc-800 rounded-xl pl-8 pr-3 py-2 text-xs text-zinc-200 focus:outline-none focus:border-purple-500"
          />
        </div>
      </div>

      {/* Tab 1: Live Activity Feed */}
      {activeTab === 'activity' && (
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden shadow-xl">
          {filteredActivity.length === 0 ? (
            <div className="p-10 text-center text-xs text-zinc-500">
              No live activity recorded yet. New comments, DM sends, and safety-net scans will appear here in real time.
            </div>
          ) : (
            <div className="divide-y divide-zinc-800/70">
              {filteredActivity.map((log) => (
                <div key={log.id} className="p-3.5 sm:px-5 hover:bg-zinc-800/30 transition flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <div className="mt-0.5 flex-shrink-0">{getLevelBadge(log.level)}</div>
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-300 font-mono text-[10px] uppercase">
                          {log.category}
                        </span>
                        <p className="text-xs text-zinc-200 break-words">{log.message}</p>
                      </div>
                      {log.meta && Object.keys(log.meta).length > 0 && (
                        <div className="text-[10px] font-mono text-zinc-500 break-all">
                          {Object.entries(log.meta)
                            .filter(([, v]) => v !== undefined && v !== null)
                            .map(([k, v]) => `${k}: ${v}`)
                            .join('  |  ')}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="text-[11px] text-zinc-500 font-mono flex-shrink-0 sm:text-right">
                    {formatTimestamp(log.timestamp)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Persistent Delivery Errors (Firestore) */}
      {activeTab === 'errors' && (
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden shadow-xl">
          {filteredErrors.length === 0 ? (
            <div className="p-10 text-center text-xs text-zinc-500">
              No delivery errors recorded.
            </div>
          ) : (
            <div className="divide-y divide-zinc-800/70">
              {filteredErrors.map((err) => (
                <div key={err.id} className="p-4 sm:px-5 hover:bg-zinc-800/30 transition space-y-1.5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-rose-950 border border-rose-800 text-rose-400 font-mono text-[10px] font-bold">
                        {err.type}
                      </span>
                      {err.payloadSummary?.username && (
                        <span className="text-xs font-semibold text-white">@{err.payloadSummary.username}</span>
                      )}
                    </div>
                    <span className="text-[11px] text-zinc-500 font-mono">{formatTimestamp(err.time)}</span>
                  </div>
                  <p className="text-xs text-zinc-200">{err.message}</p>
                  {err.payloadSummary && Object.keys(err.payloadSummary).length > 0 && (
                    <div className="text-[11px] font-mono text-zinc-400 bg-zinc-950/70 px-3 py-2 rounded-xl border border-zinc-800/80 break-all">
                      {JSON.stringify(err.payloadSummary)}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Failed BullMQ Queue Jobs */}
      {activeTab === 'failed_jobs' && (
        <div className="space-y-4">
          {failedJobs.length > 0 && (
            <div className="flex flex-wrap items-center justify-end gap-2">
              <button
                onClick={handleRetryFailed}
                disabled={actionLoading === 'retry'}
                className="px-3.5 py-2 bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold rounded-xl transition flex items-center gap-1.5"
              >
                <RotateCcw className={`w-3.5 h-3.5 ${actionLoading === 'retry' ? 'animate-spin' : ''}`} />
                <span>Retry All Failed Jobs</span>
              </button>
              <button
                onClick={handleClearFailed}
                disabled={actionLoading === 'clear'}
                className="px-3.5 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-semibold rounded-xl transition flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear Failed History</span>
              </button>
            </div>
          )}

          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden shadow-xl">
            {failedJobs.length === 0 ? (
              <div className="p-10 text-center text-xs text-zinc-500">
                No failed jobs in Redis queues. Everything is running smoothly!
              </div>
            ) : (
              <div className="divide-y divide-zinc-800/70">
                {failedJobs.map((job) => (
                  <div key={`${job.queue}-${job.id}`} className="p-4 sm:px-5 space-y-2">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-amber-950 border border-amber-800 text-amber-400 font-mono text-[10px] font-bold uppercase">
                          {job.queue} #{job.id}
                        </span>
                        {job.data?.commenterUsername && (
                          <span className="text-xs font-semibold text-white">@{job.data.commenterUsername}</span>
                        )}
                      </div>
                      <span className="text-[11px] text-zinc-500 font-mono">{formatTimestamp(job.timestamp)}</span>
                    </div>
                    <div className="text-xs text-rose-300 font-mono bg-rose-950/30 border border-rose-900/50 rounded-xl px-3 py-2 break-all">
                      {job.failedReason}
                    </div>
                    <div className="text-[11px] font-mono text-zinc-400 break-all">
                      Payload: {JSON.stringify(job.data)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
