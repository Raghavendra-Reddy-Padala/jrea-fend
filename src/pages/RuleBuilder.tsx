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

  const [keywords, setKeywords] = useState<string[]>(['PDF', 'GUIDE', 'pdf', 'Pdf']);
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
    "Hey! It looks like you're not following our profile yet 😅\n\nPlease tap \"Visit Profile\" below to follow us, then tap \"I'm following ✅\"!"
  );

  // Step 2: Immediate PDF Delivery (Google Drive)
  const [step3Text, setStep3Text] = useState(
    "You're all set! Here is your download link for the PDF guide. All the best for your future! 🚀"
  );
  const [step3DriveLink, setStep3DriveLink] = useState('https://drive.google.com/file/d/sample-doc-id/view');

  // Step 3: WhatsApp Community Group Invite (Soft Upsell, 1 button)
  const [step2Text, setStep2Text] = useState(
    '🎉 Please join our VIP WhatsApp Community for more free study material, model question papers, previous year papers, and exam updates!'
  );
  const [step2WhatsappLink, setStep2WhatsappLink] = useState('https://chat.whatsapp.com/sample-code-xyz');
  const [step2Button, setStep2Button] = useState('Join WhatsApp Group 🚀');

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
          setStep2Button(found.step2?.buttonLabel || 'Join WhatsApp Group 🚀');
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
    if (!step3DriveLink.includes('drive.google.com')) {
      setError('PDF link must be a valid Google Drive URL (drive.google.com).');
      return;
    }
    if (step2WhatsappLink && !step2WhatsappLink.includes('chat.whatsapp.com')) {
      setError('WhatsApp Link must be a valid chat.whatsapp.com URL.');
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
      setError(err.message || 'Failed to save automation');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="p-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-xl text-zinc-400 hover:text-white transition"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
              {id ? 'Edit Automation Funnel' : 'Create High-Converting Automation'}
            </h1>
            <p className="text-xs sm:text-sm text-zinc-400 mt-0.5">
              Follow Gate → Instant PDF Reward → WhatsApp Community Upsell
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleSubmit}
          disabled={loading}
          className="w-full sm:w-auto px-5 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-semibold rounded-xl transition flex items-center justify-center gap-2 shadow-lg"
        >
          <Save className="w-4 h-4" />
          <span>{loading ? 'Saving Funnel...' : id ? 'Update Automation' : 'Save & Activate Funnel'}</span>
        </button>
      </div>

      {error && (
        <div className="p-3.5 bg-rose-950/70 border border-rose-800 rounded-xl text-xs text-rose-300 flex items-center gap-2 animate-in fade-in">
          <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Main Grid: Form on Left, Live DM Simulator on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Configuration Form */}
        <form onSubmit={handleSubmit} className="lg:col-span-7 space-y-5">
          {/* 1. Target Post or Reel */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 sm:p-5 space-y-3">
            <h2 className="text-sm font-semibold text-white flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-purple-500"></span>
              <span>1. Target Instagram Post / Reel</span>
            </h2>

            {mediaId ? (
              <div className="flex items-center gap-3.5 p-3 bg-zinc-950/70 border border-zinc-800 rounded-xl">
                {thumbnail && (
                  <img src={thumbnail} alt="preview" className="w-14 h-14 object-cover rounded-lg flex-shrink-0" />
                )}
                <div className="min-w-0 flex-1">
                  <div className="text-xs text-zinc-300 line-clamp-2">{caption || 'Selected Instagram Media'}</div>
                  <div className="text-[11px] text-zinc-500 font-mono mt-1">ID: {mediaId}</div>
                </div>
                {mediaPermalink && (
                  <a
                    href={mediaPermalink}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2 text-zinc-400 hover:text-white transition flex-shrink-0"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}
              </div>
            ) : (
              <div className="p-4 bg-zinc-950/50 border border-dashed border-zinc-800 rounded-xl text-center space-y-2">
                <p className="text-xs text-zinc-400">No post selected yet.</p>
                <button
                  type="button"
                  onClick={() => navigate('/posts')}
                  className="px-3.5 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold text-zinc-200 rounded-lg transition"
                >
                  Browse Your Posts & Reels
                </button>
              </div>
            )}
          </div>

          {/* 2. Trigger Keywords */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 sm:p-5 space-y-3.5">
            <div>
              <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
                <span>2. Comment Trigger Keywords</span>
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                When a user leaves a comment containing any of these keywords, the automation begins.
              </p>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Type keyword e.g. PDF, guide..."
                value={keywordInput}
                onChange={(e) => setKeywordInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddKeyword();
                  }
                }}
                className="flex-1 bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:border-purple-500"
              />
              <button
                type="button"
                onClick={handleAddKeyword}
                className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-semibold rounded-xl transition flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              {keywords.map((kw) => (
                <span
                  key={kw}
                  className="inline-flex items-center gap-1.5 px-3 py-1 bg-purple-950/60 border border-purple-800 text-purple-300 text-xs font-medium rounded-full"
                >
                  <span>{kw}</span>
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

            <div className="pt-2">
              <label className="text-xs text-zinc-400 block mb-1">Match Type:</label>
              <select
                value={matchType}
                onChange={(e) => setMatchType(e.target.value as any)}
                className="bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:border-purple-500"
              >
                <option value="contains">Contains Keyword (Recommended)</option>
                <option value="exact_word">Exact Word</option>
                <option value="exact_phrase">Exact Phrase</option>
              </select>
            </div>
          </div>

          {/* 3. Public Comment Replies */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 sm:p-5 space-y-3.5">
            <div>
              <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-teal-500"></span>
                <span>3. Public Comment Replies</span>
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Automatically reply to the user's comment under your post. One reply is picked at random.
              </p>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                placeholder="e.g. Sent you a DM! Check your inbox 📥"
                value={publicReplyInput}
                onChange={(e) => setPublicReplyInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddPublicReply();
                  }
                }}
                className="flex-1 bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:border-purple-500"
              />
              <button
                type="button"
                onClick={handleAddPublicReply}
                className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-semibold rounded-xl transition flex items-center gap-1.5"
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
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 sm:p-5 space-y-4">
            <div>
              <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                <Users className="w-4 h-4 text-purple-400" />
                <span>Step 1: Follow Gate (Private DM)</span>
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Sent immediately in DM. Includes "Visit Profile" button and "I'm following ✅" button.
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-zinc-400 block mb-1">Confirmation Button Label (max 20 chars):</label>
                <input
                  type="text"
                  maxLength={20}
                  value={step1Button}
                  onChange={(e) => setStep1Button(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="text-xs text-zinc-400 block mb-1">Retry Text (if user hasn't followed):</label>
                <input
                  type="text"
                  value={retryText}
                  onChange={(e) => setRetryText(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:border-purple-500"
                />
              </div>
            </div>
          </div>

          {/* 5. Step 2: Instant PDF Delivery (Google Drive) */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 sm:p-5 space-y-4">
            <div>
              <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                <FileText className="w-4 h-4 text-blue-400" />
                <span>Step 2: Instant PDF Delivery (Google Drive)</span>
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Delivered <strong>immediately</strong> as soon as the user confirms their follow! Zero drop-offs.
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
                Make sure sharing is set to &ldquo;Anyone with the link can view&rdquo;.
              </span>
            </div>
          </div>

          {/* 6. Step 3: VIP WhatsApp Community Invite (Soft Upsell) */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 sm:p-5 space-y-4">
            <div>
              <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                <MessageCircle className="w-4 h-4 text-emerald-400" />
                <span>Step 3: WhatsApp Community Group Invitation</span>
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Sent right after the PDF with 1-click button. Students get their PDF first and willingly join WhatsApp for more materials!
              </p>
            </div>

            <div>
              <label className="text-xs text-zinc-400 block mb-1">Invite Message Text:</label>
              <textarea
                rows={2}
                value={step2Text}
                onChange={(e) => setStep2Text(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-xs text-zinc-200 focus:outline-none focus:border-purple-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-zinc-400 block mb-1">WhatsApp Group Link:</label>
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
        </form>

        {/* Live DM Phone Simulator Preview on Right */}
        <div className="lg:col-span-5 lg:sticky lg:top-8 space-y-4 pt-4 lg:pt-0">
          <div className="flex items-center justify-between px-2">
            <h3 className="text-sm font-semibold text-zinc-200 flex items-center gap-1.5">
              <span>Live Commenter DM Preview</span>
              <HelpCircle className="w-3.5 h-3.5 text-zinc-500" />
            </h3>
            <span className="text-[11px] text-purple-400 font-medium">Interactive Demo</span>
          </div>

          <DmPreviewSimulator
            creatorUsername={igAccount?.username || 'jrexcellenceacademy'}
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
