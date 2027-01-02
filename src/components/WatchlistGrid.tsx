'use client';

import { useState } from 'react';
import { useWatchlist } from '@/hooks/useWatchlist';
import Link from 'next/link';
import { MediaCard } from './MediaCard';
import { Bookmark, X } from 'lucide-react';
import { SkeletonGrid } from './SkeletonLoader';

export const WatchlistGrid = () => {
  const { watchlist, loading, toggleWatchlist } = useWatchlist();
  const [filter, setFilter] = useState<'all' | 'movie' | 'tv'>('all');

  if (loading) {
    return (
      <div className="animate-fade-in">
        <div className="flex items-center justify-between mb-8 pb-4 border-b border-white/10">
          <div>
            <h2 className="inline-flex items-center gap-2.5 text-2xl font-outfit font-bold text-white mb-1">
              <span className="h-5 w-1 rounded-full bg-accent-red shadow-[0_0_12px_rgba(225,29,72,0.65)]" aria-hidden="true" />
              <span>My Watchlist</span>
            </h2>
            <div className="h-4 w-48 rounded skeleton-shimmer mt-1" />
          </div>
        </div>
        <SkeletonGrid />
      </div>
    );
  }

  if (watchlist.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center animate-fade-in">
        <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center mb-6 border border-white/10">
          <Bookmark className="w-10 h-10 text-zinc-500" />
        </div>
        <h2 className="text-2xl font-outfit font-bold text-white mb-3">Your Watchlist is Empty</h2>
        <p className="text-zinc-400 max-w-md mx-auto mb-8">
          You haven&apos;t saved any movies or TV shows yet. Explore our catalog and add items you want to watch later!
        </p>
        <Link
          href="/"
          className="bg-accent-red hover:bg-accent-red-light text-white font-bold px-8 py-3 rounded-full active:scale-95 transition-[background-color,color,transform] shadow-[0_0_20px_rgba(225,29,72,0.3)]"
        >
          Explore Catalog
        </Link>
      </div>
    );
  }

  const movieCount = watchlist.filter((item) => item.mediaType === 'movie').length;
  const tvCount = watchlist.filter((item) => item.mediaType === 'tv').length;
  const filteredWatchlist =
    filter === 'all' ? watchlist : watchlist.filter((item) => item.mediaType === filter);

  return (
    <div className="animate-fade-in space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-white/10">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="inline-flex items-center gap-2.5 text-2xl font-outfit font-bold text-white tracking-tight">
              <span className="h-5 w-1 rounded-full bg-accent-red shadow-[0_0_12px_rgba(225,29,72,0.65)]" aria-hidden="true" />
              <span>My Watchlist</span>
            </h2>
            <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-xs font-semibold text-zinc-300">
              {watchlist.length}
            </span>
          </div>
          <p className="text-zinc-400 text-sm mt-1">
            Movies and series saved to watch later.
          </p>
        </div>

        <div className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] p-1 self-start sm:self-auto">
          {(
            [
              { key: 'all', label: `All (${watchlist.length})` },
              { key: 'movie', label: `Movies (${movieCount})` },
              { key: 'tv', label: `TV (${tvCount})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold active:scale-95 transition-[background-color,color,transform] ${
                filter === tab.key
                  ? 'bg-accent-red text-white shadow-[0_0_14px_rgba(225,29,72,0.3)]'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {filteredWatchlist.length === 0 ? (
        <div className="py-16 text-center text-sm text-zinc-400">
          No {filter === 'movie' ? 'movies' : 'TV shows'} in your watchlist yet.
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-4 md:gap-5">
          {filteredWatchlist.map((item) => (
            <div key={item.id} className="relative group">
              <MediaCard
                id={item.tmdbId}
                title={item.title}
                posterPath={item.posterPath}
                mediaType={item.mediaType}
                voteAverage={0}
              />
              {/* Quick Remove Button Overlay */}
              <button
                type="button"
                aria-label={`Remove ${item.title} from watchlist`}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  toggleWatchlist({
                    tmdbId: item.tmdbId,
                    mediaType: item.mediaType,
                    title: item.title,
                    posterPath: item.posterPath,
                  });
                }}
                className="absolute -top-2.5 -right-2.5 w-8 h-8 rounded-full bg-black/85 hover:bg-accent-red border border-white/15 text-white flex items-center justify-center opacity-100 sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100 active:scale-90 transition-[opacity,background-color,transform] shadow-lg z-10"
                title="Remove from Watchlist"
              >
                <X size={15} strokeWidth={2.5} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
