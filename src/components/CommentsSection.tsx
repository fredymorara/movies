/* eslint-disable react-hooks/purity, @next/next/no-img-element */
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { AuthModal } from './AuthModal';
import { MessageSquare, Send, Loader2 } from 'lucide-react';
import { config } from '@/lib/config';

interface Comment {
  id: string;
  content: string;
  createdAt: string;
  user: {
    id: string;
    name: string;
    avatarUrl: string | null;
  };
}

interface CommentsSectionProps {
  tmdbId: number;
  mediaType: 'movie' | 'tv';
  season?: number;
  episode?: number;
}

const API_URL = config.apiUrl;

export const CommentsSection: React.FC<CommentsSectionProps> = ({
  tmdbId,
  mediaType,
  season,
  episode,
}) => {
  const { user } = useAuth();
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');

  const fetchComments = useCallback(
    async (cursor?: string) => {
      try {
        let url = `${API_URL}/comments?tmdbId=${tmdbId}&mediaType=${mediaType}&sort=${sortOrder}`;
        if (season !== undefined) url += `&season=${season}`;
        if (episode !== undefined) url += `&episode=${episode}`;
        if (cursor) url += `&cursor=${cursor}`;

        const res = await fetch(url);
        if (res.ok) {
          const data = await res.json();
          if (cursor) {
            setComments((prev) => [...prev, ...data.comments]);
          } else {
            setComments(data.comments);
          }
          setNextCursor(data.nextCursor);
        }
      } catch (e) {
        // Silenced for now as backend is not running
        // console.error('Failed to fetch comments', e);
      } finally {
        setLoading(false);
      }
    },
    [tmdbId, mediaType, season, episode, sortOrder]
  );

  useEffect(() => {
    // When sortOrder changes, reset comments array
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setComments([]);
    setNextCursor(null);
    setLoading(true);
    fetchComments();
  }, [fetchComments, sortOrder]);

  const handleSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user) {
      setIsAuthModalOpen(true);
      return;
    }
    if (!newComment.trim()) return;

    setSubmitting(true);
    try {
      const res = await fetch(`${API_URL}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          tmdbId,
          mediaType,
          season,
          episode,
          content: newComment,
        }),
      });

      if (res.ok) {
        const addedComment = await res.json();
        setComments([addedComment, ...comments]);
        setNewComment('');
      }
    } catch (e) {
      console.error('Failed to post comment', e);
    } finally {
      setSubmitting(false);
    }
  };

  const timeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
    
    let interval = seconds / 31536000;
    if (interval > 1) return Math.floor(interval) + ' years ago';
    interval = seconds / 2592000;
    if (interval > 1) return Math.floor(interval) + ' months ago';
    interval = seconds / 86400;
    if (interval > 1) return Math.floor(interval) + ' days ago';
    interval = seconds / 3600;
    if (interval > 1) return Math.floor(interval) + ' hours ago';
    interval = seconds / 60;
    if (interval > 1) return Math.floor(interval) + ' mins ago';
    return Math.floor(seconds) + ' seconds ago';
  };

  return (
    <div className="w-full mt-8">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <MessageSquare className="text-accent-red" size={28} />
          <h2 className="text-2xl md:text-3xl font-outfit font-bold text-white">
            Comments <span className="text-zinc-500 font-normal text-xl ml-2">({comments.length})</span>
          </h2>
        </div>
        
        <select
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value as 'desc' | 'asc')}
          className="bg-[#111111] border border-white/10 text-zinc-300 text-sm rounded-lg focus-visible:ring-accent-red focus:border-accent-red block px-3 py-2 cursor-pointer outline-none"
        >
          <option value="desc">Newest First</option>
          <option value="asc">Oldest First</option>
        </select>
      </div>

      {/* Comment Input Box */}
      <div className="mb-10 flex gap-4">
        <div className="w-12 h-12 rounded-full bg-zinc-800 shrink-0 flex items-center justify-center text-zinc-400 overflow-hidden border border-white/10">
          {(() => {
            if (user?.avatarUrl) {
              return <img src={user.avatarUrl} alt={user.name} className="w-full h-full object-cover" />;
            }
            if (user) {
              return <span className="font-bold text-white text-lg">{user.name.charAt(0).toUpperCase()}</span>;
            }
            return <MessageSquare size={20} />;
          })()}
        </div>
        
        <div className="flex-1">
          {user ? (
            <form onSubmit={handleSubmit} className="relative">
              <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Add a comment..."
                className="w-full bg-[#111111] border border-white/10 rounded-2xl p-4 text-white placeholder-zinc-500 focus:outline-none focus:border-accent-red/50 focus-visible:ring-1 focus-visible:ring-accent-red/50 transition-all min-h-[100px] resize-y"
              />
              <div className="absolute bottom-3 right-3">
                <button
                  type="submit"
                  disabled={!newComment.trim() || submitting}
                  className="bg-white text-black hover:bg-accent-red hover:text-white disabled:opacity-50 disabled:hover:bg-white disabled:hover:text-black p-2 rounded-xl transition-all flex items-center justify-center"
                >
                  {submitting ? <Loader2 className="animate-spin" size={20} /> : <Send size={20} />}
                </button>
              </div>
            </form>
          ) : (
            <button 
              type="button"
              onClick={() => setIsAuthModalOpen(true)}
              className="w-full bg-[#111111] border border-white/10 rounded-2xl p-4 text-zinc-500 min-h-[100px] flex items-center justify-center cursor-pointer hover:border-white/30 transition-all group"
            >
              <div className="text-center">
                <p className="mb-2">You must be logged in to leave a comment.</p>
                <span className="text-accent-red font-medium group-hover:underline">Sign In / Sign Up</span>
              </div>
            </button>
          )}
        </div>
      </div>

      {/* Comments List */}
      <div className="space-y-6 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
        {(() => {
          if (loading) {
            return (
              <div className="flex justify-center py-12">
                <Loader2 className="animate-spin text-accent-red" size={32} />
              </div>
            );
          }
          if (comments.length === 0) {
            return (
              <div className="text-center py-12 border border-white/5 bg-white/5 rounded-3xl">
                <MessageSquare className="mx-auto text-zinc-600 mb-4" size={48} />
                <h3 className="text-xl font-medium text-white mb-2">No comments yet</h3>
                <p className="text-zinc-400">Be the first to share your thoughts!</p>
              </div>
            );
          }
          return (
            <>
              {comments.map((comment) => (
                <div key={comment.id} className="flex gap-4">
                  <div className="w-12 h-12 rounded-full bg-zinc-800 shrink-0 flex items-center justify-center overflow-hidden border border-white/10">
                    {comment.user.avatarUrl ? (
                      <img src={comment.user.avatarUrl} alt={comment.user.name} className="w-full h-full object-cover" />
                    ) : (
                      <span className="font-bold text-white">{comment.user.name.charAt(0).toUpperCase()}</span>
                    )}
                  </div>
                  <div className="flex-1 bg-white/5 border border-white/5 rounded-2xl rounded-tl-sm p-4">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="font-bold text-white">{comment.user.name}</span>
                      <span className="text-xs text-zinc-500">{timeAgo(comment.createdAt)}</span>
                    </div>
                    <p className="text-zinc-300 leading-relaxed whitespace-pre-wrap">{comment.content}</p>
                  </div>
                </div>
              ))}

              {nextCursor && (
                <div className="flex justify-center pt-6">
                  <button
                    onClick={() => fetchComments(nextCursor)}
                    className="px-6 py-2 rounded-full border border-white/20 hover:bg-white/10 text-white font-medium transition-colors"
                  >
                    Load More
                  </button>
                </div>
              )}
            </>
          );
        })()}
      </div>

      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
    </div>
  );
};
