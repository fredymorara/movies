'use client';

import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';
import { useTVSeasonDetails } from '@/hooks/useTMDB';
import { SeasonSelector } from '@/components/SeasonSelector';
import { EpisodeList } from '@/components/EpisodeList';
import { CastCarousel } from '@/components/CastCarousel';
import { ContentRow } from '@/components/ContentRow';
import { MediaCard } from '@/components/MediaCard';
import { SkeletonEpisode, SkeletonWatchTV } from '@/components/SkeletonLoader';
import type { MediaItem, TVShowDetails } from '@/lib/tmdb-types';

const VideoPlayer = dynamic(
  () => import('@/components/VideoPlayer').then((mod) => mod.VideoPlayer),
  { ssr: false }
);
const CommentsSection = dynamic(
  () => import('@/components/CommentsSection').then((mod) => mod.CommentsSection)
);

interface TVWatchViewProps {
  tvShow: TVShowDetails;
}

function TVWatchContent({ tvShow }: TVWatchViewProps) {
  const searchParams = useSearchParams();
  const requestedSeason = Number(searchParams.get('season'));
  const requestedEpisode = Number(searchParams.get('episode'));

  const [selectedSeason, setSelectedSeason] = useState<number>(
    Number.isInteger(requestedSeason) && requestedSeason > 0 ? requestedSeason : 0
  );
  const [activeEpisode, setActiveEpisode] = useState<number>(
    Number.isInteger(requestedEpisode) && requestedEpisode > 0 ? requestedEpisode : 1
  );

  const firstAvailableSeason =
    tvShow.seasons?.find((season) => season.season_number > 0) || tvShow.seasons?.[0];
  const effectiveSeason =
    selectedSeason > 0 ? selectedSeason : firstAvailableSeason?.season_number || 1;
  const { data: seasonData, isLoading: isLoadingSeason } = useTVSeasonDetails(
    tvShow.id,
    effectiveSeason
  );

  const handlePlayEpisode = (episodeNumber: number) => {
    setActiveEpisode(episodeNumber);
    if (window.innerWidth < 1280) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen pb-12 bg-black animate-fade-in">
      {/* Theater Mode Top Bar */}
      <div className="pt-24 pb-4 px-4 md:px-8 max-w-400 mx-auto w-full flex items-center">
        <Link
          href={`/tv/${tvShow.id}`}
          className="group flex items-center gap-2 text-zinc-400 hover:text-white transition-colors"
        >
          <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center border border-white/10 group-hover:bg-white/10 transition-colors">
            <ChevronLeft size={20} aria-hidden="true" />
          </div>
          <span className="text-sm font-medium tracking-wide">Back to Details</span>
        </Link>
      </div>

      <div className="max-w-400 mx-auto px-4 md:px-8 space-y-8">
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 items-start">
          {/* Left Column: Player & Metadata */}
          <div className="xl:col-span-2 space-y-8">
            <div className="w-full bg-black">
              <VideoPlayer
                mediaType="tv"
                tmdbId={tvShow.id}
                season={effectiveSeason}
                episode={activeEpisode}
                title={tvShow.name}
                posterPath={tvShow.poster_path}
                nextEpisode={tvShow.next_episode_to_air}
              />
            </div>

            <div className="space-y-4 pt-2">
              <h1 className="text-3xl md:text-4xl font-outfit font-bold text-white tracking-tight">
                {tvShow.name}
              </h1>
              <p className="text-zinc-400 text-base leading-relaxed max-w-3xl">
                {tvShow.overview}
              </p>
            </div>
          </div>

          {/* Right Column: Season & Episode Selector */}
          <div className="xl:col-span-1">
            <div className="bg-bg-secondary border border-white/5 rounded-2xl flex flex-col overflow-hidden shadow-xl">
              <div className="p-4 border-b border-white/5 bg-bg-tertiary">
                {tvShow.seasons && (
                  <SeasonSelector
                    seasons={tvShow.seasons}
                    selectedSeason={effectiveSeason}
                    onSelectSeason={(num) => {
                      setSelectedSeason(num);
                      setActiveEpisode(1);
                    }}
                  />
                )}
              </div>

              <div className="p-4 max-h-175 overflow-y-auto custom-scrollbar">
                <h2 className="mb-4 text-lg font-outfit font-bold text-white">Episodes</h2>
                {isLoadingSeason ? (
                  <div className="space-y-4">
                    <SkeletonEpisode />
                    <SkeletonEpisode />
                    <SkeletonEpisode />
                  </div>
                ) : seasonData?.episodes ? (
                  <EpisodeList
                    episodes={seasonData.episodes}
                    onPlayEpisode={handlePlayEpisode}
                    activeEpisode={activeEpisode}
                  />
                ) : (
                  <div className="text-center text-zinc-500 py-8">No episodes found.</div>
                )}
              </div>
            </div>
          </div>

          <div className="xl:col-span-2">
            <CommentsSection
              tmdbId={tvShow.id}
              mediaType="tv"
              season={effectiveSeason}
              episode={activeEpisode}
            />
          </div>
        </div>

        <div className="pt-8">
          {tvShow.credits?.cast && tvShow.credits.cast.length > 0 && (
            <div className="-mx-4 md:-mx-8">
              <CastCarousel cast={tvShow.credits.cast} />
            </div>
          )}

          {tvShow.recommendations?.results && tvShow.recommendations.results.length > 0 && (
            <div className="mt-12 -mx-4 md:-mx-8">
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
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function TVWatchView({ tvShow }: TVWatchViewProps) {
  return (
    <Suspense fallback={<SkeletonWatchTV />}>
      <TVWatchContent tvShow={tvShow} />
    </Suspense>
  );
}
