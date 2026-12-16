'use client';
/* eslint-disable @next/next/no-img-element */

import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { ChevronLeft, Star } from 'lucide-react';
import { useTVSeasonDetails } from '@/hooks/useTMDB';
import { SeasonSelector } from '@/components/SeasonSelector';
import { EpisodeList } from '@/components/EpisodeList';
import { CastCarousel } from '@/components/CastCarousel';
import { ContentRow } from '@/components/ContentRow';
import { MediaCard } from '@/components/MediaCard';
import { SkeletonEpisode, SkeletonWatchTV } from '@/components/SkeletonLoader';
import { ServerSelector } from '@/components/VideoPlayer';
import { AmbientBackdrop } from '@/components/AmbientBackdrop';
import { TitleLogo } from '@/components/TitleLogo';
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

  return (
    <div className="relative min-h-screen pb-12 bg-bg-primary overflow-x-clip animate-fade-in">
      <AmbientBackdrop
        backdropPath={backdropSource}
        heightClassName="h-[145svh]"
        intensity="section"
      />
      {backdropSource && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[88svh] overflow-hidden hero-backdrop-mask z-0"
        >
          <img
            src={getBackdropUrl(backdropSource, 'w1280')}
            alt=""
            decoding="async"
            className="w-full h-full object-cover object-center opacity-25 md:opacity-30 scale-105"
          />
          <div className="absolute inset-0 bg-linear-to-b from-bg-primary/55 via-bg-primary/40 to-transparent" />
        </div>
      )}

      <div className="relative z-10">
        {/* Theater Mode Top Bar */}
        <div className="pt-20 sm:pt-24 pb-4 px-3 sm:px-6 lg:px-10 xl:px-12 max-w-[1680px] mx-auto w-full flex items-center">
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

        <div className="max-w-[1680px] mx-auto px-3 sm:px-6 lg:px-10 xl:px-12 space-y-8">
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 lg:gap-6 xl:gap-8 items-start">
            {/* Left Column: Player, Side-by-Side Sources & Synopsis */}
            <div className="xl:col-span-8 space-y-5 lg:space-y-6">
              <div className="w-full">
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
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
                <div className="md:col-span-5">
                  <ServerSelector
                    selectedAdapter={selectedAdapter}
                    onSelectAdapter={handleSelectAdapter}
                    streamError={streamError}
                    isPlaying={isPlaying}
                  />
                </div>

                <section className="md:col-span-7 rounded-2xl glass-acrylic p-5 sm:p-6 space-y-4">
                  <div className="flex items-start gap-4">
                    {tvShow.poster_path && (
                      <div className="w-16 sm:w-20 shrink-0 rounded-lg overflow-hidden border border-white/10 bg-bg-tertiary aspect-2/3">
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
                        imgClassName="max-h-12 sm:max-h-14 w-auto max-w-[230px] object-contain object-left drop-shadow-[0_4px_16px_rgba(0,0,0,0.85)]"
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
                    <p className="text-zinc-300 text-sm leading-relaxed whitespace-pre-line">
                      {tvShow.overview || 'No synopsis available.'}
                    </p>
                  </div>
                </section>
              </div>
            </div>

            {/* Right Column: Season & Episode Selector */}
            <div className="xl:col-span-4">
              <div className="glass-acrylic rounded-2xl flex flex-col overflow-hidden">
                <div className="p-4 border-b border-white/5 bg-bg-tertiary">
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

            <div className="xl:col-span-8">
              <CommentsSection
                tmdbId={tvShow.id}
                mediaType="tv"
                season={effectiveSeason}
                episode={activeEpisode}
              />
            </div>
          </div>

          <div className="pt-4">
            {tvShow.credits?.cast && tvShow.credits.cast.length > 0 && (
              <div className="-mx-3 sm:-mx-6 lg:-mx-10 xl:-mx-12">
                <CastCarousel cast={tvShow.credits.cast} />
              </div>
            )}

            {tvShow.recommendations?.results && tvShow.recommendations.results.length > 0 && (
              <div className="mt-12 -mx-3 sm:-mx-6 lg:-mx-10 xl:-mx-12">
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
