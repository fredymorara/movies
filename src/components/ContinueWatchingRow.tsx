'use client';

import React, { useRef, useState, useEffect } from 'react';
import Link from 'next/link';
import { X, Play, ChevronLeft, ChevronRight } from 'lucide-react';
import { useContinueWatching } from '@/contexts/ContinueWatchingContext';
import { getImageUrl, getBackdropUrl } from '@/lib/tmdb';
import { SkeletonRow } from './SkeletonLoader';
import { CinematicImage } from './CinematicImage';

interface ContinueWatchingRowProps {
  filterMediaType?: 'movie' | 'tv';
}

export const ContinueWatchingRow: React.FC<ContinueWatchingRowProps> = ({ filterMediaType }) => {
  const { watchHistory, loading, removeFromHistory } = useContinueWatching();
  const rowRef = useRef<HTMLDivElement>(null);
  const [showLeftArrow, setShowLeftArrow] = useState(false);
  const [showRightArrow, setShowRightArrow] = useState(true);

  const handleScroll = () => {
    if (!rowRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = rowRef.current;
    setShowLeftArrow(scrollLeft > 0);
    setShowRightArrow(Math.ceil(scrollLeft + clientWidth) < scrollWidth);
  };

  const filteredHistory = filterMediaType 
    ? watchHistory?.filter(item => item.mediaType === filterMediaType)
    : watchHistory;

  useEffect(() => {
    if (filteredHistory && filteredHistory.length > 0) {
      handleScroll();
    }
    window.addEventListener('resize', handleScroll);
    return () => window.removeEventListener('resize', handleScroll);
  }, [filteredHistory]);

  const scroll = (direction: 'left' | 'right') => {
    if (!rowRef.current) return;
    const { clientWidth } = rowRef.current;
    const scrollAmount = direction === 'left' ? -clientWidth + 100 : clientWidth - 100;
    rowRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
  };

  if (loading) {
    return (
      <div className="py-2">
        <div className="flex items-end justify-between mb-4 px-4 md:px-12">
          <h2 className="text-2xl md:text-3xl font-outfit font-black text-white tracking-tight leading-none">
            Continue Watching
          </h2>
          {/* Fake Navigation Buttons for Loading State */}
          <div className="flex items-center gap-2 opacity-50">
            <div className="w-11 h-11 md:w-10 md:h-10 rounded-full border border-white/5 bg-transparent" />
            <div className="w-11 h-11 md:w-10 md:h-10 rounded-full border border-white/5 bg-transparent" />
          </div>
        </div>
        <SkeletonRow widthClass="w-55 md:w-70 lg:w-[320px]" aspect="16/9" />
      </div>
    );
  }

  if (!filteredHistory || filteredHistory.length === 0) {
    return null;
  }

  return (
    <div className="py-2 relative">
      <div className="flex items-end justify-between mb-4 px-4 md:px-12">
        <h2 className="text-2xl md:text-3xl font-outfit font-black text-white tracking-tight leading-none">
          Continue Watching
        </h2>
        
        {/* Navigation Buttons */}
        <div className="flex items-center gap-2">
          <button 
            onClick={() => scroll('left')}
            disabled={!showLeftArrow}
            className={`w-11 h-11 md:w-10 md:h-10 rounded-full flex items-center justify-center transition-all duration-300 ease-spring border ${
              showLeftArrow 
                ? 'bg-white/5 border-white/10 hover:bg-white/10 text-white cursor-pointer active:scale-95 hover:shadow-[0_4px_20px_rgba(255,255,255,0.1)]' 
                : 'bg-transparent border-white/5 text-white/20 cursor-not-allowed'
            }`}
            aria-label="Scroll left"
          >
            <ChevronLeft size={20} className="pr-0.5" />
          </button>
          <button 
            onClick={() => scroll('right')}
            disabled={!showRightArrow}
            className={`w-11 h-11 md:w-10 md:h-10 rounded-full flex items-center justify-center transition-all duration-300 ease-spring border ${
              showRightArrow 
                ? 'bg-white/5 border-white/10 hover:bg-white/10 text-white cursor-pointer active:scale-95 hover:shadow-[0_4px_20px_rgba(255,255,255,0.1)]' 
                : 'bg-transparent border-white/5 text-white/20 cursor-not-allowed'
            }`}
            aria-label="Scroll right"
          >
            <ChevronRight size={20} className="pl-0.5" />
          </button>
        </div>
      </div>
      
      <div className="relative group/row">
        {/* Left Fade Mask */}
        <div className={`absolute left-0 top-0 bottom-0 w-8 md:w-16 bg-linear-to-r from-bg-primary to-transparent pointer-events-none transition-opacity duration-500 z-10 ${showLeftArrow ? 'opacity-100' : 'opacity-0'}`} />

        <div 
          ref={rowRef}
          onScroll={handleScroll}
          className="flex overflow-x-auto gap-4 md:gap-6 px-4 md:px-12 pb-4 pt-2 scroll-smooth snap-x snap-mandatory no-scrollbar"
        >
          {filteredHistory.map((item) => {
            const href = `/${item.mediaType}/${item.id}/watch`;
            const imageUrl = item.backdropPath 
              ? getBackdropUrl(item.backdropPath, 'w780')
              : getImageUrl(item.posterPath, 'w500');
              
            return (
              <div key={`${item.mediaType}-${item.id}`} className="shrink-0 snap-start w-55 md:w-70 lg:w-[320px] group/item relative outline-none">
                
                {/* Delete Button */}
                <button 
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    removeFromHistory(item.id, item.mediaType);
                  }}
                  className="absolute -top-3 -right-3 z-30 w-10 h-10 lg:w-8 lg:h-8 bg-black/80 backdrop-blur-md hover:bg-white text-zinc-400 hover:text-black rounded-full flex items-center justify-center shadow-[0_4px_12px_rgba(0,0,0,0.5)] border border-white/10 transition-all duration-300 ease-spring opacity-100 lg:opacity-0 lg:group-hover/item:opacity-100 hover:scale-110 active:scale-90"
                  aria-label="Remove from history"
                >
                  <X size={16} strokeWidth={2.5} />
                </button>

                <Link href={href} className="block relative w-full outline-none">
                  {/* Single Bezel / Card Core */}
                  <div className="relative w-full aspect-video rounded-[1.625rem] overflow-hidden bg-bg-secondary shadow-[0_4px_24px_rgba(0,0,0,0.2)] border border-white/5 transition-all duration-700 ease-spring group-hover/item:-translate-y-2 group-hover/item:shadow-[0_20px_40px_rgba(0,0,0,0.5)] group-active/item:scale-[0.98] group-active/item:translate-y-0">
                    {imageUrl ? (
                      <CinematicImage
                        src={imageUrl}
                        alt={item.title}
                        className="absolute inset-0 w-full h-full transition-transform duration-700 ease-spring group-hover/item:scale-105 opacity-80 group-hover/item:opacity-100"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-zinc-600 font-medium">
                        No Image
                      </div>
                    )}
                    
                    {/* Play Overlay */}
                    <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover/item:opacity-100 transition-opacity duration-500 ease-spring">
                      <div className="w-14 h-14 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center pl-1 text-white shadow-[0_0_30px_rgba(255,255,255,0.1)] transition-transform duration-500 ease-spring group-hover/item:scale-110">
                        <Play fill="currentColor" size={24} />
                      </div>
                    </div>

                    {/* Glowing Hairline Progress Bar */}
                    <div className="absolute bottom-0 left-0 w-full h-0.5 bg-black/60 backdrop-blur-sm z-20">
                      <div 
                        className="h-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.8)] relative"
                        style={{ width: `${Math.max(2, item.progress)}%` }}
                      >
                        <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-1 bg-white rounded-full shadow-[0_0_12px_rgba(255,255,255,1)]" />
                      </div>
                    </div>
                  </div>
                </Link>
                
                {/* Info Text */}
                <div className="mt-4 px-2">
                  <h3 className="text-white font-bold text-base line-clamp-1 group-hover/item:text-white/80 transition-colors tracking-tight">
                    {item.title.replace(/\s*-\s*S\d+\s*E\d+.*$/, '')}
                  </h3>
                  <p className="text-zinc-400 text-xs mt-1.5 font-medium tabular-nums uppercase tracking-wider">
                    {(() => {
                      if (item.mediaType === 'tv' && item.season && item.episode) {
                        const titlePart = item.episodeTitle ? `· ${item.episodeTitle}` : '';
                        return `S${item.season} E${item.episode} ${titlePart}`;
                      }
                      if (item.mediaType === 'tv' && item.episode) {
                        const titlePart = item.episodeTitle ? `· ${item.episodeTitle}` : '';
                        return `Episode ${item.episode} ${titlePart}`;
                      }
                      return item.mediaType === 'tv' ? 'TV Show' : 'Movie';
                    })()}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Fade Mask */}
        <div className={`absolute right-0 top-0 bottom-0 w-8 md:w-16 bg-linear-to-l from-bg-primary to-transparent pointer-events-none transition-opacity duration-500 z-10 ${showRightArrow ? 'opacity-100' : 'opacity-0'}`} />
      </div>
    </div>
  );
};
