'use client';
/* eslint-disable @next/next/no-img-element */

import React from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { Play, Plus, Check, Clapperboard, X } from 'lucide-react';
import { getImageUrl, getBackdropUrl } from '@/lib/tmdb';
import { RatingBadge } from './RatingBadge';
import { useWatchlist } from '@/hooks/useWatchlist';
import { AuthModal } from './AuthModal';
import { NextEpisodeNotice } from './NextEpisodeNotice';
import { TitleLogo } from './TitleLogo';
import type { NextEpisode } from '@/lib/tmdb-types';

interface DetailHeroProps {
  id: number;
  title: string;
  tagline?: string | null;
  backdropPath: string | null;
  posterPath: string | null;
  logoPath?: string | null;
  voteAverage: number;
  runtime?: number | null;
  releaseDate?: string;
  genres: { id: number; name: string }[];
  overview: string;
  mediaType: 'movie' | 'tv';
  onPlay?: () => void;
  playUrl?: string;
  trailerKey?: string | null;
  availabilityNotice?: boolean;
  nextEpisode?: NextEpisode | null;
}

export const DetailHero: React.FC<DetailHeroProps> = ({
  id,
  title,
  tagline,
  backdropPath,
  posterPath,
  logoPath,
  voteAverage,
  runtime,
  releaseDate,
  genres,
  overview,
  mediaType,
  onPlay,
  playUrl,
  trailerKey,
  availabilityNotice = false,
  nextEpisode,
}) => {
  const [isAuthModalOpen, setIsAuthModalOpen] = React.useState(false);
  const [isTrailerOpen, setIsTrailerOpen] = React.useState(false);
  const year = releaseDate ? releaseDate.substring(0, 4) : '';
  const { isInWatchlist, toggleWatchlist } = useWatchlist();
  const isSaved = isInWatchlist(id, mediaType);

  React.useEffect(() => {
    if (!isTrailerOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isTrailerOpen]);

  const formatRuntime = (minutes: number) => {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
  };

  const handleListToggle = async () => {
    const res = await toggleWatchlist({
      tmdbId: id,
      mediaType,
      title,
      posterPath,
    });
    if (res?.error === 'unauthorized') {
      setIsAuthModalOpen(true);
    }
  };

  return (
    <div className="relative z-10 w-full min-h-0 md:min-h-[76svh] xl:min-h-[82svh] 2xl:max-h-[1080px] flex items-start md:items-center pt-20 pb-8 md:pt-32 md:pb-16 2xl:pt-40 2xl:pb-24 overflow-x-clip">
      {/* Crisp Background Image — pure-CSS clear → translucent → #030305 fade */}
      {backdropPath && (
        <div className="absolute inset-x-0 top-0 -bottom-24 sm:-bottom-32 md:-bottom-40 z-0 overflow-hidden pointer-events-none">
          <img
            src={getBackdropUrl(backdropPath, 'w1280')}
            alt={title}
            decoding="async"
            className="absolute inset-0 w-full h-full object-cover object-center opacity-50 transform-gpu animate-ken-burns origin-center"
            fetchPriority="high"
          />
          <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(3,3,5,0.5)_0%,rgba(3,3,5,0.18)_22%,rgba(3,3,5,0.35)_52%,rgba(3,3,5,0.78)_78%,#030305_100%)]" />
          <div className="absolute inset-0 bg-linear-to-r from-bg-primary/80 via-bg-primary/45 to-transparent" />
        </div>
      )}

      {/* Content Container */}
      <div className="relative z-10 w-full max-w-[1680px] 2xl:max-w-[1960px] min-[2200px]:max-w-[2240px] mx-auto px-4 sm:px-6 md:px-10 lg:px-12 2xl:px-20">
        <div className="flex flex-col md:flex-row gap-6 md:gap-10 lg:gap-14 2xl:gap-20 items-stretch md:items-start">
          
          {/* Desktop Poster Image */}
          <div className="shrink-0 w-50 md:w-64 lg:w-72 xl:w-80 2xl:w-96 perspective-1000 hidden md:block animate-slide-up opacity-0" style={{ animationDelay: '100ms', animationFillMode: 'both' }}>
            <div className="relative w-full rounded-lg overflow-hidden bg-bg-secondary border border-white/10 hover:border-accent-red shadow-2xl hover-3d-lift group" style={{ aspectRatio: '2/3' }}>
              {posterPath ? (
                <img
                  src={getImageUrl(posterPath, 'w500')}
                  alt={title}
                  className="absolute inset-0 w-full h-full object-cover"
                  fetchPriority="high"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-zinc-500 font-medium bg-zinc-900">
                  No Poster
                </div>
              )}

              {/* Gradient Overlay on Hover */}
              <div className="absolute inset-0 bg-linear-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-10 pointer-events-none"></div>
            </div>
          </div>

          {/* Details */}
          <div className="flex flex-col flex-1 max-w-3xl 2xl:max-w-4xl min-[2200px]:max-w-5xl text-left pt-2 md:pt-6">
            {/* Mobile Compact Poster + Single h1 Title/Meta Row */}
            <div className="order-1 flex items-end md:block gap-4 mb-4 md:mb-0">
              <div className="md:hidden shrink-0 w-24 aspect-2/3 rounded-lg overflow-hidden bg-bg-secondary border border-white/10 shadow-xl relative">
                {posterPath ? (
                  <img
                    src={getImageUrl(posterPath, 'w342')}
                    alt={title}
                    className="w-full h-full object-cover"
                    fetchPriority="high"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-[10px] text-zinc-500 font-medium bg-zinc-900 text-center px-1">
                    No Poster
                  </div>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="mb-2 md:mb-4 animate-slide-up opacity-0" style={{ animationDelay: '120ms', animationFillMode: 'both' }}>
                  <TitleLogo
                    logoPath={logoPath}
                    title={title}
                    as="h1"
                    priority
                    imgClassName="max-h-14 sm:max-h-20 md:max-h-28 lg:max-h-32 2xl:max-h-40 w-auto max-w-full md:max-w-[85%] object-contain object-left drop-shadow-[0_8px_28px_rgba(0,0,0,0.85)]"
                    textClassName="font-outfit text-2xl sm:text-4xl md:text-6xl lg:text-[4rem] 2xl:text-[4.5rem] font-black text-white tracking-[-0.03em] leading-[1.06] drop-shadow-2xl"
                  />
                </div>

                {tagline && (
                  <p className="hidden md:block text-zinc-400 text-xl font-medium italic mb-8 animate-slide-up opacity-0" style={{ animationDelay: '180ms', animationFillMode: 'both' }}>{tagline}</p>
                )}

                {/* Meta Row */}
                <div className="flex flex-wrap items-center gap-2 md:gap-4 md:mb-10 animate-slide-up opacity-0" style={{ animationDelay: '200ms', animationFillMode: 'both' }}>
                  {voteAverage > 0 && (
                    <div className="scale-75 sm:scale-90 origin-left -mr-2 md:mr-0">
                      <RatingBadge rating={voteAverage} showRing={true} size="md" />
                    </div>
                  )}

                  <div className="flex flex-col md:flex-row gap-1.5 md:gap-5 text-xs md:text-sm 2xl:text-base font-medium">
                    <div className="flex flex-wrap items-center gap-2 md:gap-3 text-zinc-300">
                      <span className="px-2 py-0.5 bg-bg-primary/80 rounded-full text-[10px] uppercase tracking-[0.2em] font-medium text-white/80 border border-white/10">
                        {mediaType}
                      </span>
                      {year && <span>• {year}</span>}
                      {runtime && <span>• {formatRuntime(runtime)}</span>}
                    </div>

                    <div className="flex flex-wrap gap-x-2.5 gap-y-1 items-center">
                      <span className="hidden md:inline text-zinc-400">•</span>
                      {genres.map((g) => (
                        <span key={g.id} className="text-zinc-300 hover:text-white transition-colors tracking-wide">
                          {g.name}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {tagline && (
              <p className="order-1 md:hidden text-zinc-400 text-sm font-medium italic mb-1">{tagline}</p>
            )}

            {/* Overview (below actions on mobile, above actions on desktop) */}
            <div className="order-3 md:order-2 mb-4 animate-slide-up opacity-0" style={{ animationDelay: '280ms', animationFillMode: 'both' }}>
              <h3 className="text-base md:text-lg font-bold text-white mb-2 md:mb-3 tracking-wide">Overview</h3>
              <p className="text-zinc-300 md:text-zinc-400 leading-relaxed md:leading-normal text-sm md:text-base 2xl:text-lg 2xl:leading-relaxed font-normal md:font-medium max-w-3xl 2xl:max-w-4xl">
                {overview || "No overview available."}
              </p>
            </div>

            <div className="order-4">
              <NextEpisodeNotice episode={nextEpisode} align="left" />
            </div>

            {/* Island Actions (above overview on mobile for instant reach) */}
            <div className="order-2 md:order-3 mt-3 mb-6 md:mt-8 md:mb-12 flex flex-wrap items-center gap-2.5 sm:gap-4 animate-slide-up opacity-0" style={{ animationDelay: '240ms', animationFillMode: 'both' }}>
              {playUrl ? (
                <Link href={playUrl} prefetch={false} className="inline-flex">
                  <div className="group inline-flex items-center gap-3 sm:gap-4 rounded-full bg-white py-1.5 sm:py-2 pl-5 sm:pl-6 pr-1.5 sm:pr-2 font-bold text-black transition-[transform,background-color,border-color,color] duration-300 shadow-[0_0_30px_rgba(255,255,255,0.15)] hover:bg-zinc-100 hover:shadow-[0_0_50px_rgba(255,255,255,0.3)] active:scale-95">
                    <span className="text-sm uppercase tracking-wide transition-colors duration-300 group-hover:text-accent-red">Play Now</span>
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-black/5 transition-[transform,background-color,border-color,color] duration-300 group-hover:translate-x-1 group-hover:bg-accent-red group-hover:text-white group-hover:shadow-[0_0_20px_rgba(225,29,72,0.4)]">
                      <Play fill="currentColor" size={18} className="ml-0.5" aria-hidden="true" />
                    </div>
                  </div>
                </Link>
              ) : (
                <button onClick={onPlay} className="group inline-flex items-center gap-3 sm:gap-4 rounded-full bg-white py-1.5 sm:py-2 pl-5 sm:pl-6 pr-1.5 sm:pr-2 font-bold text-black transition-[transform,background-color,border-color,color] duration-300 shadow-[0_0_30px_rgba(255,255,255,0.15)] hover:bg-zinc-100 hover:shadow-[0_0_50px_rgba(255,255,255,0.3)] active:scale-95">
                  <span className="text-sm uppercase tracking-wide transition-colors duration-300 group-hover:text-accent-red">Play Now</span>
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-black/5 transition-[transform,background-color,border-color,color] duration-300 group-hover:translate-x-1 group-hover:bg-accent-red group-hover:text-white">
                    <Play fill="currentColor" size={18} className="ml-0.5" aria-hidden="true" />
                  </div>
                </button>
              )}
              <button onClick={handleListToggle} className={`group inline-flex items-center gap-3 sm:gap-4 rounded-full py-1.5 sm:py-2 pl-4 sm:pl-6 pr-1.5 sm:pr-2 font-bold transition-[transform,background-color,border-color,color] duration-300 border active:scale-95 ${isSaved ? 'bg-accent-green/10 border-accent-green/30 text-accent-green hover:bg-accent-green/20 hover:border-accent-green/50' : 'glass-acrylic text-white hover:bg-white/10 hover:border-white/20'}`} title={isSaved ? "Remove from List" : "Add to List"}>
                <span className="text-sm uppercase tracking-wide transition-colors duration-300 group-hover:text-white">{isSaved ? 'Saved' : 'My List'}</span>
                <div className={`flex h-10 w-10 items-center justify-center rounded-full transition-[transform,background-color] duration-300 ${isSaved ? 'bg-accent-green/20 group-hover:bg-accent-green/40' : 'bg-white/5 group-hover:bg-white/20'}`}>
                  {isSaved ? <Check size={18} aria-hidden="true" /> : <Plus size={18} aria-hidden="true" />}
                </div>
              </button>
              {trailerKey && (
                <button type="button" onClick={() => setIsTrailerOpen(true)} className="group inline-flex items-center gap-3 sm:gap-4 rounded-full glass-acrylic py-1.5 sm:py-2 pl-4 sm:pl-5 pr-1.5 sm:pr-2 text-white transition-[transform,background-color,border-color,color] duration-300 hover:border-accent-red/60 hover:bg-white/10 active:scale-95">
                  <span className="text-sm font-bold uppercase tracking-wide transition-colors duration-300 group-hover:text-accent-red">Trailer</span>
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 transition-colors duration-300 group-hover:bg-accent-red">
                    <Clapperboard size={17} aria-hidden="true" />
                  </span>
                </button>
              )}
            </div>

            {availabilityNotice && (
              <div className="order-5 mt-3 inline-flex max-w-xl items-center gap-2 rounded-lg border border-amber-500/25 bg-amber-500/8 px-3 py-2 text-left text-xs text-zinc-300">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0" aria-hidden="true">
                  <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                  <line x1="12" y1="9" x2="12" y2="13" />
                  <line x1="12" y1="17" x2="12.01" y2="17" />
                </svg>
                <p className="leading-snug">
                  <strong className="font-semibold text-amber-400">Digital release unconfirmed.</strong>{' '}
                  <span className="text-zinc-400">Stream may be unavailable or not yet in HD.</span>
                </p>
              </div>
            )}

          </div>
        </div>
      </div>
      
      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />

      {trailerKey && isTrailerOpen && typeof document !== 'undefined' && createPortal(
        <div
          className="fixed inset-0 z-[10000] flex h-[100dvh] w-screen items-center justify-center bg-black/90 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`${title} trailer`}
          onClick={() => setIsTrailerOpen(false)}
        >
          <div
            className="relative max-h-full w-full max-w-5xl overflow-hidden rounded-xl border border-white/15 bg-black shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setIsTrailerOpen(false)}
              aria-label="Close trailer"
              className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-black/70 text-white transition-colors hover:bg-accent-red"
            >
              <X size={20} />
            </button>
            <div className="aspect-video">
              <iframe
                src={`https://www.youtube.com/embed/${trailerKey}?autoplay=1&rel=0`}
                title={`${title} trailer`}
                className="h-full w-full"
                allow="autoplay; encrypted-media; picture-in-picture"
                allowFullScreen
              />
            </div>
          </div>
        </div>,
        document.body,
      )}
    </div>
  );
};
