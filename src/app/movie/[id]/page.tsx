'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import { useMovieDetails } from '@/hooks/useTMDB';
import { DetailHero } from '@/components/DetailHero';
import { CastCarousel } from '@/components/CastCarousel';
import { ContentRow } from '@/components/ContentRow';
import { MediaCard } from '@/components/MediaCard';
import { SkeletonDetail } from '@/components/SkeletonLoader';
import { MediaItem } from '@/lib/tmdb-types';

export default function MoviePage() {
  const params = useParams();
  const id = Number(params.id);
  const { data: movie, isLoading, error } = useMovieDetails(id);
  const [isAvailable, setIsAvailable] = React.useState<boolean | null>(null);

  React.useEffect(() => {
    import('@/lib/tmdb-filter').then(({ checkMovieIsAvailableToStream }) => {
      checkMovieIsAvailableToStream(id).then((available) => {
        setIsAvailable(available);
      });
    });
  }, [id]);

  if (isLoading) {
    return <SkeletonDetail />;
  }

  if (error || !movie) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center bg-bg-primary px-4 animate-fade-in">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mx-auto mb-6 border border-white/10 shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)]">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" className="text-zinc-500" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="12" y1="8" x2="12" y2="12"></line>
              <line x1="12" y1="16" x2="12.01" y2="16"></line>
            </svg>
          </div>
          <h1 className="text-3xl font-outfit font-bold text-white mb-3 tracking-tight">Movie Not Found</h1>
          <p className="text-zinc-400 mb-8 font-medium">We couldn&apos;t load the details for this movie. It may have been removed or the ID is invalid.</p>
          <button 
            onClick={() => globalThis.window.history.back()}
            className="px-6 py-3 bg-white text-black font-bold rounded-full hover:bg-zinc-200 transition-colors shadow-[0_0_20px_rgba(255,255,255,0.1)] hover:scale-105 active:scale-95"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const trailerKey = movie.videos?.results?.find(
    (video) => video.site === 'YouTube' && video.type === 'Trailer',
  )?.key ?? movie.videos?.results?.find(
    (video) => video.site === 'YouTube' && video.type === 'Teaser',
  )?.key;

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
        playUrl={`/movie/${id}/watch`}
        trailerKey={trailerKey}
        availabilityNotice={isAvailable === false}
      />

      <div className="max-w-350 mx-auto mt-8 px-4 md:px-8 flex flex-col gap-12">
        {movie.credits?.cast && movie.credits.cast.length > 0 && (
          <CastCarousel cast={movie.credits.cast} />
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
