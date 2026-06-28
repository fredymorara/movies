'use client';

import React, { useRef, useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, PlayCircle } from 'lucide-react';
import Link from 'next/link';
import { MediaItem } from '@/lib/tmdb-types';
import { getImageUrl } from '@/lib/tmdb';

interface PremiumBackdropCarouselProps {
  title: string;
  items: MediaItem[];
}

export const PremiumBackdropCarousel: React.FC<PremiumBackdropCarouselProps> = ({ title, items }) => {
  const rowRef = useRef<HTMLDivElement>(null);
  const [showLeftArrow, setShowLeftArrow] = useState(false);
  const [showRightArrow, setShowRightArrow] = useState(true);

  const handleScroll = () => {
    if (!rowRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = rowRef.current;
    setShowLeftArrow(scrollLeft > 0);
    setShowRightArrow(Math.ceil(scrollLeft + clientWidth) < scrollWidth);
  };

  useEffect(() => {
    handleScroll();
    window.addEventListener('resize', handleScroll);
    return () => window.removeEventListener('resize', handleScroll);
  }, [items]);

  const scroll = (direction: 'left' | 'right') => {
    if (!rowRef.current) return;
    const { clientWidth } = rowRef.current;
    const scrollAmount = direction === 'left' ? -clientWidth + 100 : clientWidth - 100;
    rowRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
  };

  if (!items || items.length === 0) return null;

  return (
    <div className="py-4 group relative">
      <div className="flex items-center gap-3 mb-6 pl-6 md:pl-12">
        <div className="w-1.5 h-8 bg-brand-primary rounded-full shadow-[0_0_15px_rgba(255,0,0,0.6)]" />
        <h2 className="text-2xl md:text-3xl font-outfit font-black text-white tracking-tight">
          {title}
        </h2>
      </div>
      
      <div className="relative">
        {/* Left Arrow */}
        {showLeftArrow && (
          <button 
            onClick={() => scroll('left')}
            className="absolute left-4 top-1/2 -translate-y-1/2 z-20 w-14 h-14 bg-black/40 backdrop-blur-xl border border-white/10 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-500 ease-spring hover:scale-110 hover:bg-black/60 hover:border-white/30 shadow-[0_8px_32px_rgba(0,0,0,0.5)] active:scale-95"
            aria-label="Scroll left"
          >
            <ChevronLeft size={32} className="text-white pr-1" />
          </button>
        )}

        {/* Left Fade Mask */}
        <div className={`absolute left-0 top-0 bottom-0 w-8 md:w-16 bg-gradient-to-r from-bg-primary to-transparent pointer-events-none transition-opacity duration-500 z-10 ${showLeftArrow ? 'opacity-100' : 'opacity-0'}`} />

        {/* Scroll Container */}
        <div 
          ref={rowRef}
          onScroll={handleScroll}
          className="flex overflow-x-auto gap-4 md:gap-6 px-6 md:px-12 pb-8 pt-2 scroll-smooth snap-x snap-mandatory no-scrollbar"
        >
          {items.map((item, index) => {
            const type = item.media_type || 'movie';
            const href = `/${type}/${item.id}`;
            const itemTitle = type === 'movie' ? (item.title || '') : (item.name || '');
            const backdrop = item.backdrop_path || item.poster_path; // Fallback to poster if no backdrop
            
            return (
              <Link 
                key={`${type}-${item.id}-${index}`}
                href={href}
                className="group/card relative block shrink-0 snap-start w-[280px] sm:w-[320px] md:w-[400px] aspect-video rounded-2xl overflow-hidden bg-bg-secondary border border-white/5 shadow-[0_8px_24px_rgba(0,0,0,0.4)] transition-all duration-700 ease-spring hover:-translate-y-2 hover:scale-[1.03] hover:shadow-[0_20px_40px_rgba(0,0,0,0.6),0_0_20px_rgba(255,255,255,0.05)] hover:border-white/15 outline-none focus-visible:ring-2 focus-visible:ring-brand-primary"
              >
                {/* Backdrop Image */}
                {backdrop ? (
                  <img
                    src={getImageUrl(backdrop, 'w780')}
                    alt={itemTitle}
                    loading="lazy"
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-spring group-hover/card:scale-110"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center bg-bg-tertiary">
                    <span className="text-zinc-600 font-medium">No Image</span>
                  </div>
                )}

                {/* Number Indicator */}
                <div className="absolute top-0 left-0 bg-black/60 backdrop-blur-md px-4 py-2 rounded-br-2xl border-b border-r border-white/10 z-10">
                  <span className="text-white font-black font-outfit text-xl">#{index + 1}</span>
                </div>

                {/* Play Button Overlay */}
                <div className="absolute inset-0 flex items-center justify-center z-10 opacity-0 group-hover/card:opacity-100 transition-opacity duration-500">
                  <div className="w-16 h-16 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center border border-white/20 transform scale-75 group-hover/card:scale-100 transition-transform duration-500 ease-spring">
                    <PlayCircle className="w-8 h-8 text-white ml-1" />
                  </div>
                </div>

                {/* Bottom Gradient & Text */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent flex flex-col justify-end p-5 transition-opacity duration-500">
                  <div className="transform translate-y-2 group-hover/card:translate-y-0 transition-transform duration-500 ease-spring">
                    <h3 className="text-white font-bold text-lg md:text-xl line-clamp-1 leading-tight mb-1.5 tracking-tight drop-shadow-lg">
                      {itemTitle}
                    </h3>
                    <div className="flex items-center gap-3 text-xs md:text-sm font-medium">
                      {item.vote_average > 0 && (
                        <span className="flex items-center text-amber-400 font-bold bg-amber-400/10 px-2 py-0.5 rounded-md border border-amber-400/20">
                          ★ {item.vote_average.toFixed(1)}
                        </span>
                      )}
                      <span className="capitalize px-2 py-0.5 bg-white/10 text-white rounded-md border border-white/10 backdrop-blur-sm">
                        {type}
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Right Fade Mask */}
        <div className={`absolute right-0 top-0 bottom-0 w-8 md:w-16 bg-gradient-to-l from-bg-primary to-transparent pointer-events-none transition-opacity duration-500 z-10 ${showRightArrow ? 'opacity-100' : 'opacity-0'}`} />

        {/* Right Arrow */}
        {showRightArrow && (
          <button 
            onClick={() => scroll('right')}
            className="absolute right-4 top-1/2 -translate-y-1/2 z-20 w-14 h-14 bg-black/40 backdrop-blur-xl border border-white/10 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-500 ease-spring hover:scale-110 hover:bg-black/60 hover:border-white/30 shadow-[0_8px_32px_rgba(0,0,0,0.5)] active:scale-95"
            aria-label="Scroll right"
          >
            <ChevronRight size={32} className="text-white pl-1" />
          </button>
        )}
      </div>
    </div>
  );
};
