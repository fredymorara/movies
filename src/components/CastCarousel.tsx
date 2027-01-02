'use client';

/* eslint-disable @next/next/no-img-element */
import React, { useRef, useState, useEffect, useCallback } from 'react';
import { User, ChevronLeft, ChevronRight } from 'lucide-react';
import { getImageUrl } from '@/lib/tmdb';

interface CastCarouselProps {
  cast: {
    id: number;
    name: string;
    character: string;
    profile_path: string | null;
  }[];
}

export const CastCarousel: React.FC<CastCarouselProps> = ({ cast }) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const [showLeft, setShowLeft] = useState(false);
  const [showRight, setShowRight] = useState(true);

  const handleScroll = useCallback(() => {
    if (rafRef.current !== null) return;
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null;
      if (scrollRef.current) {
        const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
        setShowLeft(scrollLeft > 20);
        setShowRight(scrollLeft < scrollWidth - clientWidth - 20);
      }
    });
  }, []);

  useEffect(() => {
    handleScroll();
    window.addEventListener('resize', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('resize', handleScroll);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, [handleScroll]);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const { clientWidth } = scrollRef.current;
      const scrollAmount = direction === 'left' ? -clientWidth * 0.75 : clientWidth * 0.75;
      scrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  if (!cast || cast.length === 0) return null;

  const topCast = cast.slice(0, 20);

  return (
    <div className="py-8 relative group/carousel [content-visibility:auto] [contain-intrinsic-size:auto_220px]">
      <div className="flex items-center justify-between mb-4 px-4 sm:px-6 md:px-10 lg:px-12 2xl:px-20">
        <h2 className="text-xl md:text-2xl font-bold text-white tracking-tight">
          Top Cast
        </h2>
        {/* Navigation Arrows for Desktop */}
        <div className="hidden md:flex items-center gap-2">
          <button 
            onClick={() => scroll('left')}
            disabled={!showLeft}
            className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white transition-[transform,border-color,background-color,opacity] duration-300 hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed hover:scale-105 active:scale-95"
            aria-label="Scroll left"
          >
            <ChevronLeft size={20} />
          </button>
          <button 
            onClick={() => scroll('right')}
            disabled={!showRight}
            className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white transition-[transform,border-color,background-color,opacity] duration-300 hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed hover:scale-105 active:scale-95"
            aria-label="Scroll right"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>
      
      <div 
        ref={scrollRef}
        onScroll={handleScroll}
        className="flex overflow-x-auto gap-6 md:gap-8 px-4 sm:px-6 md:px-10 lg:px-12 2xl:px-20 pt-2 pb-8 scroll-smooth no-scrollbar snap-x"
      >
        {topCast.map((person) => (
          <div key={person.id} className="shrink-0 w-25 md:w-30 flex flex-col items-center group snap-start">
            <div className="w-24 h-24 md:w-28 md:h-28 rounded-full overflow-hidden bg-bg-secondary mb-4 border border-white/5 group-hover:border-white/20 group-active:scale-95 transition-[transform,border-color,background-color,opacity] duration-500 ease-spring relative shadow-lg">
              {person.profile_path ? (
                <img
                  src={getImageUrl(person.profile_path, 'w185')}
                  alt={person.name}
                  className="absolute inset-0 w-full h-full object-cover transform-gpu transition-transform duration-700 ease-spring group-hover:scale-110"
                  loading="lazy"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-zinc-400 bg-white/5">
                  <User size={40} aria-hidden="true" />
                </div>
              )}
            </div>
            <span className="text-white font-bold text-sm text-center leading-tight mb-1 group-hover:text-white/80 transition-colors">
              {person.name}
            </span>
            <span className="text-zinc-400 text-xs text-center leading-tight font-medium">
              {person.character}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
