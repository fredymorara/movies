'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Play, Info, ChevronLeft, ChevronRight } from 'lucide-react';
import { getBackdropUrl } from '@/lib/tmdb';
import { RatingBadge } from './RatingBadge';
import { MediaItem } from '@/lib/tmdb-types';

interface HeroSectionProps {
  items: MediaItem[];
}

export const HeroSection: React.FC<HeroSectionProps> = ({ items }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (!items || items.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % items.length);
    }, 8000); // Auto-rotate every 8 seconds
    return () => clearInterval(interval);
  }, [items]);

  if (!items || items.length === 0) return null;

  const currentItem = items[currentIndex];
  const title = currentItem.media_type === 'movie' ? currentItem.title : currentItem.name;
  const href = `/${currentItem.media_type}/${currentItem.id}`;

  const nextSlide = () => setCurrentIndex((prev) => (prev + 1) % items.length);
  const prevSlide = () => setCurrentIndex((prev) => (prev - 1 + items.length) % items.length);

  return (
    <div className="relative w-full h-[85vh] min-h-[600px] max-h-[1000px] flex items-center bg-[#050505] overflow-hidden group">
      {/* Background Image with Ethereal Mask */}
      {currentItem.backdrop_path && (
        <div className="absolute inset-0 z-0 transition-opacity duration-1000 ease-in-out" key={currentItem.id}>
          <Image
            src={getBackdropUrl(currentItem.backdrop_path, 'w1280')}
            alt={title || 'Hero'}
            fill
            priority
            sizes="100vw"
            className="object-cover opacity-60 mix-blend-screen transition-transform duration-10000 ease-linear scale-100 group-hover:scale-105"
          />
          {/* Radial Mesh Gradients */}
          <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_top_right,var(--tw-gradient-stops))] from-accent-red/20 via-bg-primary/80 to-bg-primary" />
          <div className="absolute inset-0 z-0 bg-[radial-gradient(circle_at_bottom_left,var(--tw-gradient-stops))] from-bg-primary/40 via-bg-primary/95 to-bg-primary" />
          <div className="absolute inset-0 z-0 bg-linear-to-t from-bg-primary via-bg-primary/80 to-transparent opacity-90" />
        </div>
      )}

      {/* Content */}
      <div className="relative z-10 w-full max-w-[1400px] mx-auto px-6 md:px-12 mt-20" key={`content-${currentItem.id}`}>
        <div className="max-w-3xl animate-slide-up" style={{ animationFillMode: 'both' }}>
          
          {/* Eyebrow Tag */}
          <div className="flex items-center gap-3 mb-6 flex-wrap">
            <span className="px-3 py-1 bg-white/5 backdrop-blur-md rounded-full text-[10px] uppercase tracking-[0.2em] font-medium text-white/80 border border-white/10 shadow-[inset_0_1px_1px_rgba(255,255,255,0.1)]">
              Latest {currentItem.media_type === 'movie' ? 'Film' : 'Series'}
            </span>
            {currentItem.vote_average ? (
              <div className="scale-90 origin-left">
                <RatingBadge rating={currentItem.vote_average} showRing={true} size="sm" />
              </div>
            ) : null}
            <span className="text-xs font-mono text-white/50">{currentIndex + 1} / {items.length}</span>
          </div>

          {/* Title */}
          <h1 className="font-outfit text-5xl md:text-7xl lg:text-[5.5rem] tracking-[-0.03em] font-black text-white leading-[1.05] mb-8 drop-shadow-2xl">
            {title}
          </h1>

          {/* Overview */}
          <p className="text-zinc-400 text-base md:text-lg lg:text-xl mb-10 line-clamp-3 md:max-w-2xl leading-relaxed font-medium">
            {currentItem.overview}
          </p>

          {/* Island Buttons */}
          <div className="flex flex-wrap items-center gap-4">
            <Link 
              href={href}
              className="group/btn flex items-center gap-4 pl-6 pr-2 py-2 bg-white text-black rounded-full font-bold transition-all duration-500 ease-spring active:scale-[0.98] shadow-[0_0_30px_rgba(255,255,255,0.15)] hover:shadow-[0_0_50px_rgba(255,255,255,0.3)] hover:bg-zinc-100"
            >
              <span className="text-sm uppercase tracking-wide">Watch Now</span>
              <div className="w-10 h-10 rounded-full bg-black/5 flex items-center justify-center transition-all duration-500 ease-spring group-hover/btn:bg-accent-red group-hover/btn:text-white group-hover/btn:translate-x-1 group-hover/btn:scale-105 group-hover/btn:shadow-[0_0_20px_rgba(225,29,72,0.4)]">
                <Play fill="currentColor" size={18} className="ml-0.5" />
              </div>
            </Link>
            
            <Link 
              href={href}
              className="group/btn flex items-center gap-4 pl-6 pr-2 py-2 bg-white/5 backdrop-blur-xl text-white rounded-full font-bold transition-all duration-500 ease-spring border border-white/10 active:scale-[0.98] hover:bg-white/10 shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)]"
            >
              <span className="text-sm uppercase tracking-wide">Details</span>
              <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center transition-transform duration-500 ease-spring group-hover/btn:bg-white/20 group-hover/btn:translate-x-1 group-hover/btn:scale-105">
                <Info size={18} />
              </div>
            </Link>
          </div>

        </div>
      </div>

      {/* Navigation Arrows */}
      {items.length > 1 && (
        <>
          <button 
            onClick={prevSlide}
            className="absolute left-4 top-1/2 -translate-y-1/2 z-20 w-12 h-12 bg-black/20 backdrop-blur-md border border-white/10 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-white/10 hover:scale-110"
          >
            <ChevronLeft className="text-white" />
          </button>
          <button 
            onClick={nextSlide}
            className="absolute right-4 top-1/2 -translate-y-1/2 z-20 w-12 h-12 bg-black/20 backdrop-blur-md border border-white/10 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-white/10 hover:scale-110"
          >
            <ChevronRight className="text-white" />
          </button>
        </>
      )}

      {/* Slide Indicators */}
      {items.length > 1 && (
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex gap-2">
          {items.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentIndex(idx)}
              className={`h-1.5 rounded-full transition-all duration-500 ${idx === currentIndex ? 'w-8 bg-accent-red' : 'w-2 bg-white/30 hover:bg-white/50'}`}
            />
          ))}
        </div>
      )}
    </div>
  );
};
