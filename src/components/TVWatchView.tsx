'use client';
/* eslint-disable @next/next/no-img-element */

import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { ChevronLeft, Star } from 'lucide-react';
import { useTVSeasonDetails } from '@/hooks/useTMDB';
import { useSmoothScroll } from '@/hooks/useSmoothScroll';
import { SeasonSelector } from '@/components/SeasonSelector';
import { EpisodeList } from '@/components/EpisodeList';
import { CastCarousel } from '@/components/CastCarousel';
import { ContentRow } from '@/components/ContentRow';
import { MediaCard } from '@/components/MediaCard';
import { SkeletonEpisode, SkeletonWatchTV } from '@/components/SkeletonLoader';
import { ServerSelector } from '@/components/VideoPlayer';
import { TitleLogo } from '@/components/TitleLogo';
import { useStreamQuality } from '@/hooks/useStreamQuality';
import { availableAdapters, type PlayerAdapter } from '@/lib/player-adapters';
import { getBackdropUrl, getImageUrl } from '@/lib/tmdb';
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
  logoPath?: string | null;
}

function TVWatchContent({ tvShow, logoPath }: TVWatchViewProps) {
  const searchParams = useSearchParams();
  const requestedSeason = Number(searchParams.get('season'));
  const requestedEpisode = Number(searchParams.get('episode'));

  const [selectedSeason, setSelectedSeason] = useState<number>(
    Number.isInteger(requestedSeason) && requestedSeason > 0 ? requestedSeason : 0
  );
  const [activeEpisode, setActiveEpisode] = useState<number>(
    Number.isInteger(requestedEpisode) && requestedEpisode > 0 ? requestedEpisode : 1
  );
  const [selectedAdapter, setSelectedAdapter] = useState<PlayerAdapter>(
    () => availableAdapters[0]
  );
  const [isPlaying, setIsPlaying] = useState(false);
  const [streamError, setStreamError] = useState<string | null>(null);
  const {
    preference: qualityPreference,
    setPreference: setQualityPreference,
    effectiveQuality,
    profile: streamProfile,
  } = useStreamQuality();

  const firstAvailableSeason =
    tvShow.seasons?.find((season) => season.season_number > 0) || tvShow.seasons?.[0];
  const effectiveSeason =
    selectedSeason > 0 ? selectedSeason : firstAvailableSeason?.season_number || 1;
  const { data: seasonData, isLoading: isLoadingSeason } = useTVSeasonDetails(
    tvShow.id,
    effectiveSeason
  );

  const handleSelectAdapter = (adapter: PlayerAdapter) => {
    setSelectedAdapter(adapter);
    setStreamError(null);
  };

  const handlePlayEpisode = (episodeNumber: number) => {
    setActiveEpisode(episodeNumber);
    setStreamError(null);
    if (window.innerWidth < 1280) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const backdropSource = tvShow.backdrop_path || tvShow.poster_path;
  const firstAirYear = tvShow.first_air_date?.slice(0, 4);
  const currentEpisode = seasonData?.episodes?.find(
    (ep) => ep.episode_number === activeEpisode
  );
  const activeSeasonMeta = tvShow.seasons?.find(
    (season) => season.season_number === effectiveSeason
  );
  const episodeCount = seasonData?.episodes?.length ?? activeSeasonMeta?.episode_count;
  const {
    containerRef: episodeContainerRef,
    isDragging: isEpisodeDragging,
    scrollProps: episodeScrollProps,
  } = useSmoothScroll<HTMLDivElement>({
    axis: 'y',
    refreshKey: `${effectiveSeason}-${seasonData?.episodes?.length ?? 0}`,
  });

  return (
    <div className="relative min-h-screen pb-12 bg-bg-primary overflow-x-clip animate-fade-in">
      {backdropSource && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[70svh] overflow-hidden z-0"
        >
          <img
            src={getBackdropUrl(backdropSource, 'w1280')}
            alt=""
            decoding="async"
            className="w-full h-full object-cover object-center opacity-25 md:opacity-30 scale-105 transform-gpu"
          />
          <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(3,3,5,0.55)_0%,rgba(3,3,5,0.45)_38%,rgba(3,3,5,0.82)_72%,#030305_100%)]" />
        </div>
      )}

      <div className="relative z-10">
        {/* Theater Mode Top Bar */}
        <div className="pt-16 sm:pt-24 pb-2.5 sm:pb-4 px-3 sm:px-6 lg:px-10 xl:px-12 2xl:px-16 max-w-[1680px] 2xl:max-w-[1960px] min-[2200px]:max-w-[2280px] mx-auto w-full flex items-center">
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

        <div className="max-w-[1680px] 2xl:max-w-[1960px] min-[2200px]:max-w-[2280px] mx-auto px-3 sm:px-6 lg:px-10 xl:px-12 2xl:px-16 space-y-6 lg:space-y-8 2xl:space-y-12">
          {/* Responsive Cinema Grid: On-page editorial layout across all screens */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 lg:gap-8 2xl:gap-10 items-start">
            <div className="order-2 xl:order-none xl:col-span-8 xl:col-start-1 xl:row-start-1 -mx-3 sm:mx-0">
              <VideoPlayer
                mediaType="tv"
                tmdbId={tvShow.id}
                season={effectiveSeason}
                episode={activeEpisode}
                title={tvShow.name}
                posterPath={tvShow.poster_path}
                backdropPath={backdropSource}
                logoPath={logoPath}
                nextEpisode={tvShow.next_episode_to_air}
                selectedAdapter={selectedAdapter}
                onSelectAdapter={handleSelectAdapter}
                hideServerSelector
                onStreamError={setStreamError}
                onPlayStateChange={setIsPlaying}
                quality={effectiveQuality}
              />
            </div>

            <aside
              aria-label="Season and episode selector"
              className="order-3 xl:order-none xl:col-span-4 xl:col-start-9 xl:row-start-1 xl:self-stretch xl:relative border-t border-white/8 pt-4 xl:border-t-0 xl:pt-0 xl:border-l xl:border-white/8 xl:pl-6 2xl:pl-10"
            >
              <div className="relative flex flex-col overflow-hidden max-h-[50svh] xl:max-h-none xl:absolute xl:inset-0">
                <div className="relative z-10 shrink-0 border-b border-white/10 px-0 pt-0 pb-3 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-accent-red" />
                      <h2 className="text-sm font-outfit font-bold uppercase tracking-wider text-white">
                        Episodes
                      </h2>
                    </div>
                    <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-300">
                      S{effectiveSeason}
                      {typeof episodeCount === 'number' && episodeCount > 0
                        ? ` · ${episodeCount} eps`
                        : ''}
                    </span>
                  </div>

                  {tvShow.seasons && (
                    <SeasonSelector
                      seasons={tvShow.seasons}
                      selectedSeason={effectiveSeason}
                      onSelectSeason={(num) => {
                        setSelectedSeason(num);
                        setActiveEpisode(1);
                        setStreamError(null);
                      }}
                    />
                  )}
                </div>

                <div
                  ref={episodeContainerRef}
                  {...episodeScrollProps}
                  className={`relative z-10 flex-1 min-h-0 overflow-y-auto overscroll-y-contain [contain:layout_paint] custom-scrollbar px-0 py-2.5 ${
                    isEpisodeDragging
                      ? 'cursor-grabbing select-none [&>*]:pointer-events-none'
                      : 'md:cursor-grab'
                  }`}
                >
                  {isLoadingSeason ? (
                    <div className="space-y-2">
                      <SkeletonEpisode />
                      <SkeletonEpisode />
                      <SkeletonEpisode />
                      <SkeletonEpisode />
                      <SkeletonEpisode />
                    </div>
                  ) : seasonData?.episodes ? (
                    <EpisodeList
                      episodes={seasonData.episodes}
                      onPlayEpisode={handlePlayEpisode}
                      activeEpisode={activeEpisode}
                      variant="list"
                    />
                  ) : (
                    <div className="text-center text-sm text-zinc-500 py-8">
                      No episodes found.
                    </div>
                  )}
                </div>
              </div>
            </aside>

            <section className="order-1 xl:order-none xl:col-span-8 xl:col-start-1 xl:row-start-2 pt-1 space-y-4">
              <div className="flex items-start gap-4">
                {tvShow.poster_path && (
                  <div className="w-16 sm:w-20 2xl:w-24 shrink-0 rounded-lg overflow-hidden border border-white/10 bg-bg-tertiary aspect-2/3">
                    <img
                      src={getImageUrl(tvShow.poster_path, 'w342')}
                      alt={tvShow.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <div className="flex-1 min-w-0 space-y-1.5">
                  <TitleLogo
                    logoPath={logoPath}
                    title={tvShow.name}
                    as="h1"
                    imgClassName="max-h-12 sm:max-h-14 2xl:max-h-16 w-auto max-w-[230px] 2xl:max-w-[280px] object-contain object-left drop-shadow-[0_4px_16px_rgba(0,0,0,0.85)]"
                    textClassName="text-xl sm:text-2xl font-outfit font-bold text-white tracking-tight leading-tight"
                  />
                  {tvShow.tagline && (
                    <p className="text-xs sm:text-sm italic text-zinc-400">
                      {tvShow.tagline}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-300">
                {tvShow.vote_average > 0 && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 font-semibold text-white">
                    <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" aria-hidden="true" />
                    {tvShow.vote_average.toFixed(1)}
                  </span>
                )}
                {firstAirYear && (
                  <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 font-medium">
                    {firstAirYear}
                  </span>
                )}
                <span className="rounded-full border border-accent-red/30 bg-accent-red/10 px-2.5 py-1 font-semibold text-white">
                  S{effectiveSeason} · E{activeEpisode}
                  {currentEpisode?.name ? ` — ${currentEpisode.name}` : ''}
                </span>
                {tvShow.genres?.map((genre) => (
                  <span
                    key={genre.id}
                    className="rounded-full border border-white/10 bg-bg-tertiary px-2.5 py-1 text-zinc-300"
                  >
                    {genre.name}
                  </span>
                ))}
              </div>

              <div className="border-t border-white/10 pt-3.5">
                <h2 className="text-[11px] font-bold uppercase tracking-widest text-zinc-400 mb-2">
                  Synopsis
                </h2>
                <p className="text-zinc-300 text-sm 2xl:text-base leading-relaxed whitespace-pre-line">
                  {tvShow.overview || 'No synopsis available.'}
                </p>
              </div>
            </section>

            <div className="order-4 xl:order-none xl:col-span-4 xl:col-start-9 xl:row-start-2 xl:border-l xl:border-white/8 xl:pl-6 2xl:pl-10">
              <ServerSelector
                selectedAdapter={selectedAdapter}
                onSelectAdapter={handleSelectAdapter}
                streamError={streamError}
                isPlaying={isPlaying}
                qualityPreference={qualityPreference}
                onQualityPreferenceChange={setQualityPreference}
                effectiveQuality={effectiveQuality}
                streamProfile={streamProfile}
              />
            </div>
          </div>

          {/* Band 3: Discussion */}
          <div className="pt-2">
            <CommentsSection
              tmdbId={tvShow.id}
              mediaType="tv"
              season={effectiveSeason}
              episode={activeEpisode}
            />
          </div>

          <div className="pt-4">
            {tvShow.credits?.cast && tvShow.credits.cast.length > 0 && (
              <div className="-mx-3 sm:-mx-6 lg:-mx-10 xl:-mx-12 2xl:-mx-16">
                <CastCarousel cast={tvShow.credits.cast} />
              </div>
            )}

            {tvShow.recommendations?.results && tvShow.recommendations.results.length > 0 && (
              <div className="mt-12 -mx-3 sm:-mx-6 lg:-mx-10 xl:-mx-12 2xl:-mx-16">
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
    </div>
  );
}

export function TVWatchView({ tvShow, logoPath }: TVWatchViewProps) {
  return (
    <Suspense fallback={<SkeletonWatchTV />}>
      <TVWatchContent tvShow={tvShow} logoPath={logoPath} />
    </Suspense>
  );
}
