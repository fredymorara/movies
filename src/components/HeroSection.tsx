'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Play, Info, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { getBackdropUrl } from '@/lib/tmdb';
import { RatingBadge } from './RatingBadge';
import { MediaItem } from '@/lib/tmdb-types';

interface HeroSectionProps {
  items: MediaItem[];
}

export const HeroSection: React.FC<HeroSectionProps> = ({ items }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    if (!items || items.length <= 1 || isHovered) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % items.length);
    }, 7000); // Auto-rotate every 7 seconds
    return () => clearInterval(interval);
  }, [items, isHovered]);

  if (!items || items.length === 0) return null;

  const currentItem = items[currentIndex];
  const title = currentItem.media_type === 'movie' ? currentItem.title : currentItem.name;
  const href = `/${currentItem.media_type}/${currentItem.id}`;

  const nextSlide = () => setCurrentIndex((prev) => (prev + 1) % items.length);
  const prevSlide = () => setCurrentIndex((prev) => (prev - 1 + items.length) % items.length);

  const swipeConfidenceThreshold = 10000;
  const swipePower = (offset: number, velocity: number) => {
    return Math.abs(offset) * velocity;
  };

  return (
    <div 
      className="relative w-full min-h-dvh flex flex-col justify-end pb-16 md:pb-24 pt-32 bg-[#050505] overflow-hidden group"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      
      {/* Draggable Area */}
      <motion.div
        className="absolute inset-0 z-10 cursor-grab active:cursor-grabbing"
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.2}
        onDragEnd={(e, { offset, velocity }) => {
          const swipe = swipePower(offset.x, velocity.x);
          if (swipe < -swipeConfidenceThreshold) {
            nextSlide();
          } else if (swipe > swipeConfidenceThreshold) {
            prevSlide();
          }
        }}
      />

      {/* Subtle Arrows (Hover Only) */}
      <div className="absolute inset-y-0 left-4 z-30 flex items-center pointer-events-none">
        <button 
          onClick={(e) => { e.stopPropagation(); prevSlide(); }}
          aria-label="Previous Slide"
          className="pointer-events-auto w-16 h-16 rounded-full flex items-center justify-center text-white opacity-0 group-hover:opacity-50 hover:opacity-100! transition-opacity duration-500 ease-spring"
        >
          <ChevronLeft size={48} strokeWidth={1} />
        </button>
      </div>
      <div className="absolute inset-y-0 right-4 z-30 flex items-center pointer-events-none">
        <button 
          onClick={(e) => { e.stopPropagation(); nextSlide(); }}
          aria-label="Next Slide"
          className="pointer-events-auto w-16 h-16 rounded-full flex items-center justify-center text-white opacity-0 group-hover:opacity-50 hover:opacity-100! transition-opacity duration-500 ease-spring"
        >
          <ChevronRight size={48} strokeWidth={1} />
        </button>
      </div>
      {/* Dynamic Ambient Bloom */}
      {currentItem.backdrop_path && (
        <div className="absolute inset-0 z-0 overflow-hidden" key={`bloom-${currentItem.id}`}>
          <img
            src={getBackdropUrl(currentItem.backdrop_path, 'w1280')}
            alt=""
            className="absolute inset-0 w-full h-full object-cover scale-[1.2] blur-[80px] opacity-40 mix-blend-screen saturate-[2] transition-opacity duration-1000 ease-in-out"
          />
        </div>
      )}
      {/* Background Image with Ethereal Mask */}
      <AnimatePresence mode="popLayout">
        {currentItem.backdrop_path && (
          <motion.div 
            key={currentItem.id}
            initial={{ opacity: 0, scale: 1.05 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1, ease: [0.32, 0.72, 0, 1] }}
            className="absolute inset-0 z-0 pointer-events-none"
          >
            <img
              src={getBackdropUrl(currentItem.backdrop_path, 'w1280')}
              alt={title || 'Hero'}
              className="absolute inset-0 w-full h-full object-cover opacity-60 mix-blend-screen transition-transform duration-10000 ease-linear group-hover:scale-105"
              draggable={false}
            />
            {/* Radial Mesh Gradients */}
            <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_top_right,var(--tw-gradient-stops))] from-accent-red/20 via-bg-primary/80 to-bg-primary opacity-60" />
            
            {/* Heavy Readability Fade (Fade to Black) */}
            <div className="absolute inset-0 z-0 bg-linear-to-t from-[#050505] via-[#050505]/60 to-transparent opacity-100" />
            <div className="absolute bottom-0 w-full h-2/3 bg-linear-to-t from-[#050505] via-[#050505]/80 to-transparent z-0" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Content */}
      <AnimatePresence mode="popLayout">
        <motion.div 
          key={`content-${currentItem.id}`}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.8, ease: [0.32, 0.72, 0, 1] }}
          className="relative z-20 w-full max-w-[1400px] mx-auto px-6 md:px-12 pointer-events-none"
        >
          <div className="max-w-3xl pointer-events-auto">
          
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
        </motion.div>
      </AnimatePresence>

      {/* Slide Indicators (Progressive Slider Pattern) */}
      {items.length > 1 && (
        <div className="absolute bottom-8 right-6 md:right-12 z-20 flex gap-2 items-center pointer-events-auto">
          {items.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentIndex(idx)}
              aria-label={`Go to slide ${idx + 1}`}
              className={`h-1.5 rounded-full transition-all duration-700 ease-spring ${
                idx === currentIndex 
                  ? 'w-10 bg-white shadow-[0_0_10px_rgba(255,255,255,0.8)]' 
                  : 'w-2 bg-white/20 hover:bg-white/50'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
};
