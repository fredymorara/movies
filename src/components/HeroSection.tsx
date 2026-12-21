/* eslint-disable @next/next/no-img-element */
'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Play, Info, ChevronLeft, ChevronRight, Star } from 'lucide-react';
import { getBackdropUrl } from '@/lib/tmdb';
import { TitleLogo } from '@/components/TitleLogo';
import type { MediaItem } from '@/lib/tmdb-types';

export type HeroMediaItem = MediaItem & {
  logoPath?: string | null;
  genreNames?: string[];
};

interface HeroSectionProps {
  items: HeroMediaItem[];
  onActiveChange?: (backdropPath: string | null) => void;
}

const INTRO_STORAGE_KEY = 'flic:hero-intro-seen';

export const HeroSection: React.FC<HeroSectionProps> = ({
  items,
  onActiveChange,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [animateIntro] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return !window.sessionStorage.getItem(INTRO_STORAGE_KEY);
  });

  useEffect(() => {
    try {
      window.sessionStorage.setItem(INTRO_STORAGE_KEY, '1');
    } catch {
      // Ignore storage quota or private mode errors
    }
  }, []);

  useEffect(() => {
    if (!items || items.length <= 1 || isHovered) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % items.length);
    }, 7000);
    return () => clearInterval(interval);
  }, [items, isHovered]);

  const currentItem = items?.[currentIndex] ?? items?.[0];

  useEffect(() => {
    if (currentItem) {
      onActiveChange?.(currentItem.backdrop_path ?? null);
    }
  }, [currentItem, onActiveChange]);

  if (!items || items.length === 0 || !currentItem) return null;

  const nextSlide = () => setCurrentIndex((prev) => (prev + 1) % items.length);
  const prevSlide = () =>
    setCurrentIndex((prev) => (prev - 1 + items.length) % items.length);

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStart === null) return;
    const touchEnd = e.changedTouches[0].clientX;
    const distance = touchStart - touchEnd;

    if (distance > 50) {
      nextSlide();
    } else if (distance < -50) {
      prevSlide();
    }
    setTouchStart(null);
  };

  const mediaType = currentItem.media_type === 'tv' ? 'tv' : 'movie';
  const title = mediaType === 'movie' ? currentItem.title || '' : currentItem.name || '';
  const releaseDate =
    mediaType === 'movie' ? currentItem.release_date : currentItem.first_air_date;
  const year = releaseDate ? releaseDate.slice(0, 4) : '';
  const watchHref = `/${mediaType}/${currentItem.id}/watch`;
  const detailsHref = `/${mediaType}/${currentItem.id}`;

  return (
    <div
      className="relative w-full h-[76svh] md:h-[84svh] lg:h-[94svh] min-h-[520px] max-h-[1040px] overflow-hidden group"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Active Slide */}
      <div
        key={currentItem.id}
        className="relative w-full h-full flex flex-col justify-end pt-24 pb-[13svh] md:pb-[15svh] lg:pb-[18svh] animate-fade-in"
      >
        {/* Full-Bleed Crisp Backdrop — alpha-masked at bottom so it melts into AmbientBackdrop with zero seam */}
        {currentItem.backdrop_path && (
          <div className="absolute inset-0 z-0 pointer-events-none hero-backdrop-mask">
            <img
              src={getBackdropUrl(currentItem.backdrop_path, 'w1280')}
              alt={title || 'Featured'}
              loading="eager"
              decoding="async"
              fetchPriority="high"
              className="absolute inset-0 w-full h-full object-cover object-center opacity-85 md:opacity-80 origin-center animate-ken-burns"
              draggable={false}
            />
            {/* Left-side Editorial Readability Scrim */}
            <div className="absolute inset-0 bg-linear-to-r from-bg-primary/85 via-bg-primary/35 to-transparent" />
            {/* Mobile Readability Vignette */}
            <div className="md:hidden absolute inset-0 bg-linear-to-t from-bg-primary/70 via-bg-primary/25 to-transparent" />
            {/* Top Navbar Scrim */}
            <div className="absolute inset-x-0 top-0 h-32 bg-linear-to-b from-black/65 via-black/25 to-transparent" />
          </div>
        )}

        {/* Bottom-Left Editorial Content Stack */}
        <div className="relative z-20 w-full px-5 sm:px-8 md:px-12 lg:px-16 2xl:px-20 pointer-events-none">
          <div className="max-w-2xl lg:max-w-3xl pointer-events-auto space-y-4">
            {/* Title Logo or Bold Typography */}
            <div
              className={animateIntro ? 'animate-slide-up' : ''}
              style={
                animateIntro
                  ? { animationDelay: '60ms', animationFillMode: 'both' }
                  : undefined
              }
            >
              <TitleLogo
                logoPath={currentItem.logoPath}
                title={title}
                as="h1"
                priority
                imgClassName="max-h-24 sm:max-h-28 md:max-h-36 w-auto max-w-[85%] object-contain object-left drop-shadow-[0_8px_28px_rgba(0,0,0,0.85)]"
                textClassName="font-outfit text-[clamp(2.25rem,5.5vw,4.75rem)] tracking-[-0.035em] font-black text-white leading-[0.96] drop-shadow-2xl"
              />
            </div>

            {/* Meta Line */}
            <div
              className={`flex flex-wrap items-center gap-2 text-xs sm:text-sm font-medium text-zinc-200/90 ${
                animateIntro ? 'animate-slide-up' : ''
              }`}
              style={
                animateIntro
                  ? { animationDelay: '120ms', animationFillMode: 'both' }
                  : undefined
              }
            >
              {currentItem.genreNames && currentItem.genreNames.length > 0 && (
                <span>{currentItem.genreNames.slice(0, 3).join(', ')}</span>
              )}
              {currentItem.genreNames && currentItem.genreNames.length > 0 && year && (
                <span className="text-zinc-500">·</span>
              )}
              {year && <span>{year}</span>}
              {currentItem.vote_average > 0 && (
                <>
                  <span className="text-zinc-500">·</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-white">
                    <Star
                      className="w-3.5 h-3.5 text-accent-red fill-accent-red"
                      aria-hidden="true"
                    />
                    {currentItem.vote_average.toFixed(1)}
                  </span>
                </>
              )}
              <span className="ml-1 rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest text-white/85">
                {mediaType === 'tv' ? 'Series' : 'Film'}
              </span>
            </div>

            {/* Overview */}
            {currentItem.overview && (
              <p
                className={`text-zinc-200/90 text-sm md:text-base line-clamp-2 md:line-clamp-3 max-w-[60ch] leading-relaxed font-normal drop-shadow ${
                  animateIntro ? 'animate-slide-up' : ''
                }`}
                style={
                  animateIntro
                    ? { animationDelay: '170ms', animationFillMode: 'both' }
                    : undefined
                }
              >
                {currentItem.overview}
              </p>
            )}

            {/* Action Pills: Flic Crimson Watch + Glass Details */}
            <div
              className={`flex flex-wrap items-center gap-3 pt-1 ${
                animateIntro ? 'animate-slide-up' : ''
              }`}
              style={
                animateIntro
                  ? { animationDelay: '220ms', animationFillMode: 'both' }
                  : undefined
              }
            >
              <Link
                href={watchHref}
                prefetch={false}
                className="group/btn inline-flex items-center gap-2.5 rounded-full bg-accent-red hover:bg-accent-red-light px-6 py-3 text-sm font-bold text-white transition-all duration-200 ease-spring active:scale-[0.97] shadow-[0_8px_24px_rgba(225,29,72,0.4)] hover:shadow-[0_10px_30px_rgba(225,29,72,0.55)]"
              >
                <Play fill="currentColor" size={16} aria-hidden="true" />
                <span>Watch</span>
              </Link>
              <Link
                href={detailsHref}
                prefetch={false}
                className="inline-flex items-center gap-2 rounded-full glass-acrylic px-5 py-3 text-sm font-semibold text-white hover:bg-white/15 transition-all duration-200 ease-spring active:scale-[0.97]"
              >
                <Info size={16} aria-hidden="true" />
                <span>Details</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Side Edge Chevrons (Desktop) */}
      {items.length > 1 && (
        <>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              prevSlide();
            }}
            aria-label="Previous Slide"
            className="hidden md:flex absolute left-4 lg:left-6 top-1/2 -translate-y-1/2 z-30 w-11 h-11 rounded-full items-center justify-center glass-acrylic text-white/80 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 hover:text-white hover:border-accent-red/50 transition-all duration-200 active:scale-95"
          >
            <ChevronLeft size={22} />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              nextSlide();
            }}
            aria-label="Next Slide"
            className="hidden md:flex absolute right-4 lg:right-6 top-1/2 -translate-y-1/2 z-30 w-11 h-11 rounded-full items-center justify-center glass-acrylic text-white/80 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 hover:text-white hover:border-accent-red/50 transition-all duration-200 active:scale-95"
          >
            <ChevronRight size={22} />
          </button>
        </>
      )}

      {/* Dot Indicators (Bottom-Right above overlap) */}
      {items.length > 1 && (
        <div
          className="absolute bottom-[10svh] md:bottom-[12svh] lg:bottom-[15svh] right-5 sm:right-8 md:right-12 lg:right-16 z-30 flex items-center gap-1.5"
          role="tablist"
          aria-label="Featured slides"
        >
          {items.map((slide, index) => {
            const active = index === currentIndex;
            return (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`Slide ${index + 1}`}
                onClick={() => setCurrentIndex(index)}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  active
                    ? 'w-7 bg-accent-red shadow-[0_0_10px_rgba(225,29,72,0.8)]'
                    : 'w-1.5 bg-white/35 hover:bg-white/65'
                }`}
              />
            );
          })}
        </div>
      )}
    </div>
  );
};
