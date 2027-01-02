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
    <div className="relative z-10 w-full min-h-svh flex items-center pt-32 pb-16 overflow-x-clip">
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
      <div className="relative z-10 w-full max-w-7xl mx-auto px-6 md:px-12">
        <div className="flex flex-col md:flex-row gap-10 lg:gap-16 items-center md:items-start">
          
          {/* Poster Image */}
          <div className="shrink-0 w-50 md:w-70 perspective-1000 hidden md:block animate-slide-up opacity-0" style={{ animationDelay: '100ms', animationFillMode: 'both' }}>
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
          <div className="flex flex-col flex-1 max-w-3xl text-center md:text-left pt-6">
            <div className="mb-4 animate-slide-up opacity-0" style={{ animationDelay: '150ms', animationFillMode: 'both' }}>
              <TitleLogo
                logoPath={logoPath}
                title={title}
                as="h1"
                priority
                imgClassName="max-h-20 sm:max-h-24 md:max-h-28 lg:max-h-32 w-auto max-w-[85%] mx-auto md:mx-0 object-contain object-center md:object-left drop-shadow-[0_8px_28px_rgba(0,0,0,0.85)]"
                textClassName="font-outfit text-4xl md:text-6xl lg:text-[4rem] font-black text-white tracking-[-0.03em] leading-[1.05] drop-shadow-2xl"
              />
            </div>
            
            {tagline && (
              <p className="text-zinc-400 text-xl font-medium italic mb-8 animate-slide-up opacity-0" style={{ animationDelay: '200ms', animationFillMode: 'both' }}>{tagline}</p>
            )}

            {/* Meta Row */}
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 mb-10 animate-slide-up opacity-0" style={{ animationDelay: '250ms', animationFillMode: 'both' }}>
              {voteAverage > 0 && (
                <div className="scale-90 origin-left">
                  <RatingBadge rating={voteAverage} showRing={true} size="md" />
                </div>
              )}
              
              <div className="flex flex-col md:flex-row gap-3 md:gap-5 text-sm font-medium">
                <div className="flex items-center justify-center gap-3 text-zinc-300">
                  <span className="px-2 py-0.5 bg-bg-primary/80 rounded-full text-[10px] uppercase tracking-[0.2em] font-medium text-white/80 border border-white/10">
                    {mediaType}
                  </span>
                  {year && <span>• {year}</span>}
                  {runtime && <span>• {formatRuntime(runtime)}</span>}
                </div>
                
                <div className="flex flex-wrap justify-center md:justify-start gap-3 items-center">
                  <span className="hidden md:inline text-zinc-400">•</span>
                  {genres.map((g) => (
                    <span key={g.id} className="text-zinc-300 hover:text-white transition-colors cursor-pointer tracking-wide">
                      {g.name}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Overview */}
            <div className="mb-4 animate-slide-up opacity-0" style={{ animationDelay: '350ms', animationFillMode: 'both' }}>
              <h3 className="text-lg font-bold text-white mb-3 tracking-wide">Overview</h3>
              <p className="text-zinc-400 leading-normal text-base font-medium max-w-3xl">
                {overview || "No overview available."}
              </p>
            </div>

            <NextEpisodeNotice episode={nextEpisode} align="left" />

            {/* Island Actions */}
            <div className="mt-8 mb-12 flex flex-wrap items-center justify-center gap-4 animate-slide-up opacity-0 md:justify-start" style={{ animationDelay: '300ms', animationFillMode: 'both' }}>
              {playUrl ? (
                <Link href={playUrl} prefetch={false}>
                  <div className="group flex items-center gap-4 rounded-full bg-white py-2 pl-6 pr-2 font-bold text-black transition-[transform,background-color,border-color,color] duration-300 shadow-[0_0_30px_rgba(255,255,255,0.15)] hover:bg-zinc-100 hover:shadow-[0_0_50px_rgba(255,255,255,0.3)] active:scale-95">
                    <span className="text-sm uppercase tracking-wide transition-colors duration-300 group-hover:text-accent-red">Play Now</span>
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-black/5 transition-[transform,background-color,border-color,color] duration-300 group-hover:translate-x-1 group-hover:bg-accent-red group-hover:text-white group-hover:shadow-[0_0_20px_rgba(225,29,72,0.4)]">
                      <Play fill="currentColor" size={18} className="ml-0.5" aria-hidden="true" />
                    </div>
                  </div>
                </Link>
              ) : (
                <button onClick={onPlay} className="group flex items-center gap-4 rounded-full bg-white py-2 pl-6 pr-2 font-bold text-black transition-[transform,background-color,border-color,color] duration-300 shadow-[0_0_30px_rgba(255,255,255,0.15)] hover:bg-zinc-100 hover:shadow-[0_0_50px_rgba(255,255,255,0.3)] active:scale-95">
                  <span className="text-sm uppercase tracking-wide transition-colors duration-300 group-hover:text-accent-red">Play Now</span>
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-black/5 transition-[transform,background-color,border-color,color] duration-300 group-hover:translate-x-1 group-hover:bg-accent-red group-hover:text-white">
                    <Play fill="currentColor" size={18} className="ml-0.5" aria-hidden="true" />
                  </div>
                </button>
              )}
              <button onClick={handleListToggle} className={`group flex items-center gap-4 rounded-full py-2 pl-6 pr-2 font-bold transition-[transform,background-color,border-color,color] duration-300 border active:scale-95 ${isSaved ? 'bg-accent-green/10 border-accent-green/30 text-accent-green hover:bg-accent-green/20 hover:border-accent-green/50' : 'glass-acrylic text-white hover:bg-white/10 hover:border-white/20'}`} title={isSaved ? "Remove from List" : "Add to List"}>
                <span className="text-sm uppercase tracking-wide transition-colors duration-300 group-hover:text-white">{isSaved ? 'Saved' : 'My List'}</span>
                <div className={`flex h-10 w-10 items-center justify-center rounded-full transition-[transform,background-color] duration-300 ${isSaved ? 'bg-accent-green/20 group-hover:bg-accent-green/40' : 'bg-white/5 group-hover:bg-white/20'}`}>
                  {isSaved ? <Check size={18} aria-hidden="true" /> : <Plus size={18} aria-hidden="true" />}
                </div>
              </button>
              {trailerKey && (
                <button type="button" onClick={() => setIsTrailerOpen(true)} className="group flex items-center gap-4 rounded-full glass-acrylic py-2 pl-5 pr-2 text-white transition-[transform,background-color,border-color,color] duration-300 hover:border-accent-red/60 hover:bg-white/10 active:scale-95">
                  <span className="text-sm font-bold uppercase tracking-wide transition-colors duration-300 group-hover:text-accent-red">Trailer</span>
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 transition-colors duration-300 group-hover:bg-accent-red">
                    <Clapperboard size={17} aria-hidden="true" />
                  </span>
                </button>
              )}
            </div>

            {availabilityNotice && (
              <div className="mt-5 flex max-w-3xl items-start gap-3 border border-accent-red/40 bg-[#0a0a0f]/92 px-4 py-3 text-left text-sm text-zinc-300">
                <span className="mt-0.5 shrink-0 text-accent-red" aria-hidden="true">!</span>
                <p>
                  <strong className="font-semibold text-white">Digital release unconfirmed.</strong>{' '}
                  The stream may be unavailable or not yet in HD quality.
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
