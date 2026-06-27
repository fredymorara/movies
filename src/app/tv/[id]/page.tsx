'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import { useTVDetails } from '@/hooks/useTMDB';
import { DetailHero } from '@/components/DetailHero';
import { CastCarousel } from '@/components/CastCarousel';
import { ContentRow } from '@/components/ContentRow';
import { MediaCard } from '@/components/MediaCard';
import { SkeletonDetail } from '@/components/SkeletonLoader';
import { MediaItem } from '@/lib/tmdb-types';

export default function TVPage() {
  const params = useParams();
  const id = Number(params.id);

  const { data: tvShow, isLoading: isLoadingTV, error: errorTV } = useTVDetails(id);

  if (isLoadingTV) {
    return <SkeletonDetail />;
  }

  if (errorTV || !tvShow) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-accent-red mb-4">Error Loading TV Show</h1>
          <button 
            onClick={() => globalThis.window.history.back()}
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
        id={tvShow.id}
        title={tvShow.name}
        tagline={tvShow.tagline}
        backdropPath={tvShow.backdrop_path}
        posterPath={tvShow.poster_path}
        voteAverage={tvShow.vote_average}
        releaseDate={tvShow.first_air_date}
        genres={tvShow.genres || []}
        overview={tvShow.overview}
        mediaType="tv"
        playUrl={`/tv/${id}/watch`}
      />

      <div className="max-w-[1400px] mx-auto mt-8 px-4 md:px-8 space-y-12">

        {tvShow.credits?.cast && tvShow.credits.cast.length > 0 && (
          <CastCarousel cast={tvShow.credits.cast} />
        )}

        {tvShow.similar?.results && tvShow.similar.results.length > 0 && (
          <ContentRow title="Similar TV Shows">
            {tvShow.similar.results.map((item: MediaItem) => (
              <MediaCard
                key={`similar-${item.id}`}
                id={item.id}
                title={item.name || ''}
                posterPath={item.poster_path}
                voteAverage={item.vote_average}
                releaseDate={item.first_air_date}
                mediaType="tv"
              />
            ))}
          </ContentRow>
        )}

        {tvShow.recommendations?.results && tvShow.recommendations.results.length > 0 && (
          <ContentRow title="Recommended For You">
            {tvShow.recommendations.results.map((item: MediaItem) => (
              <MediaCard
                key={`rec-${item.id}`}
                id={item.id}
                title={item.name || ''}
                posterPath={item.poster_path}
                voteAverage={item.vote_average}
                releaseDate={item.first_air_date}
                mediaType="tv"
              />
            ))}
          </ContentRow>
        )}
      </div>
    </div>
  );
}
