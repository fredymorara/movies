'use client';

import React, { useRef } from 'react';
import { useParams } from 'next/navigation';
import { useMovieDetails } from '@/hooks/useTMDB';
import { DetailHero } from '@/components/DetailHero';
import { VideoPlayer } from '@/components/VideoPlayer';
import { CommentsSection } from '@/components/CommentsSection';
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
          {isAvailable === false ? (
            <div className="w-full max-w-7xl mx-auto px-6 md:px-12 mb-20 animate-fade-in">
              <div className="relative w-full bg-[#111] border border-accent-red/20 rounded-[2rem] p-12 text-center shadow-[0_0_50px_rgba(239,68,68,0.1)]">
                <div className="w-20 h-20 bg-accent-red/10 rounded-full flex items-center justify-center mx-auto mb-6">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-accent-red">
                    <rect x="2" y="7" width="20" height="15" rx="2" ry="2"></rect>
                    <polyline points="17 2 12 7 7 2"></polyline>
                  </svg>
                </div>
                <h2 className="text-3xl font-outfit font-bold text-white mb-4">Currently In Theaters Only</h2>
                <p className="text-zinc-400 max-w-lg mx-auto mb-6 text-lg">
                  This movie has not yet been released digitally or on streaming platforms. Check back later!
                </p>
                <button 
                  onClick={() => window.history.back()}
                  className="px-8 py-3 bg-white text-black font-semibold rounded-full hover:bg-zinc-200 transition-colors"
                >
                  Explore Other Movies
                </button>
              </div>
            </div>
          ) : (
            <>
              <VideoPlayer
                mediaType="movie"
                tmdbId={movie.id}
                title={movie.title}
                posterPath={movie.poster_path}
              />
              <CommentsSection tmdbId={movie.id} mediaType="movie" />
            </>
          )}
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
