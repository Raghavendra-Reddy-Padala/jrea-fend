import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../api/client';
import { Instagram, CheckCircle2, AlertTriangle, RefreshCw, Unlink, ExternalLink, KeyRound, ChevronDown, ChevronUp } from 'lucide-react';

export const ConnectInstagram: React.FC = () => {
  const { tenant, igAccount, refreshTenantStatus } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [tokenInput, setTokenInput] = useState('');
  const [igUserIdInput, setIgUserIdInput] = useState('17841461179427599');
  const [showTokenInput, setShowTokenInput] = useState(true);

  const handleConnect = () => {
    if (!tenant?.id) return;
    const loginUrl = api.getInstagramLoginUrl(tenant.id);
    window.location.href = loginUrl;
  };

  const handleConnectWithToken = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tokenInput.trim()) {
      setError('Please paste a valid Meta access token');
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const res = await api.connectInstagramWithToken(tokenInput.trim(), igUserIdInput.trim() || undefined);
      setSuccess(res.message || 'Instagram connected successfully!');
      setTokenInput('');
      await refreshTenantStatus();
    } catch (err: any) {
      setError(err.message || 'Failed to connect Instagram account');
    } finally {
      setLoading(false);
    }
  };

  const handleDisconnect = async () => {
    if (!window.confirm('Are you sure you want to disconnect Instagram? All active automations will pause.')) {
      return;
    }
    setLoading(true);
    try {
      await api.disconnectInstagram();
      await refreshTenantStatus();
      setSuccess('Account disconnected.');
    } catch (err: any) {
      setError(err.message || 'Failed to disconnect account');
    } finally {
      setLoading(false);
    }
  };

  const isConnected = igAccount && igAccount.status === 'connected';

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">Connect Instagram</h1>
        <p className="text-sm text-zinc-400 mt-1">
          Link your professional Instagram Creator or Business account to enable comment-to-DM funnels.
        </p>
      </div>

      {error && (
        <div className="p-4 bg-rose-950/40 border border-rose-800 rounded-xl text-sm text-rose-300">
          {error}
        </div>
      )}

      {success && (
        <div className="p-4 bg-emerald-950/40 border border-emerald-800 rounded-xl text-sm text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{success}</span>
        </div>
      )}

      {/* Main Connection Card */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 sm:p-6 shadow-xl space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 sm:gap-4">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 flex items-center justify-center text-white shadow-lg flex-shrink-0">
              <Instagram className="w-7 h-7 sm:w-8 sm:h-8" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base sm:text-lg font-semibold text-white">
                  {isConnected ? `@${igAccount.username}` : 'Instagram Professional'}
                </h2>
                {isConnected ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-950 text-emerald-400 border border-emerald-800">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Connected
                  </span>
                ) : igAccount && igAccount.status === 'token_expiring' ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-950 text-amber-400 border border-amber-800">
                    <AlertTriangle className="w-3.5 h-3.5" /> Re-auth Required
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-zinc-800 text-zinc-400 border border-zinc-700">
                    Disconnected
                  </span>
                )}
              </div>
              <p className="text-xs text-zinc-400 mt-1">
                {isConnected
                  ? 'Your account is actively connected and listening for keyword comments.'
                  : 'Connect your Instagram account with Unified Facebook Login for Business.'}
              </p>
            </div>
          </div>

          {isConnected && igAccount?.profilePic && (
            <img
              src={igAccount.profilePic}
              alt="Profile"
              className="w-12 h-12 sm:w-14 sm:h-14 rounded-full border-2 border-purple-500 object-cover flex-shrink-0"
            />
          )}
        </div>

        {/* Action Button */}
        <div className="pt-4 border-t border-zinc-800 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          {!isConnected ? (
            <button
              onClick={handleConnect}
              disabled={loading || !tenant?.id}
              className="px-6 py-2.5 bg-gradient-to-r from-purple-600 via-rose-600 to-amber-500 hover:brightness-110 text-white font-medium text-sm rounded-xl shadow-lg transition flex items-center gap-2"
            >
              <Instagram className="w-4 h-4" />
              <span>Connect Instagram Account</span>
            </button>
          ) : (
            <div className="flex items-center gap-3">
              <button
                onClick={handleConnect}
                className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-medium rounded-lg transition flex items-center gap-2"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Reconnect Token</span>
              </button>
              <button
                onClick={handleDisconnect}
                disabled={loading}
                className="px-4 py-2 bg-rose-950/40 hover:bg-rose-900/50 text-rose-300 border border-rose-800 text-xs font-medium rounded-lg transition flex items-center gap-2"
              >
                <Unlink className="w-3.5 h-3.5" />
                <span>Disconnect</span>
              </button>
            </div>
          )}

          <a
            href="https://developers.facebook.com/docs/instagram-platform/instagram-api-with-instagram-login"
            target="_blank"
            rel="noreferrer"
            className="text-xs text-zinc-400 hover:text-zinc-200 flex items-center gap-1"
          >
            <span>Meta API Docs</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>

      {/* Developer / Direct Token Connect Option */}
      {!isConnected && (
        <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-6 shadow-md space-y-4">
          <button
            type="button"
            onClick={() => setShowTokenInput(!showTokenInput)}
            className="w-full flex items-center justify-between text-left text-sm font-semibold text-zinc-300 hover:text-white transition"
          >
            <div className="flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-purple-400" />
              <span>Developer Option: Connect directly with Meta Access Token</span>
            </div>
            {showTokenInput ? <ChevronUp className="w-4 h-4 text-zinc-400" /> : <ChevronDown className="w-4 h-4 text-zinc-400" />}
          </button>

          {showTokenInput && (
            <form onSubmit={handleConnectWithToken} className="pt-2 space-y-3">
              <p className="text-xs text-zinc-400">
                If you generated an Access Token in your Meta App console (under <em>Step 2: Generate access tokens</em>), you can paste it here to link your account immediately:
              </p>
              <div className="space-y-2">
                <div>
                  <label className="block text-[11px] text-zinc-400 mb-1">Meta Access Token</label>
                  <input
                    type="text"
                    placeholder="Paste Meta User / Tester Access Token (starts with EAA...)"
                    value={tokenInput}
                    onChange={(e) => setTokenInput(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-zinc-950 border border-zinc-700 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-zinc-400 mb-1">Instagram Account ID (Pre-filled for @jrexcellenceacademy)</label>
                  <input
                    type="text"
                    placeholder="e.g. 17841461179427599"
                    value={igUserIdInput}
                    onChange={(e) => setIgUserIdInput(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-zinc-950 border border-zinc-700 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500 font-mono"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading || !tokenInput.trim()}
                  className="px-5 py-2 bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-medium text-xs rounded-xl shadow transition flex items-center gap-2"
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>{loading ? 'Verifying Token...' : 'Connect with Token'}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* Prerequisites and Guidelines Box */}
      <div className="bg-zinc-900/40 border border-zinc-800/80 rounded-2xl p-6 space-y-4 text-xs text-zinc-400">
        <h3 className="text-sm font-semibold text-zinc-200">Prerequisites for Connection:</h3>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            <strong className="text-zinc-300">Professional Account:</strong> Your Instagram account must be set to
            Creator or Business in Settings &gt; Account Type.
          </li>
          <li>
            <strong className="text-zinc-300">Facebook Page Link:</strong> Your Instagram account must be linked to a
            Facebook Page you administer.
          </li>
          <li>
            <strong className="text-zinc-300">Allow Message Access:</strong> On the Instagram mobile app, navigate to
            Settings &gt; Privacy &gt; Messages &gt; Connected Tools and switch ON &ldquo;Allow access to messages&rdquo;.
          </li>
          <li>
            <strong className="text-zinc-300">Development Mode:</strong> While in Dev Mode before public App Review, ensure
            your Instagram handle is registered as a Tester in the Meta Developer Console.
          </li>
        </ul>
      </div>
    </div>
  );
};
