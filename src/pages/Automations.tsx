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
      setRules(rules.map((r) => (r.id === rule.id ? { ...r, active: !rule.active } : r)));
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">Automations</h1>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1">
            Manage your active comment-to-DM triggers and track conversion metrics across every step.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <button
            onClick={fetchRules}
            disabled={loading}
            className="p-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-400 hover:text-white rounded-xl transition"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={() => navigate('/posts')}
            className="px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-semibold rounded-xl shadow-lg transition flex items-center gap-2"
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
        <div className="text-center py-16 sm:py-20 bg-zinc-900/40 border border-zinc-800 rounded-2xl p-6 space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-purple-950/70 border border-purple-800 flex items-center justify-center mx-auto text-purple-400">
            <Zap className="w-6 h-6" />
          </div>
          <h3 className="text-base font-semibold text-white">No Automations Created Yet</h3>
          <p className="text-xs text-zinc-400 max-w-sm mx-auto">
            Select a post from your Instagram feed to create your first high-converting comment funnel.
          </p>
          <button
            onClick={() => navigate('/posts')}
            className="px-5 py-2.5 bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold rounded-xl transition"
          >
            Pick a Post to Start
          </button>
        </div>
      ) : (
        <>
          {/* Mobile Card View (visible on < md) */}
          <div className="block md:hidden space-y-3.5">
            {rules.map((rule) => (
              <div
                key={rule.id}
                className="p-4 bg-zinc-900 border border-zinc-800 rounded-2xl space-y-3 shadow-lg"
              >
                <div className="flex items-center gap-3">
                  {rule.thumbnail ? (
                    <img
                      src={rule.thumbnail}
                      alt="Post"
                      className="w-12 h-12 rounded-xl object-cover flex-shrink-0"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-xl bg-zinc-800 flex items-center justify-center text-xs text-zinc-400">
                      Post
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-xs text-white truncate">Media ID: {rule.mediaId.slice(-8)}</span>
                      {rule.mediaPermalink && (
                        <a href={rule.mediaPermalink} target="_blank" rel="noreferrer" className="text-zinc-500 hover:text-zinc-300">
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {rule.keywords.map((k) => (
                        <span key={k} className="px-2 py-0.5 bg-zinc-800 text-[10px] text-zinc-300 rounded-md font-mono">
                          {k}
                        </span>
                      ))}
                    </div>
                  </div>

                  <button
                    onClick={() => handleToggleActive(rule)}
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold border transition ${
                      rule.active
                        ? 'bg-emerald-950 text-emerald-400 border-emerald-800'
                        : 'bg-zinc-800 text-zinc-400 border-zinc-700'
                    }`}
                  >
                    {rule.active ? 'ACTIVE' : 'PAUSED'}
                  </button>
                </div>

                {/* Metrics Grid */}
                <div className="grid grid-cols-4 gap-2 p-2.5 bg-zinc-950/70 border border-zinc-800/80 rounded-xl text-center">
                  <div>
                    <div className="text-[10px] text-zinc-500">Matched</div>
                    <div className="text-xs font-bold text-white mt-0.5">{rule.counters?.commentsMatched || 0}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-zinc-500">Followers</div>
                    <div className="text-xs font-bold text-purple-400 mt-0.5">{rule.counters?.followersConfirmed || 0}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-zinc-500">PDF Sent</div>
                    <div className="text-xs font-bold text-blue-400 mt-0.5">{rule.counters?.pdfsSent || 0}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-zinc-500">WhatsApp</div>
                    <div className="text-xs font-bold text-emerald-400 mt-0.5">{rule.counters?.groupsJoined || 0}</div>
                  </div>
                </div>

                {/* Card Actions */}
                <div className="flex items-center justify-between pt-1 border-t border-zinc-800/80">
                  <button
                    onClick={() => navigate(`/leads?ruleId=${rule.id}`)}
                    className="text-xs text-purple-400 hover:text-purple-300 font-medium flex items-center gap-1"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>View Leads</span>
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => navigate(`/rules/${rule.id}`)}
                      className="p-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-lg transition"
                      title="Edit Automation"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(rule.id)}
                      className="p-1.5 bg-zinc-800 hover:bg-rose-950/40 text-zinc-400 hover:text-rose-400 rounded-lg transition"
                      title="Delete Automation"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table View (hidden on mobile, visible md+) */}
          <div className="hidden md:block bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-zinc-950/70 border-b border-zinc-800 text-zinc-400 uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="py-3.5 px-4">Post</th>
                    <th className="py-3.5 px-4">Keywords</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4 text-center">Matched</th>
                    <th className="py-3.5 px-4 text-center">Followers</th>
                    <th className="py-3.5 px-4 text-center">PDF Sent</th>
                    <th className="py-3.5 px-4 text-center">WhatsApp</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/60">
                  {rules.map((rule) => (
                    <tr key={rule.id} className="hover:bg-zinc-800/30 transition">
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
                          <div className="min-w-0">
                            <span className="text-zinc-200 font-mono text-[11px] block truncate">
                              ID: {rule.mediaId.slice(-8)}
                            </span>
                            {rule.mediaPermalink && (
                              <a
                                href={rule.mediaPermalink}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 text-[11px] text-purple-400 hover:text-purple-300"
                              >
                                <span>View Post</span>
                                <ExternalLink className="w-2.5 h-2.5" />
                              </a>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="flex flex-wrap gap-1 max-w-[200px]">
                          {rule.keywords.map((kw) => (
                            <span
                              key={kw}
                              className="px-2 py-0.5 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-300 font-mono text-[11px]"
                            >
                              {kw}
                            </span>
                          ))}
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <button
                          onClick={() => handleToggleActive(rule)}
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border transition ${
                            rule.active
                              ? 'bg-emerald-950 text-emerald-400 border-emerald-800 hover:bg-emerald-900'
                              : 'bg-zinc-800 text-zinc-400 border-zinc-700 hover:bg-zinc-700'
                          }`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${rule.active ? 'bg-emerald-400 animate-pulse' : 'bg-zinc-500'}`} />
                          <span>{rule.active ? 'ACTIVE' : 'PAUSED'}</span>
                        </button>
                      </td>

                      <td className="py-3.5 px-4 text-center font-semibold text-zinc-200">
                        {rule.counters?.commentsMatched || 0}
                      </td>

                      <td className="py-3.5 px-4 text-center font-semibold text-purple-400">
                        {rule.counters?.followersConfirmed || 0}
                      </td>

                      <td className="py-3.5 px-4 text-center font-semibold text-blue-400">
                        {rule.counters?.pdfsSent || 0}
                      </td>

                      <td className="py-3.5 px-4 text-center font-semibold text-emerald-400">
                        {rule.counters?.groupsJoined || 0}
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            onClick={() => navigate(`/leads?ruleId=${rule.id}`)}
                            className="p-1.5 bg-zinc-800/80 hover:bg-zinc-700 text-zinc-300 rounded-lg transition"
                            title="View Leads"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => navigate(`/rules/${rule.id}`)}
                            className="p-1.5 bg-zinc-800/80 hover:bg-zinc-700 text-zinc-300 rounded-lg transition"
                            title="Edit"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDelete(rule.id)}
                            className="p-1.5 bg-zinc-800/80 hover:bg-rose-950/40 text-zinc-400 hover:text-rose-400 rounded-lg transition"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
