'use client';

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
      <div className="min-h-[70vh] flex flex-col items-center justify-center bg-bg-primary px-4 animate-fade-in">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mx-auto mb-6 border border-white/10 shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)]">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" className="text-zinc-500" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="12" y1="8" x2="12" y2="12"></line>
              <line x1="12" y1="16" x2="12.01" y2="16"></line>
            </svg>
          </div>
          <h1 className="text-3xl font-outfit font-bold text-white mb-3 tracking-tight">TV Show Not Found</h1>
          <p className="text-zinc-400 mb-8 font-medium">We couldn&apos;t load the details for this show. It may have been removed or the ID is invalid.</p>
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

  const trailerKey = tvShow.videos?.results?.find(
    (video) => video.site === 'YouTube' && video.type === 'Trailer',
  )?.key ?? tvShow.videos?.results?.find(
    (video) => video.site === 'YouTube' && video.type === 'Teaser',
  )?.key;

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
        trailerKey={trailerKey}
        nextEpisode={tvShow.next_episode_to_air}
      />

      <div className="max-w-350 mx-auto mt-8 px-4 md:px-8 flex flex-col gap-12">

        {tvShow.credits?.cast && tvShow.credits.cast.length > 0 && (
          <CastCarousel cast={tvShow.credits.cast} />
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
