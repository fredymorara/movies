'use client';

import React, { useRef } from 'react';
import { useParams } from 'next/navigation';
import { useMovieDetails } from '@/hooks/useTMDB';
import { DetailHero } from '@/components/DetailHero';
import { VideoPlayer } from '@/components/VideoPlayer';
import { CastCarousel } from '@/components/CastCarousel';
import { ContentRow } from '@/components/ContentRow';
import { MediaCard } from '@/components/MediaCard';
import { SkeletonDetail, SkeletonRow } from '@/components/SkeletonLoader';
import { MediaItem } from '@/lib/tmdb-types';

export default function MoviePage() {
  const params = useParams();
  const id = Number(params.id);
  const { data: movie, isLoading, error } = useMovieDetails(id);
  const playerRef = useRef<HTMLDivElement>(null);

  const handlePlay = () => {
    if (playerRef.current) {
      playerRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  if (isLoading) {
    return <SkeletonDetail />;
  }

  if (error || !movie) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-accent-red mb-4">Error Loading Movie</h1>
          <button 
            onClick={() => window.history.back()}
            className="px-6 py-2 bg-bg-secondary hover:bg-bg-hover text-white rounded transition-colors"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-12 animate-fade-in">
      <DetailHero
        id={movie.id}
        title={movie.title}
        tagline={movie.tagline}
        backdropPath={movie.backdrop_path}
        posterPath={movie.poster_path}
        voteAverage={movie.vote_average}
        runtime={movie.runtime}
        releaseDate={movie.release_date}
        genres={movie.genres || []}
        overview={movie.overview}
        mediaType="movie"
        onPlay={handlePlay}
      />

      <div className="max-w-7xl mx-auto mt-8 space-y-12">
        <div ref={playerRef}>
          <VideoPlayer
            mediaType="movie"
            tmdbId={movie.id}
            title={movie.title}
            posterPath={movie.poster_path}
          />
        </div>

        {movie.credits?.cast && movie.credits.cast.length > 0 && (
          <CastCarousel cast={movie.credits.cast} />
        )}

        {movie.similar?.results && movie.similar.results.length > 0 && (
          <ContentRow title="Similar Movies">
            {movie.similar.results.map((item: MediaItem) => (
              <MediaCard
                key={`similar-${item.id}`}
                id={item.id}
                title={item.title || ''}
                posterPath={item.poster_path}
                voteAverage={item.vote_average}
                releaseDate={item.release_date}
                mediaType="movie"
              />
            ))}
          </ContentRow>
        )}

        {movie.recommendations?.results && movie.recommendations.results.length > 0 && (
          <ContentRow title="Recommended For You">
            {movie.recommendations.results.map((item: MediaItem) => (
              <MediaCard
                key={`rec-${item.id}`}
                id={item.id}
                title={item.title || ''}
                posterPath={item.poster_path}
                voteAverage={item.vote_average}
                releaseDate={item.release_date}
                mediaType="movie"
              />
            ))}
          </ContentRow>
        )}
      </div>
    </div>
  );
}
