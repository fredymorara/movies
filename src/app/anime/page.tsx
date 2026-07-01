'use client';

import React, { useState, useEffect } from 'react';
import { useDiscoverAnime } from '@/hooks/useTMDB';
import { MediaCard } from '@/components/MediaCard';
import { SkeletonCard } from '@/components/SkeletonLoader';
import { Pagination } from '@/components/Pagination';

export default function AnimePage() {
  const [sortBy, setSortBy] = useState('popularity.desc');
  const [page, setPage] = useState(1);

  // Reset page when sorting changes
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPage(1);
  }, [sortBy]);

  const {
    data,
    isLoading,
  } = useDiscoverAnime(page, sortBy);

  const results = data?.results || [];

  return (
    <div className="min-h-screen pt-24 pb-12 max-w-7xl mx-auto px-4 md:px-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 border-b border-border pb-6">
        <div>
          <h1 className="text-3xl md:text-5xl font-outfit font-bold text-white mb-2 capitalize">
            Anime
          </h1>
          <p className="text-zinc-400">
            Explore Japanese Animation
          </p>
        </div>

        {/* Sort Select */}
        <div className="flex items-center gap-3 bg-bg-secondary px-4 py-2 rounded-lg border border-border">
          <span className="text-sm text-zinc-400 font-medium">Sort by:</span>
          <select 
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="bg-transparent text-white text-sm font-medium focus:outline-none cursor-pointer"
          >
            <option value="popularity.desc" className="bg-bg-secondary text-white">Popularity (Desc)</option>
            <option value="popularity.asc" className="bg-bg-secondary text-white">Popularity (Asc)</option>
            <option value="vote_average.desc" className="bg-bg-secondary text-white">Rating (Desc)</option>
            <option value="vote_average.asc" className="bg-bg-secondary text-white">Rating (Asc)</option>
            <option value="first_air_date.desc" className="bg-bg-secondary text-white">Release Date (Newest)</option>
            <option value="first_air_date.asc" className="bg-bg-secondary text-white">Release Date (Oldest)</option>
          </select>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-6 animate-fade-in">
        {isLoading ? (
          <>
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((n) => (
              <SkeletonCard key={n} />
            ))}
          </>
        ) : (
          results.map((item, index) => (
            <MediaCard
              key={`${item.id}-${index}`}
              id={item.id}
              title={item.name || ''}
              posterPath={item.poster_path}
              voteAverage={item.vote_average}
              releaseDate={item.first_air_date}
              mediaType="tv"
            />
          ))
        )}
      </div>

      {/* Pagination */}
      {!isLoading && data && data.total_pages > 1 && (
        <Pagination
          currentPage={data.page}
          totalPages={data.total_pages}
          onPageChange={(p) => {
            setPage(p);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}

      {/* Empty State */}
      {!isLoading && results.length === 0 && (
        <div className="text-center py-20">
          <h3 className="text-2xl font-bold text-zinc-500 mb-2">No results found</h3>
          <p className="text-zinc-600">Try changing your sort criteria or check back later.</p>
        </div>
      )}
    </div>
  );
}
