'use client';

import React from 'react';
import Link from 'next/link';
import { useGenres } from '@/hooks/useTMDB';
import { Genre } from '@/lib/tmdb-types';

export default function GenresPage() {
  const { data: movieData, isLoading: isLoadingMovies } = useGenres('movie');
  const { data: tvData, isLoading: isLoadingTv } = useGenres('tv');

  const movieGenres = movieData?.genres || [];
  const tvGenres = tvData?.genres || [];

  // Map of genre IDs to gradient classes for visual variety
  const getGradientForId = (id: number) => {
    const colors = [
      'from-red-900/40 to-red-600/40',
      'from-green-900/40 to-green-600/40',
      'from-blue-900/40 to-blue-600/40',
      'from-purple-900/40 to-purple-600/40',
      'from-orange-900/40 to-orange-600/40',
      'from-teal-900/40 to-teal-600/40',
    ];
    // Deterministic random-looking selection based on ID
    const index = (id * 13) % colors.length;
    return colors[index];
  };

  const renderGenreGrid = (genres: Genre[], type: 'movie' | 'tv') => {
    if (genres.length === 0) return null;
    
    return (
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6 animate-fade-in">
        <Link
          href={`/genre/${type}/all`}
          className="group relative h-32 md:h-40 rounded-xl overflow-hidden bg-bg-secondary border border-border hover:border-white/40 hover:scale-105 transition-all duration-300 flex items-center justify-center shadow-lg"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-zinc-800/50 to-zinc-600/50 group-hover:opacity-80 transition-opacity"></div>
          <h3 className="relative z-10 text-xl md:text-2xl font-bold text-white tracking-wide">
            All {type === 'movie' ? 'Movies' : 'TV Shows'}
          </h3>
        </Link>
        
        {genres.map((genre) => (
          <Link
            key={genre.id}
            href={`/genre/${type}/${genre.id}`}
            className="group relative h-32 md:h-40 rounded-xl overflow-hidden bg-bg-secondary border border-border hover:border-white/40 hover:scale-105 transition-all duration-300 flex items-center justify-center shadow-lg"
          >
            <div className={`absolute inset-0 bg-gradient-to-br ${getGradientForId(genre.id)} group-hover:opacity-100 opacity-70 transition-opacity`}></div>
            <h3 className="relative z-10 text-xl md:text-2xl font-bold text-white tracking-wide group-hover:scale-110 transition-transform text-center px-4">
              {genre.name}
            </h3>
          </Link>
        ))}
      </div>
    );
  };

  const SkeletonGrid = () => (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
      {[...Array(8)].map((_, i) => (
        <div key={i} className="h-32 md:h-40 rounded-xl skeleton-shimmer"></div>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen pt-24 pb-16 max-w-7xl mx-auto px-4 md:px-8">
      <h1 className="text-3xl md:text-5xl font-outfit font-bold text-center mb-12">
        Browse by Genre
      </h1>

      <div className="mb-16">
        <h2 className="text-2xl md:text-3xl font-outfit font-bold text-white mb-8 pl-4 border-l-4 border-accent-red">
          Movie Genres
        </h2>
        {isLoadingMovies ? <SkeletonGrid /> : renderGenreGrid(movieGenres, 'movie')}
      </div>

      <div>
        <h2 className="text-2xl md:text-3xl font-outfit font-bold text-white mb-8 pl-4 border-l-4 border-accent-green">
          TV Show Genres
        </h2>
        {isLoadingTv ? <SkeletonGrid /> : renderGenreGrid(tvGenres, 'tv')}
      </div>
    </div>
  );
}
