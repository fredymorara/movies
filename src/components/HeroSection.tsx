/* eslint-disable @next/next/no-img-element */
'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Play, ChevronLeft, ChevronRight } from 'lucide-react';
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

  return (
    <div 
      className="relative w-full h-[75vh] lg:h-[85vh] min-h-125 lg:min-h-150 bg-bg-primary overflow-hidden group"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      
      {/* Slider Track */}
      <div className="relative w-full h-full">
        {items.map((currentItem, index) => {
          const title = currentItem.media_type === 'movie' ? currentItem.title : currentItem.name;
          const href = `/${currentItem.media_type}/${currentItem.id}`;
          
          return (
            <div 
              key={currentItem.id} 
              className={`absolute inset-0 w-full h-full flex flex-col justify-center md:justify-end pb-16 md:pb-24 pt-24 md:pt-32 transition-opacity duration-1000 ease-in-out ${index === currentIndex ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'}`}
            >
              
              {/* Dynamic Ambient Bloom (Hidden on Mobile for Performance) */}
              {currentItem.backdrop_path && (
                <div className="hidden md:block absolute inset-0 z-0 overflow-hidden pointer-events-none">
                  <img
                    src={getBackdropUrl(currentItem.backdrop_path, 'w1280')}
                    alt=""
                    className="absolute inset-0 w-full h-full object-cover scale-[1.2] blur-[80px] opacity-40 mix-blend-screen saturate-[2]"
                  />
                </div>
              )}

              {/* Background Image with Ethereal Mask */}
              {currentItem.backdrop_path && (
                <div className="absolute inset-0 z-0 pointer-events-none">
                  <img
                    src={getBackdropUrl(currentItem.backdrop_path, 'w1280')}
                    alt={title || 'Hero'}
                    className={`absolute inset-0 w-full h-full object-cover object-top md:object-center opacity-80 md:opacity-60 mix-blend-normal md:mix-blend-screen origin-center ${index === currentIndex ? 'animate-ken-burns' : ''}`}
                    draggable={false}
                  />
                  {/* Desktop Radial Mesh Gradients */}
                  <div className={`hidden md:block absolute inset-[-50%] z-0 bg-[radial-gradient(ellipse_at_top_right,var(--tw-gradient-stops))] from-accent-red/20 via-bg-primary/80 to-bg-primary opacity-60 ${index === currentIndex ? 'animate-float-ambient' : ''}`} />
                  
                  {/* Mobile Text Protector (Center) */}
                  <div className="md:hidden absolute inset-0 z-0 bg-[radial-gradient(circle_at_center,var(--tw-gradient-stops))] from-bg-primary/80 via-bg-primary/40 to-transparent" />

                  {/* Bottom Blend into Page */}
                  <div className="absolute bottom-0 w-full h-24 md:h-2/3 bg-linear-to-t from-bg-primary via-bg-primary/60 md:via-bg-primary/80 to-transparent z-0" />
                </div>
              )}

              <div className="relative z-20 w-full max-w-350 mx-auto px-6 md:px-12 pointer-events-none">
                <div className="max-w-3xl pointer-events-auto">
                
                  {/* Title and Ratings */}
                  <div className={`flex items-center gap-3 mb-6 flex-wrap ${index === currentIndex ? 'animate-slide-up' : 'opacity-0'}`} style={{ animationDelay: '100ms' }}>
                    {currentItem.vote_average ? (
                      <div className="scale-90 origin-left">
                        <RatingBadge rating={currentItem.vote_average} showRing={true} size="sm" />
                      </div>
                    ) : null}
                    <span className="text-xs font-mono text-white/50">{index + 1} / {items.length}</span>
                  </div>

                  {/* Title */}
                  <h1 className={`font-outfit text-4xl md:text-6xl lg:text-7xl tracking-[-0.02em] font-black text-white leading-[1.1] mb-6 drop-shadow-2xl ${index === currentIndex ? 'animate-slide-up' : 'opacity-0'}`} style={{ animationDelay: '200ms' }}>
                    {title}
                  </h1>

                  {/* Overview */}
                  <div className="min-h-12 md:min-h-20 lg:min-h-24 mb-8">
                    <p className={`text-zinc-300 text-sm md:text-base lg:text-lg line-clamp-2 md:line-clamp-3 md:max-w-2xl leading-relaxed font-medium ${index === currentIndex ? 'animate-slide-up' : 'opacity-0'}`} style={{ animationDelay: '300ms' }}>
                      {currentItem.overview}
                    </p>
                  </div>

                  {/* Island Buttons */}
                  <div className={`flex flex-wrap items-center gap-4 ${index === currentIndex ? 'animate-slide-up' : 'opacity-0'}`} style={{ animationDelay: '400ms' }}>
                    <Link 
                      href={href}
                      className="group/btn relative flex items-center gap-4 pl-6 pr-2 py-2 bg-accent-red text-white rounded-full font-bold transition-all duration-500 ease-spring active:scale-[0.98] shadow-[0_0_30px_rgba(239,68,68,0.4)] hover:shadow-[0_0_50px_rgba(239,68,68,0.6)]"
                    >
                      <div className="absolute inset-0 rounded-full bg-accent-red/20 blur-xl transition-all duration-500 group-hover/btn:bg-accent-red/40 group-hover/btn:blur-2xl"></div>
                      <span className="text-sm uppercase tracking-wide relative z-10">Watch Now</span>
                      <div className="relative z-10 w-10 h-10 rounded-full bg-white/10 flex items-center justify-center transition-all duration-500 ease-spring group-hover/btn:bg-white group-hover/btn:text-accent-red group-hover/btn:translate-x-1 group-hover/btn:scale-105 shadow-md">
                        <Play fill="currentColor" size={18} className="ml-0.5" />
                      </div>
                    </Link>
                  </div>

                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Navigation Controls (Grouped Bottom Right) */}
      {items.length > 1 && (
        <div className="absolute bottom-6 md:bottom-10 right-6 md:right-12 z-30 flex gap-6 md:gap-8 items-center pointer-events-auto">
          {/* Slide Indicators */}
          <div className="flex gap-1 items-center" role="tablist" aria-label="Hero slider navigation">
            {items.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentIndex(idx)}
                aria-label={`Go to slide ${idx + 1}`}
                aria-selected={idx === currentIndex}
                role="tab"
                className="group h-11 flex items-center justify-center px-1.5 cursor-pointer touch-manipulation focus:outline-none"
              >
                <span className={`h-2.5 md:h-1.5 rounded-full transition-all duration-700 ease-spring ${
                  idx === currentIndex 
                    ? 'w-12 bg-accent-red shadow-[0_0_15px_rgba(239,68,68,0.8)]' 
                    : 'w-2 bg-white/20 group-hover:bg-white/50 group-hover:w-4'
                }`} />
              </button>
            ))}
          </div>
          
          {/* Grouped Arrows (Hidden on Mobile) */}
          <div className="hidden md:flex items-center gap-2">
            <button 
              onClick={(e) => { e.stopPropagation(); prevSlide(); }}
              aria-label="Previous Slide"
              className="w-12 h-12 md:w-14 md:h-14 rounded-full flex items-center justify-center bg-white/5 backdrop-blur-md border border-white/10 text-white transition-all duration-500 ease-spring hover:bg-white/20 hover:scale-105 hover:border-accent-red/50 hover:text-accent-red active:scale-95"
            >
              <ChevronLeft size={24} strokeWidth={2} />
            </button>
            <button 
              onClick={(e) => { e.stopPropagation(); nextSlide(); }}
              aria-label="Next Slide"
              className="w-12 h-12 md:w-14 md:h-14 rounded-full flex items-center justify-center bg-white/5 backdrop-blur-md border border-white/10 text-white transition-all duration-500 ease-spring hover:bg-white/20 hover:scale-105 hover:border-accent-red/50 hover:text-accent-red active:scale-95"
            >
              <ChevronRight size={24} strokeWidth={2} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
