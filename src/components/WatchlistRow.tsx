'use client';

import React from 'react';
import { useWatchlist } from '@/hooks/useWatchlist';
import { ContentRow } from './ContentRow';
import { MediaCard } from './MediaCard';
import { Bookmark } from 'lucide-react';
import { SkeletonRow } from './SkeletonLoader';

interface WatchlistRowProps {
  filterMediaType?: 'movie' | 'tv' | 'anime';
}

export const WatchlistRow: React.FC<WatchlistRowProps> = ({ filterMediaType }) => {
  const { watchlist, loading } = useWatchlist();

  if (loading) {
    return (
      <div className="py-2">
        <h2 className="text-2xl md:text-3xl font-outfit font-black text-white mb-4 pl-6 md:pl-12 tracking-tight">
          My List
        </h2>
        <SkeletonRow />
      </div>
    );
  }

  const filteredWatchlist = filterMediaType 
    ? watchlist.filter(item => item.mediaType === filterMediaType)
    : watchlist;

  if (filteredWatchlist.length === 0) {
    return null;
  }

  return (
    <div className="py-2">
      <ContentRow title="My List" icon={<Bookmark className="text-accent-red" size={24} />}>
        {filteredWatchlist.map((item) => (
          <MediaCard
            key={`${item.mediaType}-${item.tmdbId}`}
            id={item.tmdbId}
            title={item.title}
            posterPath={item.posterPath}
            mediaType={item.mediaType}
            voteAverage={0}
          />
        ))}
      </ContentRow>
    </div>
  );
};
