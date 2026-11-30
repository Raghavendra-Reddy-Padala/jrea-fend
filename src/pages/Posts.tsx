import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../api/client';
import { IgPost } from '../types';
import { Zap, Play, Image as ImageIcon, Layers, RefreshCw, AlertCircle } from 'lucide-react';

export const Posts: React.FC = () => {
  const { igAccount } = useAuth();
  const navigate = useNavigate();

  const [posts, setPosts] = useState<IgPost[]>([]);
  const [loading, setLoading] = useState(false);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadPosts = async (after?: string) => {
    if (!igAccount || igAccount.status !== 'connected') return;
    setLoading(true);
    setError(null);
    try {
      const res = await api.getPosts(18, after);
      if (after) {
        setPosts((prev) => [...prev, ...res.posts]);
      } else {
        setPosts(res.posts);
      }
      setNextCursor(res.paging?.cursors?.after || null);
    } catch (err: any) {
      setError(err.message || 'Failed to load posts from Instagram');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPosts();
  }, [igAccount]);

  if (!igAccount || igAccount.status !== 'connected') {
    return (
      <div className="max-w-xl mx-auto text-center py-20 space-y-4">
        <div className="w-14 h-14 bg-zinc-900 border border-zinc-800 rounded-2xl flex items-center justify-center mx-auto text-zinc-400">
          <AlertCircle className="w-7 h-7 text-amber-500" />
        </div>
        <h2 className="text-xl font-bold text-white">Instagram Not Connected</h2>
        <p className="text-sm text-zinc-400">
          Connect your Instagram account to view your recent posts and reels to attach automated DM funnels.
        </p>
        <button
          onClick={() => navigate('/connect')}
          className="px-5 py-2.5 bg-purple-600 hover:bg-purple-500 text-white text-sm font-medium rounded-xl transition"
        >
          Go to Connect Page
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">Select a Post or Reel</h1>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1">
            Pick a post to set up keyword-triggered private DMs, WhatsApp invites, and PDF downloads.
          </p>
        </div>
        <button
          onClick={() => loadPosts()}
          disabled={loading}
          className="self-start sm:self-auto px-3.5 py-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 text-xs font-medium rounded-xl transition flex items-center gap-2"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Media</span>
        </button>
      </div>

      {error && (
        <div className="p-4 bg-rose-950/40 border border-rose-800 rounded-xl text-sm text-rose-300">
          {error}
        </div>
      )}

      {/* Grid of Posts */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
        {posts.map((post) => {
          const displayImage = post.thumbnail_url || post.media_url || '/placeholder.jpg';
          return (
            <div
              key={post.id}
              onClick={() =>
                navigate('/rules/new', {
                  state: {
                    mediaId: post.id,
                    mediaPermalink: post.permalink,
                    thumbnail: displayImage,
                    caption: post.caption,
                  },
                })
              }
              className="group relative bg-zinc-900 border border-zinc-800/80 hover:border-purple-500/80 rounded-2xl overflow-hidden cursor-pointer transition transform hover:-translate-y-1 shadow-lg"
            >
              {/* Thumbnail Container */}
              <div className="relative aspect-square bg-zinc-950 overflow-hidden">
                <img
                  src={displayImage}
                  alt={post.caption || 'Instagram Post'}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                />

                {/* Media Type Icon Badge */}
                <div className="absolute top-2.5 right-2.5 bg-black/70 backdrop-blur-md p-1.5 rounded-lg text-white">
                  {post.media_type === 'VIDEO' ? (
                    <Play className="w-3.5 h-3.5 fill-white" />
                  ) : post.media_type === 'CAROUSEL_ALBUM' ? (
                    <Layers className="w-3.5 h-3.5" />
                  ) : (
                    <ImageIcon className="w-3.5 h-3.5" />
                  )}
                </div>

                {/* Active Automation Badge */}
                {post.hasActiveAutomation && (
                  <div className="absolute top-2.5 left-2.5 bg-purple-600/90 text-white text-[11px] font-semibold px-2 py-0.5 rounded-md flex items-center gap-1 shadow-md">
                    <Zap className="w-3 h-3 fill-white" />
                    <span>Active Rule</span>
                  </div>
                )}
              </div>

              {/* Caption and Date */}
              <div className="p-3">
                <p className="text-xs text-zinc-300 line-clamp-2 leading-relaxed">
                  {post.caption || '(No caption)'}
                </p>
                <div className="mt-2 flex items-center justify-between text-[11px] text-zinc-400">
                  <span>{new Date(post.timestamp).toLocaleDateString()}</span>
                  <span className="text-purple-400 font-medium group-hover:underline">Configure Funnel →</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Load More Button */}
      {nextCursor && (
        <div className="text-center pt-4">
          <button
            onClick={() => loadPosts(nextCursor)}
            disabled={loading}
            className="px-6 py-2.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-sm font-medium text-zinc-200 rounded-xl transition"
          >
            {loading ? 'Loading...' : 'Load More Posts'}
          </button>
        </div>
      )}
    </div>
  );
};
