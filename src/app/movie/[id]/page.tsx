'use client';

import React, { useRef } from 'react';
import { useParams } from 'next/navigation';
import { useMovieDetails } from '@/hooks/useTMDB';
import { DetailHero } from '@/components/DetailHero';
import dynamic from 'next/dynamic';

const VideoPlayer = dynamic(() => import('@/components/VideoPlayer').then(mod => mod.VideoPlayer), { ssr: false });
const CommentsSection = dynamic(() => import('@/components/CommentsSection').then(mod => mod.CommentsSection));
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
  const [isAvailable, setIsAvailable] = React.useState<boolean | null>(null);

  React.useEffect(() => {
    import('@/lib/tmdb-filter').then(({ checkMovieIsAvailableToStream }) => {
      checkMovieIsAvailableToStream(id).then((available) => {
        setIsAvailable(available);
      });
    });
  }, [id]);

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

      <div className="max-w-[1400px] mx-auto mt-8 px-4 md:px-8 space-y-12">
        <div ref={playerRef}>
          {isAvailable === false && (
            <div className="w-full max-w-5xl mx-auto mb-10">
              <div className="glass-panel border-orange-500/20 bg-orange-500/5 text-orange-200/90 rounded-2xl p-5 flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-orange-500/10 flex items-center justify-center flex-shrink-0">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
                    <line x1="12" y1="9" x2="12" y2="13"></line>
                    <line x1="12" y1="17" x2="12.01" y2="17"></line>
                  </svg>
                </div>
                <div className="flex-1">
                  <p className="text-sm md:text-base font-medium tracking-wide">
                    <strong className="text-orange-400">Digital release unconfirmed.</strong> The stream may be unavailable or not yet in HD quality.
                  </p>
                </div>
              </div>
            </div>
          )}

          <VideoPlayer
            mediaType="movie"
            tmdbId={movie.id}
            title={movie.title}
            posterPath={movie.poster_path}
          />
          <CommentsSection tmdbId={movie.id} mediaType="movie" />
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
