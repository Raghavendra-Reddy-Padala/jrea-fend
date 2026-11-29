import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api/client';
import { Lead, RuleFormData } from '../types';
import { Download, Filter, RefreshCw, CheckCircle, Clock, AlertTriangle, ShieldCheck } from 'lucide-react';

export const Leads: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const ruleIdParam = searchParams.get('ruleId') || '';
  const stageParam = searchParams.get('stage') || '';

  const [leads, setLeads] = useState<Lead[]>([]);
  const [rules, setRules] = useState<RuleFormData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Leads & Activity</h1>
          <p className="text-sm text-zinc-400 mt-1">
            Real-time log of Instagram commenters progressing through each stage of your DM funnel.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchLeads}
            className="p-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-400 hover:text-white rounded-xl transition"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={handleExportCsv}
            className="px-4 py-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-200 text-xs font-semibold rounded-xl transition flex items-center gap-2"
          >
            <Download className="w-4 h-4 text-purple-400" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="p-4 bg-zinc-900 border border-zinc-800 rounded-2xl flex flex-wrap items-center gap-4 text-xs">
        <div className="flex items-center gap-2 text-zinc-400">
          <Filter className="w-4 h-4" />
          <span className="font-medium">Filter By:</span>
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
          className="bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-1.5 text-zinc-200 focus:outline-none focus:border-purple-500"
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
          className="bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-1.5 text-zinc-200 focus:outline-none focus:border-purple-500"
        >
          <option value="">All Stages</option>
          <option value="commented">Commented</option>
          <option value="follow_prompt_sent">Follow Prompt Sent</option>
          <option value="follow_confirmed">Follow Confirmed</option>
          <option value="whatsapp_sent">WhatsApp Link Sent</option>
          <option value="completed">Completed (PDF Delivered)</option>
          <option value="abandoned">Abandoned</option>
        </select>
      </div>

      {error && (
        <div className="p-4 bg-rose-950/40 border border-rose-800 rounded-xl text-xs text-rose-300">
          {error}
        </div>
      )}

      {/* Leads Table */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-950/70 border-b border-zinc-800 text-zinc-400 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="py-3.5 px-4">Commenter</th>
                <th className="py-3.5 px-4">Comment</th>
                <th className="py-3.5 px-4">Funnel Stage</th>
                <th className="py-3.5 px-4 text-center">Follow Checks</th>
                <th className="py-3.5 px-4 text-right">Activity Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60">
              {leads.length === 0 && !loading ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-zinc-500">
                    No leads or activity recorded matching your filters.
                  </td>
                </tr>
              ) : (
                leads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-zinc-800/30 transition">
                    <td className="py-3.5 px-4 font-semibold text-zinc-200">
                      @{lead.username || 'instagram_user'}
                    </td>
                    <td className="py-3.5 px-4 text-zinc-300 max-w-sm truncate">
                      &ldquo;{lead.commentText}&rdquo;
                    </td>
                    <td className="py-3.5 px-4">{getStageBadge(lead.stage)}</td>
                    <td className="py-3.5 px-4 text-center font-mono text-zinc-400">
                      {lead.followAttempts || 0} / 3
                    </td>
                    <td className="py-3.5 px-4 text-right text-zinc-400 text-[11px]">
                      {lead.timestamps?.commentedAt?.toDate
                        ? new Date(lead.timestamps.commentedAt.toDate()).toLocaleString()
                        : 'Just now'}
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
