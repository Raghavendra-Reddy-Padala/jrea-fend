import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api/client';
import { Lead, RuleFormData } from '../types';
import { Download, Filter, RefreshCw, CheckCircle, Clock, AlertTriangle, ShieldCheck, Send, Check } from 'lucide-react';

export const Leads: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const ruleIdParam = searchParams.get('ruleId') || '';
  const stageParam = searchParams.get('stage') || '';

  const [leads, setLeads] = useState<Lead[]>([]);
  const [rules, setRules] = useState<RuleFormData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [sendingPdfId, setSendingPdfId] = useState<string | null>(null);

  const fetchLeads = async () => {
    setLoading(true);
    try {
      const [leadsRes, rulesRes] = await Promise.all([
        api.getLeads(ruleIdParam || undefined, stageParam || undefined),
        api.getRules(),
      ]);
      setLeads(leadsRes.leads);
      setRules(rulesRes.rules);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch leads');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, [ruleIdParam, stageParam]);

  const handleExportCsv = () => {
    const url = api.getLeadsCsvUrl(ruleIdParam || undefined, stageParam || undefined);
    window.open(url, '_blank');
  };

  const handleSendPdfDirect = async (lead: Lead) => {
    if (!lead.id) return;
    setSendingPdfId(lead.id);
    setError(null);
    setSuccessMsg(null);

    try {
      const res = await api.sendLeadPdf(lead.id);
      setSuccessMsg(res.message || `PDF sent successfully to @${lead.username || 'user'}!`);
      // Update local state immediately so user sees the change
      setLeads((prev) =>
        prev.map((l) =>
          l.id === lead.id
            ? { ...l, stage: 'completed' as const }
            : l
        )
      );
      setTimeout(() => setSuccessMsg(null), 5000);
    } catch (err: any) {
      setError(err.message || 'Failed to deliver PDF');
      setTimeout(() => setError(null), 6000);
    } finally {
      setSendingPdfId(null);
    }
  };

  const getStageBadge = (stage: Lead['stage']) => {
    switch (stage) {
      case 'completed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-950 text-emerald-400 border border-emerald-800">
            <CheckCircle className="w-3 h-3" /> PDF Delivered
          </span>
        );
      case 'whatsapp_sent':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-blue-950 text-blue-400 border border-blue-800">
            <ShieldCheck className="w-3 h-3" /> WhatsApp Sent
          </span>
        );
      case 'follow_confirmed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-purple-950 text-purple-400 border border-purple-800">
            <CheckCircle className="w-3 h-3" /> Follow Verified
          </span>
        );
      case 'follow_prompt_sent':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-amber-950 text-amber-400 border border-amber-800">
            <Clock className="w-3 h-3" /> Follow Prompted
          </span>
        );
      case 'abandoned':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-rose-950 text-rose-400 border border-rose-800">
            <AlertTriangle className="w-3 h-3" /> Abandoned
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-zinc-800 text-zinc-400 border border-zinc-700">
            Commented
          </span>
        );
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">Leads & Activity</h1>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1">
            Real-time log of Instagram commenters. You can directly send the PDF to any lead with one click.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <button
            onClick={fetchLeads}
            disabled={loading}
            className="p-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-400 hover:text-white rounded-xl transition"
            title="Refresh Leads"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={handleExportCsv}
            className="px-3.5 py-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-200 text-xs font-semibold rounded-xl transition flex items-center gap-2"
          >
            <Download className="w-4 h-4 text-purple-400" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Toast Notification Alerts */}
      {successMsg && (
        <div className="p-3.5 bg-emerald-950/70 border border-emerald-700 rounded-xl text-xs text-emerald-300 flex items-center gap-2 animate-in fade-in">
          <Check className="w-4 h-4 text-emerald-400 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {error && (
        <div className="p-3.5 bg-rose-950/70 border border-rose-800 rounded-xl text-xs text-rose-300 flex items-center gap-2 animate-in fade-in">
          <AlertTriangle className="w-4 h-4 text-rose-400 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Filter Toolbar */}
      <div className="p-3.5 sm:p-4 bg-zinc-900 border border-zinc-800 rounded-2xl flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 sm:gap-4 text-xs">
        <div className="flex items-center gap-2 text-zinc-400">
          <Filter className="w-3.5 h-3.5 text-purple-400" />
          <span className="font-semibold text-zinc-300">Filters:</span>
        </div>

        {/* Rule Filter */}
        <select
          value={ruleIdParam}
          onChange={(e) => {
            const val = e.target.value;
            setSearchParams((prev) => {
              if (val) prev.set('ruleId', val);
              else prev.delete('ruleId');
              return prev;
            });
          }}
          className="bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-zinc-200 focus:outline-none focus:border-purple-500 text-xs"
        >
          <option value="">All Automations</option>
          {rules.map((r) => (
            <option key={r.id} value={r.id}>
              Rule: {r.keywords.join(', ')} ({r.mediaId.slice(-6)})
            </option>
          ))}
        </select>

        {/* Stage Filter */}
        <select
          value={stageParam}
          onChange={(e) => {
            const val = e.target.value;
            setSearchParams((prev) => {
              if (val) prev.set('stage', val);
              else prev.delete('stage');
              return prev;
            });
          }}
          className="bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-zinc-200 focus:outline-none focus:border-purple-500 text-xs"
        >
          <option value="">All Stages</option>
          <option value="commented">Commented</option>
          <option value="follow_prompt_sent">Follow Prompt Sent</option>
          <option value="follow_confirmed">Follow Confirmed</option>
          <option value="whatsapp_sent">WhatsApp Link Sent</option>
          <option value="completed">Completed (PDF Delivered)</option>
          <option value="abandoned">Abandoned</option>
        </select>

        <span className="text-zinc-500 text-[11px] sm:ml-auto">
          Showing <span className="text-zinc-200 font-semibold">{leads.length}</span> leads
        </span>
      </div>

      {/* Mobile Card View (visible on < md) */}
      <div className="block md:hidden space-y-3">
        {leads.length === 0 && !loading ? (
          <div className="p-8 text-center bg-zinc-900 border border-zinc-800 rounded-2xl text-zinc-500 text-xs">
            No leads or activity recorded matching your filters.
          </div>
        ) : (
          leads.map((lead) => (
            <div
              key={lead.id}
              className="p-4 bg-zinc-900 border border-zinc-800 rounded-2xl space-y-3 shadow-lg"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm text-white">@{lead.username || 'instagram_user'}</span>
                <div>{getStageBadge(lead.stage)}</div>
              </div>

              <div className="text-xs text-zinc-300 bg-zinc-950/70 p-2.5 rounded-xl border border-zinc-800/80">
                &ldquo;{lead.commentText}&rdquo;
              </div>

              <div className="flex items-center justify-between text-[11px] text-zinc-400 pt-1">
                <span>Checks: <strong className="text-zinc-300 font-mono">{lead.followAttempts || 0} / 3</strong></span>
                <span>
                  {lead.timestamps?.commentedAt?.toDate
                    ? new Date(lead.timestamps.commentedAt.toDate()).toLocaleDateString() + ' ' + new Date(lead.timestamps.commentedAt.toDate()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                    : 'Just now'}
                </span>
              </div>

              {/* Action Button: Send PDF Directly */}
              <button
                onClick={() => handleSendPdfDirect(lead)}
                disabled={sendingPdfId === lead.id}
                className={`w-full py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition ${
                  lead.stage === 'completed'
                    ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border border-zinc-700'
                    : 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-md'
                }`}
              >
                {sendingPdfId === lead.id ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Sending PDF to DM...</span>
                  </>
                ) : lead.stage === 'completed' ? (
                  <>
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Resend PDF Directly</span>
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    <span>Send PDF Directly 📥</span>
                  </>
                )}
              </button>
            </div>
          ))
        )}
      </div>

      {/* Desktop Table View (hidden on mobile, visible md+) */}
      <div className="hidden md:block bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-950/70 border-b border-zinc-800 text-zinc-400 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="py-3.5 px-4">Commenter</th>
                <th className="py-3.5 px-4">Comment</th>
                <th className="py-3.5 px-4">Funnel Stage</th>
                <th className="py-3.5 px-4 text-center">Follow Checks</th>
                <th className="py-3.5 px-4">Activity Time</th>
                <th className="py-3.5 px-4 text-right">Quick Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60">
              {leads.length === 0 && !loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-zinc-500">
                    No leads or activity recorded matching your filters.
                  </td>
                </tr>
              ) : (
                leads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-zinc-800/30 transition">
                    <td className="py-3.5 px-4 font-semibold text-zinc-200">
                      @{lead.username || 'instagram_user'}
                    </td>
                    <td className="py-3.5 px-4 text-zinc-300 max-w-xs truncate">
                      &ldquo;{lead.commentText}&rdquo;
                    </td>
                    <td className="py-3.5 px-4">{getStageBadge(lead.stage)}</td>
                    <td className="py-3.5 px-4 text-center font-mono text-zinc-400">
                      {lead.followAttempts || 0} / 3
                    </td>
                    <td className="py-3.5 px-4 text-zinc-400 text-[11px]">
                      {lead.timestamps?.commentedAt?.toDate
                        ? new Date(lead.timestamps.commentedAt.toDate()).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
                        : 'Just now'}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => handleSendPdfDirect(lead)}
                        disabled={sendingPdfId === lead.id}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                          lead.stage === 'completed'
                            ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border border-zinc-700'
                            : 'bg-purple-600 hover:bg-purple-500 text-white shadow'
                        }`}
                      >
                        {sendingPdfId === lead.id ? (
                          <>
                            <RefreshCw className="w-3 h-3 animate-spin" />
                            <span>Sending...</span>
                          </>
                        ) : lead.stage === 'completed' ? (
                          <>
                            <CheckCircle className="w-3 h-3 text-emerald-400" />
                            <span>Resend PDF</span>
                          </>
                        ) : (
                          <>
                            <Send className="w-3 h-3" />
                            <span>Send PDF Directly</span>
                          </>
                        )}
                      </button>
                    </td>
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
