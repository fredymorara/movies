/* eslint-disable @next/next/no-img-element */
'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Play, ChevronLeft, ChevronRight, Film, Tv } from 'lucide-react';
import { getBackdropUrl } from '@/lib/tmdb';
import { RatingBadge } from './RatingBadge';
import { MediaItem } from '@/lib/tmdb-types';

interface HeroSectionProps {
  items: MediaItem[];
}

export const HeroSection: React.FC<HeroSectionProps> = ({ items }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [touchStart, setTouchStart] = useState<number | null>(null);

  useEffect(() => {
    if (!items || items.length <= 1 || isHovered) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % items.length);
    }, 7000); // Auto-rotate every 7 seconds
    return () => clearInterval(interval);
  }, [items, isHovered]);

  if (!items || items.length === 0) return null;

  const nextSlide = () => setCurrentIndex((prev) => (prev + 1) % items.length);
  const prevSlide = () => setCurrentIndex((prev) => (prev - 1 + items.length) % items.length);

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStart === null) return;
    const touchEnd = e.changedTouches[0].clientX;
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > 50;
    const isRightSwipe = distance < -50;

    if (isLeftSwipe) {
      nextSlide();
    } else if (isRightSwipe) {
      prevSlide();
    }
  };

  const currentItem = items[currentIndex] ?? items[0];
  const title = currentItem.media_type === 'movie' ? currentItem.title : currentItem.name;
  const href = `/${currentItem.media_type}/${currentItem.id}`;

  return (
    <div 
      className="relative w-full h-[72vh] lg:h-[82vh] min-h-130 lg:min-h-150 bg-bg-primary overflow-hidden group"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      
      {/* Active Slide */}
      <div
        key={currentItem.id}
        className="relative w-full h-full flex flex-col justify-center animate-fade-in"
      >
        {/* Background Image */}
        {currentItem.backdrop_path && (
          <div className="absolute inset-0 z-0 pointer-events-none">
            <img
              src={getBackdropUrl(currentItem.backdrop_path, 'w1280')}
              alt={title || 'Hero'}
              loading="eager"
              decoding="async"
              fetchPriority="high"
              className="absolute inset-0 w-full h-full object-cover object-center opacity-75 md:opacity-60 origin-center animate-ken-burns"
              draggable={false}
            />
            {/* Lightweight Ambient Vignette */}
            <div className="hidden md:block absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_top_right,var(--tw-gradient-stops))] from-accent-red/15 via-bg-primary/70 to-bg-primary/95" />
            
            {/* Mobile Text Protector (Center) */}
            <div className="md:hidden absolute inset-0 z-0 bg-[radial-gradient(circle_at_center,var(--tw-gradient-stops))] from-bg-primary/80 via-bg-primary/40 to-transparent" />

            {/* Bottom Blend into Page */}
            <div className="absolute bottom-0 w-full h-24 md:h-2/3 bg-linear-to-t from-bg-primary via-bg-primary/60 md:via-bg-primary/80 to-transparent z-0" />
          </div>
        )}

        {/* Edge shading keeps navigation and hero content readable */}
        <div className="absolute inset-x-0 top-0 z-10 h-32 bg-linear-to-b from-black/70 via-black/25 to-transparent pointer-events-none" />
        <div className="absolute inset-x-0 bottom-0 z-10 h-44 bg-linear-to-t from-black/80 via-black/35 to-transparent pointer-events-none" />

        <div className="relative z-20 w-full px-5 sm:px-8 md:px-12 lg:px-16 2xl:px-24 pointer-events-none">
          <div className="max-w-3xl 2xl:max-w-4xl pointer-events-auto">
          
            {/* Title and Ratings */}
            <div className="flex items-center gap-3 mb-5 flex-wrap animate-slide-up" style={{ animationDelay: '60ms', animationFillMode: 'both' }}>
              {currentItem.vote_average ? (
                <div className="scale-90 origin-left">
                  <RatingBadge rating={currentItem.vote_average} showRing={true} size="sm" />
                </div>
              ) : null}
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-bg-primary/80 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/75">
                {currentItem.media_type === 'tv' ? <Tv size={12} /> : <Film size={12} />}
                {currentItem.media_type === 'tv' ? 'Series' : 'Film'}
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/60">{currentIndex + 1} / {items.length}</span>
            </div>

            {/* Title */}
            <h1 className="font-outfit text-[clamp(2.25rem,6.5vw,5.75rem)] tracking-[-0.04em] font-black text-white leading-[0.96] mb-5 max-w-4xl drop-shadow-2xl animate-slide-up" style={{ animationDelay: '120ms', animationFillMode: 'both' }}>
              {title}
            </h1>

            {/* Overview */}
            <div className="min-h-12 md:min-h-20 lg:min-h-24 mb-8">
              <p className="text-zinc-300 text-sm md:text-base lg:text-lg 2xl:text-xl line-clamp-2 md:line-clamp-3 max-w-[65ch] leading-relaxed font-medium animate-slide-up" style={{ animationDelay: '180ms', animationFillMode: 'both' }}>
                {currentItem.overview}
              </p>
            </div>

            {/* Island Buttons */}
            <div className="flex flex-wrap items-center gap-4 animate-slide-up" style={{ animationDelay: '240ms', animationFillMode: 'both' }}>
              <Link
                href={href}
                className="group/btn relative flex items-center gap-4 pl-5 pr-2 py-2 bg-accent-red text-white rounded-full font-bold transition-all duration-300 ease-spring active:scale-[0.98] shadow-[0_8px_24px_rgba(225,29,72,0.35)] hover:shadow-[0_10px_30px_rgba(225,29,72,0.5)]"
              >
                <span className="text-xs uppercase tracking-[0.16em] relative z-10">Watch Now</span>
                <div className="relative z-10 w-10 h-10 rounded-full bg-white/15 flex items-center justify-center transition-all duration-300 ease-spring group-hover/btn:bg-white group-hover/btn:text-accent-red group-hover/btn:translate-x-1 group-hover/btn:scale-105 shadow-md">
                  <Play fill="currentColor" size={18} className="ml-0.5" />
                </div>
              </Link>
            </div>

          </div>
        </div>
      </div>

      {/* Navigation Controls */}
      {items.length > 1 && (
        <div className="absolute bottom-6 md:bottom-10 right-5 md:right-12 z-30 flex items-center pointer-events-auto">
          <div className="flex items-center gap-2">
            <button 
              onClick={(e) => { e.stopPropagation(); prevSlide(); }}
              aria-label="Previous Slide"
              className="w-12 h-12 md:w-14 md:h-14 rounded-full flex items-center justify-center bg-bg-primary/75 border border-white/15 text-white transition-all duration-300 ease-spring hover:bg-bg-hover hover:scale-105 hover:border-accent-red/50 hover:text-accent-red active:scale-95"
            >
              <ChevronLeft size={24} strokeWidth={2} />
            </button>
            <button 
              onClick={(e) => { e.stopPropagation(); nextSlide(); }}
              aria-label="Next Slide"
              className="w-12 h-12 md:w-14 md:h-14 rounded-full flex items-center justify-center bg-bg-primary/75 border border-white/15 text-white transition-all duration-300 ease-spring hover:bg-bg-hover hover:scale-105 hover:border-accent-red/50 hover:text-accent-red active:scale-95"
            >
              <ChevronRight size={24} strokeWidth={2} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
