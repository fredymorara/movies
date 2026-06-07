'use client';

import React from 'react';
import { useWatchlist } from '@/hooks/useWatchlist';
import Link from 'next/link';
import { MediaCard } from './MediaCard';
import { Loader2, Bookmark, X } from 'lucide-react';
import { SkeletonGrid } from './SkeletonLoader';

export const WatchlistGrid = () => {
  const { watchlist, loading, toggleWatchlist } = useWatchlist();

  if (loading) {
    return (
      <div className="animate-fade-in">
        <div className="flex items-center justify-between mb-8 pb-4 border-b border-white/5">
          <div>
            <h2 className="text-2xl font-outfit font-bold text-white mb-1">My Watchlist</h2>
            <div className="h-4 w-48 bg-white/10 rounded animate-pulse"></div>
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
          You haven't saved any movies or TV shows yet. Explore our catalog and add items you want to watch later!
        </p>
        <Link 
          href="/"
          className="bg-accent-red hover:bg-accent-red/80 text-white font-bold px-8 py-3 rounded-full transition-colors shadow-[0_0_20px_rgba(239,68,68,0.3)]"
        >
          Explore Catalog
        </Link>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-8 pb-4 border-b border-white/5">
        <div>
          <h2 className="text-2xl font-outfit font-bold text-white mb-1">My Watchlist</h2>
          <p className="text-zinc-400 text-sm">You have {watchlist.length} items saved to watch later.</p>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6">
        {watchlist.map((item) => (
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
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                toggleWatchlist({
                  tmdbId: item.tmdbId,
                  mediaType: item.mediaType,
                  title: item.title,
                  posterPath: item.posterPath
                });
              }}
              className="absolute -top-3 -right-3 w-8 h-8 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg z-10 scale-90 group-hover:scale-100"
              title="Remove from Watchlist"
            >
              <X size={16} strokeWidth={3} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
