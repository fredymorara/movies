'use client';
/* eslint-disable @next/next/no-img-element */

import { useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { ChevronLeft, Star } from 'lucide-react';
import { CastCarousel } from '@/components/CastCarousel';
import { ContentRow } from '@/components/ContentRow';
import { MediaCard } from '@/components/MediaCard';
import { ServerSelector } from '@/components/VideoPlayer';
import { AmbientBackdrop } from '@/components/AmbientBackdrop';
import { TitleLogo } from '@/components/TitleLogo';
import { availableAdapters, type PlayerAdapter } from '@/lib/player-adapters';
import { getBackdropUrl, getImageUrl } from '@/lib/tmdb';
import type { MediaItem, MovieDetails } from '@/lib/tmdb-types';

const VideoPlayer = dynamic(
  () => import('@/components/VideoPlayer').then((mod) => mod.VideoPlayer),
  { ssr: false }
);
const CommentsSection = dynamic(
  () => import('@/components/CommentsSection').then((mod) => mod.CommentsSection)
);

interface MovieWatchViewProps {
  movie: MovieDetails;
  isAvailable: boolean;
  logoPath?: string | null;
}

export function MovieWatchView({ movie, isAvailable, logoPath }: MovieWatchViewProps) {
  const [selectedAdapter, setSelectedAdapter] = useState<PlayerAdapter>(
    () => availableAdapters[0]
  );
  const [isPlaying, setIsPlaying] = useState(false);
  const [streamError, setStreamError] = useState<string | null>(null);

  const handleSelectAdapter = (adapter: PlayerAdapter) => {
    setSelectedAdapter(adapter);
    setStreamError(null);
  };

  const backdropSource = movie.backdrop_path || movie.poster_path;
  const releaseYear = movie.release_date?.slice(0, 4);
  const formattedRuntime = movie.runtime
    ? `${Math.floor(movie.runtime / 60) > 0 ? `${Math.floor(movie.runtime / 60)}h ` : ''}${movie.runtime % 60}m`
    : null;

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
            href={`/movie/${movie.id}`}
            className="group flex items-center gap-2 text-zinc-400 hover:text-white transition-colors"
          >
            <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center border border-white/10 group-hover:bg-white/10 transition-colors">
              <ChevronLeft size={20} aria-hidden="true" />
            </div>
            <span className="text-sm font-medium tracking-wide">Back to Details</span>
          </Link>
        </div>

        <div className="max-w-[1680px] mx-auto px-3 sm:px-6 lg:px-10 xl:px-12 space-y-8">
        {/* Warning Banner */}
        {!isAvailable && (
          <div className="w-full mb-2">
            <div className="glass-panel border-white/5 bg-white/2 text-zinc-300 rounded-2xl p-5 flex items-center gap-4 shadow-lg">
              <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center shrink-0 border border-white/10 shadow-[inset_0_1px_1px_rgba(255,255,255,0.1)]">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#EAB308" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
                  <line x1="12" y1="9" x2="12" y2="13"></line>
                  <line x1="12" y1="17" x2="12.01" y2="17"></line>
                </svg>
              </div>
              <div className="flex-1">
                <p className="text-sm md:text-base font-medium tracking-wide leading-relaxed">
                  <strong className="text-yellow-500 font-semibold mr-1">Digital release unconfirmed.</strong>
                  <span className="text-zinc-400">The stream may be unavailable or not yet in HD quality.</span>
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Cinema Stage: Player + Side-by-Side / Rail Sources & Synopsis */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 lg:gap-6 xl:gap-8 items-start">
          <div className="xl:col-span-8">
            <VideoPlayer
              mediaType="movie"
              tmdbId={movie.id}
              title={movie.title}
              posterPath={movie.poster_path}
              backdropPath={backdropSource}
              logoPath={logoPath}
              selectedAdapter={selectedAdapter}
              onSelectAdapter={handleSelectAdapter}
              hideServerSelector
              onStreamError={setStreamError}
              onPlayStateChange={setIsPlaying}
            />
          </div>

          <div className="xl:col-span-4 grid grid-cols-1 md:grid-cols-12 xl:grid-cols-1 gap-5 items-start">
            <div className="md:col-span-5 xl:col-span-1">
              <ServerSelector
                selectedAdapter={selectedAdapter}
                onSelectAdapter={handleSelectAdapter}
                streamError={streamError}
                isPlaying={isPlaying}
              />
            </div>

            <section className="md:col-span-7 xl:col-span-1 rounded-2xl glass-acrylic p-5 sm:p-6 space-y-4">
              <div className="flex items-start gap-4">
                {movie.poster_path && (
                  <div className="w-16 sm:w-20 shrink-0 rounded-lg overflow-hidden border border-white/10 bg-bg-tertiary aspect-2/3">
                    <img
                      src={getImageUrl(movie.poster_path, 'w342')}
                      alt={movie.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <div className="flex-1 min-w-0 space-y-1.5">
                  <TitleLogo
                    logoPath={logoPath}
                    title={movie.title}
                    as="h1"
                    imgClassName="max-h-12 sm:max-h-14 w-auto max-w-[230px] object-contain object-left drop-shadow-[0_4px_16px_rgba(0,0,0,0.85)]"
                    textClassName="text-xl sm:text-2xl font-outfit font-bold text-white tracking-tight leading-tight"
                  />
                  {movie.tagline && (
                    <p className="text-xs sm:text-sm italic text-zinc-400">
                      {movie.tagline}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-300">
                {movie.vote_average > 0 && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 font-semibold text-white">
                    <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" aria-hidden="true" />
                    {movie.vote_average.toFixed(1)}
                  </span>
                )}
                {releaseYear && (
                  <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 font-medium">
                    {releaseYear}
                  </span>
                )}
                {formattedRuntime && (
                  <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 font-medium">
                    {formattedRuntime}
                  </span>
                )}
                {movie.genres?.map((genre) => (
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
                  {movie.overview || 'No synopsis available.'}
                </p>
              </div>
            </section>
          </div>
        </div>

        <div className="pt-2">
          <CommentsSection tmdbId={movie.id} mediaType="movie" />
        </div>

        <div className="pt-4">
          {movie.credits?.cast && movie.credits.cast.length > 0 && (
            <div className="-mx-3 sm:-mx-6 lg:-mx-10 xl:-mx-12">
              <CastCarousel cast={movie.credits.cast} />
            </div>
          )}

          {movie.recommendations?.results && movie.recommendations.results.length > 0 && (
            <div className="mt-12 -mx-3 sm:-mx-6 lg:-mx-10 xl:-mx-12">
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
            </div>
          )}
        </div>
      </div>
      </div>
    </div>
  );
}
