import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { RuleFormData } from '../types';
import { Zap, Plus, Edit2, Trash2, ExternalLink, RefreshCw, Eye } from 'lucide-react';

export const Automations: React.FC = () => {
  const [rules, setRules] = useState<RuleFormData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const fetchRules = async () => {
    setLoading(true);
    try {
      const res = await api.getRules();
      setRules(res.rules);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch rules');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRules();
  }, []);

  const handleToggleActive = async (rule: RuleFormData) => {
    if (!rule.id) return;
    try {
      await api.updateRule(rule.id, { active: !rule.active });
      setRules(rules.map((r) => (r.id === rule.id ? { ...r, active: !r.active } : r)));
    } catch (err: any) {
      alert(`Failed to update status: ${err.message}`);
    }
  };

  const handleDelete = async (id?: string) => {
    if (!id) return;
    if (!window.confirm('Are you sure you want to delete this automation rule? This action cannot be undone.')) {
      return;
    }
    try {
      await api.deleteRule(id);
      setRules(rules.filter((r) => r.id !== id));
    } catch (err: any) {
      alert(`Failed to delete rule: ${err.message}`);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Automations</h1>
          <p className="text-sm text-zinc-400 mt-1">
            Manage your active comment-to-DM triggers and track conversion metrics across every step.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchRules}
            className="p-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-400 hover:text-white rounded-xl transition"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={() => navigate('/posts')}
            className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold rounded-xl shadow-lg transition flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>New Automation</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-rose-950/40 border border-rose-800 rounded-xl text-xs text-rose-300">
          {error}
        </div>
      )}

      {rules.length === 0 && !loading ? (
        <div className="text-center py-20 bg-zinc-900/40 border border-zinc-800 rounded-2xl space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-purple-950/70 border border-purple-800 flex items-center justify-center mx-auto text-purple-400">
            <Zap className="w-6 h-6" />
          </div>
          <h3 className="text-base font-semibold text-white">No Automations Created Yet</h3>
          <p className="text-xs text-zinc-400 max-w-sm mx-auto">
            Select a post from your Instagram feed to create your first gated 3-step comment funnel.
          </p>
          <button
            onClick={() => navigate('/posts')}
            className="px-5 py-2.5 bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold rounded-xl transition"
          >
            Pick a Post to Start
          </button>
        </div>
      ) : (
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-950/70 border-b border-zinc-800 text-zinc-400 uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3.5 px-4">Post</th>
                  <th className="py-3.5 px-4">Keywords</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-center">Matched</th>
                  <th className="py-3.5 px-4 text-center">Followers</th>
                  <th className="py-3.5 px-4 text-center">WhatsApp</th>
                  <th className="py-3.5 px-4 text-center">PDF Sent</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60">
                {rules.map((rule) => (
                  <tr key={rule.id} className="hover:bg-zinc-800/30 transition">
                    {/* Post thumbnail */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        {rule.thumbnail ? (
                          <img
                            src={rule.thumbnail}
                            alt="Post"
                            className="w-10 h-10 rounded-lg object-cover flex-shrink-0"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-lg bg-zinc-800 flex items-center justify-center text-[10px] text-zinc-400">
                            Post
                          </div>
                        )}
                        <div>
                          <span className="text-[11px] font-mono text-zinc-400">
                            {rule.mediaId.slice(-8)}
                          </span>
                          {rule.mediaPermalink && (
                            <a
                              href={rule.mediaPermalink}
                              target="_blank"
                              rel="noreferrer"
                              className="text-zinc-500 hover:text-zinc-300 flex items-center gap-1 text-[10px] mt-0.5"
                            >
                              <span>Open IG</span>
                              <ExternalLink className="w-2.5 h-2.5" />
                            </a>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Keywords */}
                    <td className="py-3.5 px-4">
                      <div className="flex flex-wrap gap-1 max-w-xs">
                        {rule.keywords.map((kw) => (
                          <span
                            key={kw}
                            className="px-2 py-0.5 bg-zinc-800 border border-zinc-700 text-zinc-300 rounded text-[10px]"
                          >
                            {kw}
                          </span>
                        ))}
                      </div>
                    </td>

                    {/* Status toggle */}
                    <td className="py-3.5 px-4">
                      <button
                        onClick={() => handleToggleActive(rule)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium transition ${
                          rule.active
                            ? 'bg-emerald-950 text-emerald-400 border border-emerald-800 hover:bg-emerald-900/50'
                            : 'bg-zinc-800 text-zinc-400 border border-zinc-700 hover:bg-zinc-700'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            rule.active ? 'bg-emerald-400' : 'bg-zinc-500'
                          }`}
                        />
                        <span>{rule.active ? 'Active' : 'Paused'}</span>
                      </button>
                    </td>

                    {/* Step Metrics Counters */}
                    <td className="py-3.5 px-4 text-center font-semibold text-zinc-200">
                      {rule.counters?.commentsMatched || 0}
                    </td>
                    <td className="py-3.5 px-4 text-center font-semibold text-purple-400">
                      {rule.counters?.followersConfirmed || 0}
                    </td>
                    <td className="py-3.5 px-4 text-center font-semibold text-emerald-400">
                      {rule.counters?.groupsJoined || 0}
                    </td>
                    <td className="py-3.5 px-4 text-center font-semibold text-blue-400">
                      {rule.counters?.pdfsSent || 0}
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => navigate(`/leads?ruleId=${rule.id}`)}
                          title="View Leads"
                          className="p-1.5 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 rounded-lg transition"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => navigate(`/rules/${rule.id}`)}
                          title="Edit Funnel"
                          className="p-1.5 hover:bg-zinc-800 text-zinc-400 hover:text-purple-400 rounded-lg transition"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(rule.id)}
                          title="Delete Automation"
                          className="p-1.5 hover:bg-rose-950/40 text-zinc-500 hover:text-rose-400 rounded-lg transition"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
