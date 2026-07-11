/* eslint-disable @next/next/no-img-element */
'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Play, ChevronLeft, ChevronRight } from 'lucide-react';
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
      className="relative w-full h-[90vh] lg:h-[85vh] min-h-[550px] flex flex-col justify-center md:justify-end pb-8 md:pb-24 pt-24 md:pt-32 bg-bg-primary overflow-hidden group"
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

      {/* Arrows have been moved to the bottom right with indicators */}
      {/* Dynamic Ambient Bloom (Hidden on Mobile for Performance) */}
      {currentItem.backdrop_path && (
        <div className="hidden md:block absolute inset-0 z-0 overflow-hidden" key={`bloom-${currentItem.id}`}>
          <img
            src={getBackdropUrl(currentItem.backdrop_path, 'w1280')}
            alt=""
            className="absolute inset-0 w-full h-full object-cover scale-[1.2] blur-[80px] opacity-40 mix-blend-screen saturate-[2] transition-opacity duration-1000 ease-in-out will-change-transform will-change-opacity"
          />
        </div>
      )}
      {/* Background Image with Ethereal Mask */}
      <AnimatePresence mode="popLayout">
        {currentItem.backdrop_path && (
          <motion.div 
            key={currentItem.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="absolute inset-0 z-0 pointer-events-none will-change-opacity"
          >
            <img
              src={getBackdropUrl(currentItem.backdrop_path, 'w1280')}
              alt={title || 'Hero'}
              className="absolute inset-0 w-full h-full object-cover opacity-60 mix-blend-normal md:mix-blend-screen md:transition-transform md:duration-10000 md:ease-linear md:group-hover:scale-105"
              draggable={false}
            />
            {/* Radial Mesh Gradients */}
            <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_top_right,var(--tw-gradient-stops))] from-accent-red/20 via-bg-primary/80 to-bg-primary opacity-60" />
            
            {/* Heavy Readability Fade (Fade to Black) */}
            <div className="absolute inset-0 z-0 bg-linear-to-t from-bg-primary via-bg-primary/60 to-transparent opacity-100" />
            <div className="absolute bottom-0 w-full h-2/3 bg-linear-to-t from-bg-primary via-bg-primary/80 to-transparent z-0" />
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
          <h1 className="font-outfit text-4xl md:text-6xl lg:text-7xl tracking-[-0.02em] font-black text-white leading-[1.1] mb-6 drop-shadow-2xl">
            {title}
          </h1>

          {/* Overview */}
          <p className="text-zinc-300 text-sm md:text-base lg:text-lg mb-8 line-clamp-2 md:line-clamp-3 md:max-w-2xl leading-relaxed font-medium">
            {currentItem.overview}
          </p>

          {/* Island Buttons */}
          <div className="flex flex-wrap items-center gap-4">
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
        </motion.div>
      </AnimatePresence>

      {/* Navigation Controls (Grouped Bottom Right) */}
      {items.length > 1 && (
        <div className="absolute bottom-6 md:bottom-10 right-6 md:right-12 z-30 flex gap-6 md:gap-8 items-center pointer-events-auto">
          {/* Slide Indicators */}
          <div className="flex gap-2 items-center">
            {items.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentIndex(idx)}
                aria-label={`Go to slide ${idx + 1}`}
                className={`h-1.5 rounded-full transition-all duration-700 ease-spring ${
                  idx === currentIndex 
                    ? 'w-12 bg-accent-red shadow-[0_0_15px_rgba(239,68,68,0.8)]' 
                    : 'w-2 bg-white/20 hover:bg-white/50 hover:w-4'
                }`}
              />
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
