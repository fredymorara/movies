'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Play, Info } from 'lucide-react';
import { getBackdropUrl } from '@/lib/tmdb';
import { RatingBadge } from './RatingBadge';

interface HeroSectionProps {
  id: number;
  title: string;
  overview: string;
  backdropPath: string | null;
  voteAverage: number;
  mediaType: 'movie' | 'tv';
  genreNames?: string[];
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  id,
  title,
  overview,
  backdropPath,
  voteAverage,
  mediaType,
  genreNames = [],
}) => {
  const href = `/${mediaType}/${id}`;

  return (
    <div className="relative w-full h-[85vh] min-h-[600px] max-h-[1000px] flex items-center animate-fade-in bg-[#050505] overflow-hidden">
      {/* Background Image with Ethereal Mask */}
      {backdropPath && (
        <div className="absolute inset-0 z-0">
          <Image
            src={getBackdropUrl(backdropPath, 'original')}
            alt={title}
            fill
            priority
            sizes="100vw"
            className="object-cover opacity-60 mix-blend-screen transition-transform duration-1000 ease-[var(--ease-spring)] group-hover:scale-105"
          />
          {/* Radial Mesh Gradients */}
          <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-accent-red/20 via-bg-primary/80 to-bg-primary" />
          <div className="absolute inset-0 z-0 bg-[radial-gradient(circle_at_bottom_left,_var(--tw-gradient-stops))] from-bg-primary/40 via-bg-primary/95 to-bg-primary" />
          <div className="absolute inset-0 z-0 bg-gradient-to-t from-bg-primary via-transparent to-transparent opacity-80" />
        </div>
      )}

      {/* Content */}
      <div className="relative z-10 w-full max-w-[1400px] mx-auto px-6 md:px-12 mt-20">
        <div className="max-w-3xl animate-slide-up" style={{ animationDelay: '200ms', animationFillMode: 'both' }}>
          
          {/* Eyebrow Tag */}
          <div className="flex items-center gap-3 mb-6 flex-wrap">
            <span className="px-3 py-1 bg-white/5 backdrop-blur-md rounded-full text-[10px] uppercase tracking-[0.2em] font-medium text-white/80 border border-white/10 shadow-[inset_0_1px_1px_rgba(255,255,255,0.1)]">
              Trending {mediaType === 'movie' ? 'Film' : 'Series'}
            </span>
            {voteAverage > 0 && (
              <div className="scale-90 origin-left">
                <RatingBadge rating={voteAverage} showRing={true} size="sm" />
              </div>
            )}
          </div>

          {/* Title */}
          <h1 className="font-outfit text-5xl md:text-7xl lg:text-[5.5rem] tracking-[-0.03em] font-black text-white leading-[1.05] mb-8 drop-shadow-2xl">
            {title}
          </h1>

          {/* Overview */}
          <p className="text-zinc-400 text-base md:text-lg lg:text-xl mb-10 line-clamp-3 md:max-w-2xl leading-relaxed font-medium">
            {overview}
          </p>

          {/* Island Buttons */}
          <div className="flex flex-wrap items-center gap-4">
            <Link 
              href={href}
              className="group flex items-center gap-4 pl-6 pr-2 py-2 bg-white text-black rounded-full font-bold transition-all duration-500 ease-[var(--ease-spring)] active:scale-[0.98] shadow-[0_0_30px_rgba(255,255,255,0.15)] hover:shadow-[0_0_50px_rgba(255,255,255,0.3)] hover:bg-zinc-100"
            >
              <span className="text-sm uppercase tracking-wide">Watch Now</span>
              <div className="w-10 h-10 rounded-full bg-black/5 flex items-center justify-center transition-all duration-500 ease-[var(--ease-spring)] group-hover:bg-accent-red group-hover:text-white group-hover:translate-x-1 group-hover:scale-105 group-hover:shadow-[0_0_20px_rgba(225,29,72,0.4)]">
                <Play fill="currentColor" size={18} className="ml-0.5" />
              </div>
            </Link>
            
            <Link 
              href={href}
              className="group flex items-center gap-4 pl-6 pr-2 py-2 bg-white/5 backdrop-blur-xl text-white rounded-full font-bold transition-all duration-500 ease-[var(--ease-spring)] border border-white/10 active:scale-[0.98] hover:bg-white/10 shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)]"
            >
              <span className="text-sm uppercase tracking-wide">Details</span>
              <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center transition-transform duration-500 ease-[var(--ease-spring)] group-hover:bg-white/20 group-hover:translate-x-1 group-hover:scale-105">
                <Info size={18} />
              </div>
            </Link>
          </div>

        </div>
      </div>
    </div>
  );
};
