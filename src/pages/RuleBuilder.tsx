import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../api/client';
import { RuleFormData } from '../types';
import { DmPreviewSimulator } from '../components/DmPreviewSimulator';
import {
  Save,
  ArrowLeft,
  Plus,
  X,
  ExternalLink,
  MessageCircle,
  Users,
  FileText,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';

export const RuleBuilder: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const { igAccount } = useAuth();

  const statePost = location.state as {
    mediaId?: string;
    mediaPermalink?: string;
    thumbnail?: string;
    caption?: string;
  } | undefined;

  // Form State
  const [mediaId, setMediaId] = useState(statePost?.mediaId || '');
  const [mediaPermalink, setMediaPermalink] = useState(statePost?.mediaPermalink || '');
  const [thumbnail, setThumbnail] = useState(statePost?.thumbnail || '');
  const [caption, setCaption] = useState(statePost?.caption || '');

  const [keywords, setKeywords] = useState<string[]>(['PDF', 'GUIDE']);
  const [keywordInput, setKeywordInput] = useState('');
  const [matchType, setMatchType] = useState<'contains' | 'exact_word' | 'exact_phrase'>('contains');

  const [publicReplies, setPublicReplies] = useState<string[]>([
    'Sent you a DM! Check your inbox (and Message Requests folder) 📥',
    'Just sent you the details in DMs! 🚀',
  ]);
  const [publicReplyInput, setPublicReplyInput] = useState('');

  // Step 1: Follow Gate
  const [step1Text, setStep1Text] = useState(
    "Hi there! To receive your PDF guide, please follow our profile first. Tap the button below once you've followed! 👇"
  );
  const [step1Button, setStep1Button] = useState("I'm following ✅");
  const [retryText, setRetryText] = useState(
    "I can't see your follow yet! Please make sure you hit the Follow button on our profile, then tap below:"
  );

  // Step 2: WhatsApp Community Group
  const [step2Text, setStep2Text] = useState(
    'Awesome, thanks for following! 🎉 Step 2: Join our VIP WhatsApp community group for regular updates:'
  );
  const [step2WhatsappLink, setStep2WhatsappLink] = useState('https://chat.whatsapp.com/sample-code-xyz');
  const [step2Button, setStep2Button] = useState("I've joined ✅");

  // Step 3: Google Drive PDF Link
  const [step3Text, setStep3Text] = useState(
    "You're all set! Here is your download link for the PDF guide. Enjoy reading! 🚀"
  );
  const [step3DriveLink, setStep3DriveLink] = useState('https://drive.google.com/file/d/sample-doc-id/view');

  const [active, setActive] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load existing rule if editing
  useEffect(() => {
    if (id) {
      setLoading(true);
      api.getRules().then((res) => {
        const found = res.rules.find((r) => r.id === id);
        if (found) {
          setMediaId(found.mediaId);
          setMediaPermalink(found.mediaPermalink);
          setThumbnail(found.thumbnail || '');
          setKeywords(found.keywords || []);
          setMatchType(found.matchType || 'contains');
          setPublicReplies(found.publicReplies || []);
          setStep1Text(found.step1?.text || '');
          setStep1Button(found.step1?.buttonLabel || "I'm following ✅");
          setStep2Text(found.step2?.text || '');
          setStep2WhatsappLink(found.step2?.whatsappLink || '');
          setStep2Button(found.step2?.buttonLabel || "I've joined ✅");
          setStep3Text(found.step3?.text || '');
          setStep3DriveLink(found.step3?.driveLink || '');
          setRetryText(found.retryText || '');
          setActive(found.active);
        }
        setLoading(false);
      });
    }
  }, [id]);

  const handleAddKeyword = () => {
    const val = keywordInput.trim();
    if (val && !keywords.includes(val)) {
      setKeywords([...keywords, val]);
      setKeywordInput('');
    }
  };

  const handleRemoveKeyword = (kw: string) => {
    setKeywords(keywords.filter((k) => k !== kw));
  };

  const handleAddPublicReply = () => {
    const val = publicReplyInput.trim();
    if (val) {
      setPublicReplies([...publicReplies, val]);
      setPublicReplyInput('');
    }
  };

  const handleRemovePublicReply = (index: number) => {
    setPublicReplies(publicReplies.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!mediaId) {
      setError('Please select an Instagram post first.');
      return;
    }
    if (keywords.length === 0) {
      setError('Please add at least one keyword.');
      return;
    }
    if (!step2WhatsappLink.includes('chat.whatsapp.com')) {
      setError('WhatsApp Link must be a valid chat.whatsapp.com URL.');
      return;
    }
    if (!step3DriveLink.includes('drive.google.com')) {
      setError('PDF link must be a valid Google Drive URL (drive.google.com).');
      return;
    }

    setLoading(true);
    try {
      const payload: Partial<RuleFormData> = {
        mediaId,
        mediaPermalink,
        thumbnail,
        keywords,
        matchType,
        publicReplies,
        step1: { text: step1Text, buttonLabel: step1Button },
        step2: { text: step2Text, whatsappLink: step2WhatsappLink, buttonLabel: step2Button },
        step3: { text: step3Text, driveLink: step3DriveLink },
        retryText,
        active,
      };

      if (id) {
        await api.updateRule(id, payload);
      } else {
        await api.createRule(payload);
      }
      navigate('/automations');
    } catch (err: any) {
      setError(err.message || 'Failed to save automation rule');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/posts')}
            className="p-2 bg-zinc-900 hover:bg-zinc-800 rounded-xl border border-zinc-800 text-zinc-400 hover:text-white transition"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white">
              {id ? 'Edit Automation Funnel' : 'Configure New DM Funnel'}
            </h1>
            <p className="text-xs text-zinc-400">
              Set keywords and design the 3-step gated DM sequence for your post.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-zinc-300">
            <input
              type="checkbox"
              checked={active}
              onChange={(e) => setActive(e.target.checked)}
              className="w-4 h-4 accent-purple-600 rounded"
            />
            <span>Active on Save</span>
          </label>
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="px-5 py-2.5 bg-purple-600 hover:bg-purple-500 text-white font-medium text-xs rounded-xl shadow-lg transition flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            <span>{loading ? 'Saving...' : 'Save Automation'}</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-rose-950/40 border border-rose-800 rounded-xl text-xs text-rose-300 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Main Grid: Form on Left, DM Phone Preview on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Form Column */}
        <form onSubmit={handleSubmit} className="lg:col-span-7 space-y-6">
          {/* 1. Selected Post Preview */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 flex items-center gap-4">
            {thumbnail ? (
              <img src={thumbnail} alt="Selected post" className="w-16 h-16 rounded-xl object-cover flex-shrink-0" />
            ) : (
              <div className="w-16 h-16 rounded-xl bg-zinc-800 flex items-center justify-center text-xs text-zinc-500">
                Post
              </div>
            )}
            <div className="flex-1 min-w-0">
              <span className="text-[11px] font-semibold text-purple-400 uppercase tracking-wider">
                Target Instagram Post
              </span>
              <p className="text-xs text-zinc-300 truncate mt-0.5">
                {caption || `Post ID: ${mediaId || 'None selected'}`}
              </p>
              {mediaPermalink && (
                <a
                  href={mediaPermalink}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[11px] text-zinc-500 hover:text-zinc-300 flex items-center gap-1 mt-1"
                >
                  <span>View on Instagram</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          </div>

          {/* 2. Trigger Keywords */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-4">
            <div>
              <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                <MessageCircle className="w-4 h-4 text-purple-400" />
                <span>1. Comment Keywords & Match Type</span>
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                When someone leaves a comment containing these words, the DM funnel triggers.
              </p>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={keywordInput}
                onChange={(e) => setKeywordInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddKeyword();
                  }
                }}
                placeholder="Type keyword (e.g. PDF, GUIDE) and press Enter"
                className="flex-1 bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2 text-xs text-zinc-200 focus:outline-none focus:border-purple-500"
              />
              <button
                type="button"
                onClick={handleAddKeyword}
                className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-xs text-zinc-200 font-medium rounded-xl transition flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </div>

            {/* Keyword Chips */}
            <div className="flex flex-wrap gap-2">
              {keywords.map((kw) => (
                <span
                  key={kw}
                  className="inline-flex items-center gap-1 px-3 py-1 bg-purple-950/70 border border-purple-800/80 text-purple-300 text-xs rounded-lg font-medium"
                >
                  {kw}
                  <button
                    type="button"
                    onClick={() => handleRemoveKeyword(kw)}
                    className="hover:text-white transition"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>

            {/* Match Type */}
            <div className="pt-2">
              <label className="text-xs text-zinc-400 block mb-1 font-medium">Match Behavior:</label>
              <select
                value={matchType}
                onChange={(e: any) => setMatchType(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:border-purple-500"
              >
                <option value="contains">Contains Keyword (e.g. "I want the PDF please")</option>
                <option value="exact_word">Exact Word Match (delimited by spaces)</option>
                <option value="exact_phrase">Exact Phrase Only</option>
              </select>
            </div>
          </div>

          {/* 3. Optional Public Reply under Comment */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-4">
            <div>
              <h2 className="text-sm font-semibold text-white">Public Comment Reply (Optional)</h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Automatically post a public reply under the commenter's text to prompt them to open their DMs.
              </p>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={publicReplyInput}
                onChange={(e) => setPublicReplyInput(e.target.value)}
                placeholder="Add reply variation (e.g. 'Check your DMs!')"
                className="flex-1 bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2 text-xs text-zinc-200 focus:outline-none focus:border-purple-500"
              />
              <button
                type="button"
                onClick={handleAddPublicReply}
                className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-xs text-zinc-200 font-medium rounded-xl transition flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </div>

            <div className="space-y-2">
              {publicReplies.map((reply, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-2.5 bg-zinc-950/70 border border-zinc-800 rounded-xl text-xs text-zinc-300"
                >
                  <span className="truncate pr-2">"{reply}"</span>
                  <button
                    type="button"
                    onClick={() => handleRemovePublicReply(index)}
                    className="text-zinc-500 hover:text-rose-400 transition"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* 4. Step 1: Follow Gate */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-4">
            <div>
              <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                <Users className="w-4 h-4 text-purple-400" />
                <span>Step 1: Follow Gate (Private DM)</span>
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                The initial DM sent to the commenter. They must follow your account to unlock the next step.
              </p>
            </div>

            <div>
              <label className="text-xs text-zinc-400 block mb-1">Message Text:</label>
              <textarea
                rows={3}
                value={step1Text}
                onChange={(e) => setStep1Text(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-xs text-zinc-200 focus:outline-none focus:border-purple-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-zinc-400 block mb-1">Quick Reply Button Label (max 20 chars):</label>
                <input
                  type="text"
                  maxLength={20}
                  value={step1Button}
                  onChange={(e) => setStep1Button(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="text-xs text-zinc-400 block mb-1">Retry Text (if not yet followed):</label>
                <input
                  type="text"
                  value={retryText}
                  onChange={(e) => setRetryText(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:border-purple-500"
                />
              </div>
            </div>
          </div>

          {/* 5. Step 2: WhatsApp Community Group */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-4">
            <div>
              <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                <MessageCircle className="w-4 h-4 text-emerald-400" />
                <span>Step 2: WhatsApp Community Group Invite</span>
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Delivered automatically as soon as the user is confirmed as a follower.
              </p>
            </div>

            <div>
              <label className="text-xs text-zinc-400 block mb-1">Message Text:</label>
              <textarea
                rows={2}
                value={step2Text}
                onChange={(e) => setStep2Text(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-xs text-zinc-200 focus:outline-none focus:border-purple-500"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-zinc-400 block mb-1">WhatsApp Group Invite Link:</label>
                <input
                  type="url"
                  placeholder="https://chat.whatsapp.com/..."
                  value={step2WhatsappLink}
                  onChange={(e) => setStep2WhatsappLink(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="text-xs text-zinc-400 block mb-1">Button Label (max 20 chars):</label>
                <input
                  type="text"
                  maxLength={20}
                  value={step2Button}
                  onChange={(e) => setStep2Button(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:border-purple-500"
                />
              </div>
            </div>
          </div>

          {/* 6. Step 3: Google Drive PDF Delivery */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-4">
            <div>
              <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                <FileText className="w-4 h-4 text-blue-400" />
                <span>Step 3: PDF Guide Delivery</span>
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Final step. Delivers the Google Drive share link directly in the DM.
              </p>
            </div>

            <div>
              <label className="text-xs text-zinc-400 block mb-1">Delivery Message Text:</label>
              <textarea
                rows={2}
                value={step3Text}
                onChange={(e) => setStep3Text(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-xs text-zinc-200 focus:outline-none focus:border-purple-500"
              />
            </div>

            <div>
              <label className="text-xs text-zinc-400 block mb-1">Google Drive PDF Link:</label>
              <input
                type="url"
                placeholder="https://drive.google.com/file/d/..."
                value={step3DriveLink}
                onChange={(e) => setStep3DriveLink(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:border-purple-500"
              />
              <span className="text-[11px] text-zinc-500 mt-1 block">
                Ensure link sharing is set to &ldquo;Anyone with the link can view&rdquo;.
              </span>
            </div>
          </div>
        </form>

        {/* Live DM Phone Simulator Preview on Right */}
        <div className="lg:col-span-5 sticky top-8 space-y-4">
          <div className="flex items-center justify-between px-2">
            <h3 className="text-sm font-semibold text-zinc-200 flex items-center gap-1.5">
              <span>Live Commenter DM Preview</span>
              <HelpCircle className="w-3.5 h-3.5 text-zinc-500" />
            </h3>
            <span className="text-[11px] text-purple-400 font-medium">Interactive Demo</span>
          </div>

          <DmPreviewSimulator
            creatorUsername={igAccount?.username || 'your_creator_account'}
            creatorProfilePic={igAccount?.profilePic}
            step1Text={step1Text}
            step1Button={step1Button}
            step2Text={step2Text}
            step2WhatsappLink={step2WhatsappLink}
            step2Button={step2Button}
            step3Text={step3Text}
            step3DriveLink={step3DriveLink}
            retryText={retryText}
          />
        </div>
      </div>
    </div>
  );
};
