'use client';

import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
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
}

const INTRO_STORAGE_KEY = 'flic:hero-intro-seen';

export const HeroSection: React.FC<HeroSectionProps> = ({ items }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isInView, setIsInView] = useState(true);
  const [isTabVisible, setIsTabVisible] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);
  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);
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
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(Boolean(entry?.isIntersecting)),
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const handleVisibility = () => {
      setIsTabVisible(document.visibilityState === 'visible');
    };
    handleVisibility();
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  const isActive = isInView && isTabVisible;

  useEffect(() => {
    if (!items || items.length <= 1 || isHovered || !isActive) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % items.length);
    }, 7000);
    return () => clearInterval(interval);
  }, [items, isHovered, isActive]);

  const currentItem = items?.[currentIndex] ?? items?.[0];

  if (!items || items.length === 0 || !currentItem) return null;

  const nextSlide = () => setCurrentIndex((prev) => (prev + 1) % items.length);
  const prevSlide = () =>
    setCurrentIndex((prev) => (prev - 1 + items.length) % items.length);

  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.targetTouches[0];
    if (!touch) return;
    touchStartXRef.current = touch.clientX;
    touchStartYRef.current = touch.clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const startX = touchStartXRef.current;
    const startY = touchStartYRef.current;
    touchStartXRef.current = null;
    touchStartYRef.current = null;
    if (startX === null || startY === null) return;
    const touch = e.changedTouches[0];
    if (!touch) return;
    const dx = startX - touch.clientX;
    const dy = startY - touch.clientY;

    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
      if (dx > 0) {
        nextSlide();
      } else {
        prevSlide();
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (items.length <= 1) return;
    if (e.key === 'ArrowRight') {
      nextSlide();
    } else if (e.key === 'ArrowLeft') {
      prevSlide();
    }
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
      ref={containerRef}
      className="relative w-full h-[68svh] sm:h-[74svh] md:h-[84svh] lg:h-[94svh] min-h-[440px] sm:min-h-[520px] max-h-[1040px] overflow-hidden group focus-visible:outline-none"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onKeyDown={handleKeyDown}
    >
      {/* Active Slide */}
      <div
        key={currentItem.id}
        className="relative w-full h-full flex flex-col justify-end pt-20 pb-10 sm:pb-14 md:pt-24 md:pb-[15svh] lg:pb-[18svh] animate-fade-in"
      >
        {/* Full-Bleed Crisp Backdrop — pure-CSS clear → translucent → #030305 fade */}
        {currentItem.backdrop_path && (
          <div className="absolute inset-0 z-0 pointer-events-none">
            <Image
              src={getBackdropUrl(currentItem.backdrop_path, 'w1280')}
              alt={title || 'Featured'}
              fill
              priority
              fetchPriority="high"
              sizes="100vw"
              className={`object-cover object-center opacity-85 md:opacity-80 origin-center transform-gpu animate-ken-burns ${
                !isActive ? '[animation-play-state:paused]' : ''
              }`}
              draggable={false}
            />
            {/* Multi-stop vertical fade to #030305 */}
            <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(3,3,5,0.55)_0%,rgba(3,3,5,0.1)_20%,transparent_48%,rgba(3,3,5,0.5)_72%,rgba(3,3,5,0.88)_88%,#030305_100%)]" />
            {/* Left-side Editorial Readability Scrim */}
            <div className="absolute inset-0 bg-linear-to-r from-bg-primary/85 via-bg-primary/35 to-transparent" />
            {/* Mobile Readability Vignette */}
            <div className="md:hidden absolute inset-0 bg-linear-to-t from-bg-primary/70 via-bg-primary/25 to-transparent" />
          </div>
        )}

        {/* Bottom-Left Editorial Content Stack */}
        <div className="relative z-20 w-full px-4 sm:px-8 md:px-12 lg:px-16 2xl:px-20 pointer-events-none">
          <div className="max-w-2xl lg:max-w-3xl pointer-events-auto space-y-3 sm:space-y-4">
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
                optimized
                imgClassName="max-h-16 sm:max-h-24 md:max-h-36 w-auto max-w-[85%] object-contain object-left drop-shadow-[0_8px_28px_rgba(0,0,0,0.85)]"
                textClassName="font-outfit text-[clamp(1.85rem,5.5vw,4.75rem)] tracking-[-0.035em] font-black text-white leading-[0.98] drop-shadow-2xl"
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
              className={`grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center sm:gap-3 pt-1 ${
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
                className="group/btn inline-flex items-center justify-center gap-2 rounded-full bg-accent-red hover:bg-accent-red-light px-5 sm:px-6 py-3 text-sm font-bold text-white transition-[transform,background-color,border-color,color] duration-200 ease-spring active:scale-[0.97] shadow-[0_8px_24px_rgba(225,29,72,0.4)] hover:shadow-[0_10px_30px_rgba(225,29,72,0.55)]"
              >
                <Play fill="currentColor" size={16} aria-hidden="true" />
                <span>Watch</span>
              </Link>
              <Link
                href={detailsHref}
                prefetch={false}
                className="inline-flex items-center justify-center gap-2 rounded-full glass-acrylic px-5 py-3 text-sm font-semibold text-white hover:bg-white/15 transition-[transform,background-color,border-color,color] duration-200 ease-spring active:scale-[0.97]"
              >
                <Info size={16} aria-hidden="true" />
                <span>Details</span>
              </Link>
            </div>

            {/* Subtle Mobile Slide Indicator Dots */}
            {items.length > 1 && (
              <div className="flex md:hidden items-center gap-1.5 pt-1.5" aria-label="Slide indicators">
                {items.map((slide, idx) => (
                  <button
                    key={`${slide.media_type ?? 'm'}-${slide.id}`}
                    type="button"
                    aria-label={`Go to slide ${idx + 1}`}
                    aria-current={idx === currentIndex ? 'true' : undefined}
                    onClick={() => setCurrentIndex(idx)}
                    className={`h-1.5 rounded-full transition-[width,background-color] duration-200 ${
                      idx === currentIndex ? 'w-5 bg-accent-red' : 'w-1.5 bg-white/30'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom-Right Prev/Next Slide Controls (Desktop only; mobile uses touch swipe) */}
      {items.length > 1 && (
        <div className="hidden md:inline-flex absolute bottom-[15svh] lg:bottom-[18svh] right-12 lg:right-16 2xl:right-20 z-30 items-center gap-1.5 rounded-full glass-acrylic p-1.5 shadow-[0_12px_32px_rgba(0,0,0,0.45)]">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              prevSlide();
            }}
            aria-label="Previous slide"
            className="w-10 h-10 rounded-full flex items-center justify-center bg-white/6 border border-white/10 text-white/85 hover:text-white hover:bg-white/15 hover:border-white/20 active:scale-90 transition-[transform,background-color,border-color,color] duration-200 ease-spring"
          >
            <ChevronLeft size={18} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              nextSlide();
            }}
            aria-label="Next slide"
            className="w-10 h-10 rounded-full flex items-center justify-center bg-white/6 border border-white/10 text-white/85 hover:text-white hover:bg-white/15 hover:border-white/20 active:scale-90 transition-[transform,background-color,border-color,color] duration-200 ease-spring"
          >
            <ChevronRight size={18} aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
};
