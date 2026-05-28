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
    <div className="relative w-full h-[70vh] min-h-[500px] max-h-[800px] flex items-center animate-fade-in bg-bg-primary">
      {/* Background Image */}
      {backdropPath && (
        <div className="absolute inset-0 z-0">
          <Image
            src={getBackdropUrl(backdropPath, 'original')}
            alt={title}
            fill
            priority
            className="object-cover object-top"
          />
        </div>
      )}

      {/* Gradients */}
      <div className="absolute inset-0 z-0 bg-gradient-to-t from-bg-primary via-bg-primary/50 to-transparent" />
      <div className="absolute inset-0 z-0 bg-gradient-to-r from-bg-primary via-bg-primary/80 to-transparent" />

      {/* Content */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 md:px-8 mt-16 md:mt-24">
        <div className="max-w-2xl animate-slide-up">
          {/* Badges Row */}
          <div className="flex items-center gap-3 mb-4 flex-wrap">
            {voteAverage > 0 && (
              <RatingBadge rating={voteAverage} showRing={true} size="sm" />
            )}
            <span className="capitalize px-2 py-1 bg-white/10 backdrop-blur-md rounded text-xs font-bold text-white tracking-wider border border-white/20">
              {mediaType}
            </span>
            {genreNames.slice(0, 3).map((genre) => (
              <span key={genre} className="px-2 py-1 bg-accent-red/10 text-accent-red rounded text-xs font-medium border border-accent-red/30">
                {genre}
              </span>
            ))}
          </div>

          {/* Title */}
          <h1 className="font-outfit text-4xl md:text-6xl lg:text-7xl font-extrabold text-white leading-tight mb-4 drop-shadow-lg">
            {title}
          </h1>

          {/* Overview */}
          <p className="text-zinc-300 text-sm md:text-base lg:text-lg mb-8 line-clamp-3 drop-shadow-md md:max-w-xl leading-relaxed">
            {overview}
          </p>

          {/* Buttons */}
          <div className="flex items-center gap-4">
            <Link 
              href={href}
              className="flex items-center justify-center gap-2 px-6 py-3 bg-accent-red hover:bg-accent-red-dark text-white rounded font-bold transition-all glow-red hover:scale-105"
            >
              <Play fill="currentColor" size={20} />
              <span>Watch Now</span>
            </Link>
            
            <Link 
              href={href}
              className="flex items-center justify-center gap-2 px-6 py-3 bg-white/10 hover:bg-white/20 backdrop-blur-md text-white rounded font-bold transition-all border border-white/20 hover:border-white border-solid"
            >
              <Info size={20} />
              <span>More Info</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
