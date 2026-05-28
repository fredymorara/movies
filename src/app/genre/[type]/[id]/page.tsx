'use client';

import React, { useState } from 'react';
import { useParams } from 'next/navigation';
import { useDiscoverInfinite, useGenres, useTrending, usePopular, useTopRated } from '@/hooks/useTMDB';
import { MediaCard } from '@/components/MediaCard';
import { SkeletonCard } from '@/components/SkeletonLoader';

export default function GenreCategoryPage() {
  const params = useParams();
  const type = params.type as 'movie' | 'tv';
  const idStr = params.id as string;
  
  // Is this the "all" view?
  const isAll = idStr === 'all';
  const genreId = isAll ? 0 : Number(idStr);

  const { data: genresData } = useGenres(type);
  const genreName = isAll 
    ? `All ${type === 'movie' ? 'Movies' : 'TV Shows'}`
    : genresData?.genres?.find(g => g.id === genreId)?.name || 'Loading...';

  const [sortBy, setSortBy] = useState('popularity.desc');

  // Handle the "all" view vs specific genre view
  // Note: the hooks fetch data, we need to handle "all" correctly.
  // For 'all', discover with no genre filter usually works, but if we want "trending/popular" we can use standard endpoints
  // But discover works fine without genre filter too (we'd just omit with_genres)
  
  const {
    data,
    isLoading,
    isFetchingNextPage,
    fetchNextPage,
    hasNextPage
  } = useDiscoverInfinite(type, genreId, sortBy);

  // Load more sentinel ref
  const observerRef = React.useRef<IntersectionObserver | null>(null);
  const loadMoreRef = React.useCallback((node: HTMLDivElement | null) => {
    if (isLoading) return;
    if (observerRef.current) observerRef.current.disconnect();
    
    observerRef.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasNextPage) {
        fetchNextPage();
      }
    });
    
    if (node) observerRef.current.observe(node);
  }, [isLoading, hasNextPage, fetchNextPage]);

  // Extract all results from infinite pages
  const results = data?.pages.flatMap(page => page.results) || [];

  return (
    <div className="min-h-screen pt-24 pb-12 max-w-7xl mx-auto px-4 md:px-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 border-b border-border pb-6">
        <div>
          <h1 className="text-3xl md:text-5xl font-outfit font-bold text-white mb-2 capitalize">
            {genreName}
          </h1>
          <p className="text-zinc-400">
            Explore {type === 'movie' ? 'movies' : 'TV shows'} in this category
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
            {type === 'movie' ? (
              <>
                <option value="primary_release_date.desc" className="bg-bg-secondary text-white">Release Date (Newest)</option>
                <option value="primary_release_date.asc" className="bg-bg-secondary text-white">Release Date (Oldest)</option>
              </>
            ) : (
              <>
                <option value="first_air_date.desc" className="bg-bg-secondary text-white">Release Date (Newest)</option>
                <option value="first_air_date.asc" className="bg-bg-secondary text-white">Release Date (Oldest)</option>
              </>
            )}
          </select>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-6">
        {results.map((item, index) => (
          <MediaCard
            key={`${item.id}-${index}`} // Index fallback for duplicate IDs in TMDB pagination
            id={item.id}
            title={type === 'movie' ? (item.title || '') : (item.name || '')}
            posterPath={item.poster_path}
            voteAverage={item.vote_average}
            releaseDate={type === 'movie' ? item.release_date : item.first_air_date}
            mediaType={type}
          />
        ))}
        
        {/* Loading Skeletons */}
        {(isLoading || isFetchingNextPage) && (
          <>
            {[...Array(6)].map((_, i) => (
              <SkeletonCard key={`skeleton-${i}`} />
            ))}
          </>
        )}
      </div>

      {/* Empty State */}
      {!isLoading && results.length === 0 && (
        <div className="text-center py-20">
          <h3 className="text-2xl font-bold text-zinc-500 mb-2">No results found</h3>
          <p className="text-zinc-600">Try changing your sort criteria or check back later.</p>
        </div>
      )}

      {/* Intersection Observer Target for Infinite Scroll */}
      <div ref={loadMoreRef} className="h-10 mt-8" />
    </div>
  );
}
