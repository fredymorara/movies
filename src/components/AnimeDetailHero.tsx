/* eslint-disable @next/next/no-img-element */
'use client';

import React from 'react';
import Link from 'next/link';
import { Play, Plus, Check } from 'lucide-react';
import { motion } from 'framer-motion';
import { getImageUrl, getBackdropUrl } from '@/lib/tmdb';
import { RatingBadge } from './RatingBadge';
import { useWatchlist } from '@/hooks/useWatchlist';
import { AuthModal } from './AuthModal';

interface AnimeDetailHeroProps {
  id: number;
  title: string;
  tagline?: string | null;
  backdropPath: string | null;
  posterPath: string | null;
  voteAverage: number;
  releaseDate?: string;
  genres: { id: number; name: string }[];
  overview: string;
  mediaType: 'anime';
  playUrl?: string;
}

export const AnimeDetailHero: React.FC<AnimeDetailHeroProps> = ({
  id,
  title,
  tagline,
  backdropPath,
  posterPath,
  voteAverage,
  releaseDate,
  genres,
  overview,
  mediaType,
  playUrl,
}) => {
  const [isAuthModalOpen, setIsAuthModalOpen] = React.useState(false);
  const year = releaseDate ? releaseDate.substring(0, 4) : '';
  const { isInWatchlist, toggleWatchlist } = useWatchlist();
  const isSaved = isInWatchlist(id, mediaType);

  const handleListToggle = async () => {
    const res = await toggleWatchlist({
      tmdbId: id,
      mediaType,
      title,
      posterPath,
    });
    if (res?.error === 'unauthorized') {
      setIsAuthModalOpen(true);
    }
  };

  return (
    <div className="w-full bg-bg-primary pb-16">
      {/* Ultra-wide Banner Header */}
      <div className="relative w-full h-[35vh] md:h-[45vh] max-h-[500px]">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-bg-primary/80 z-10" />
          {backdropPath ? (
            <img
              src={getBackdropUrl(backdropPath, 'w1280')}
              alt={title}
              className="w-full h-full object-cover object-center"
            />
          ) : (
            <div className="w-full h-full bg-[#0a0a0e]" />
          )}
          
          {/* Banner Overlays */}
          <div className="absolute bottom-0 left-0 right-0 h-[600px] bg-linear-to-t from-bg-primary via-bg-primary/60 to-transparent z-10" />
          <div className="absolute top-0 left-0 right-0 h-40 bg-linear-to-b from-bg-primary to-transparent z-10" />
        </div>
        
        {/* Subtle Emerald Tint */}
        <div className="absolute inset-0 bg-accent-red/5 mix-blend-color" />
      </div>

      {/* Content Wrapper */}
      <div className="relative z-10 max-w-[1400px] mx-auto px-6 md:px-12 -mt-32 md:-mt-48">
        <div className="flex flex-col md:flex-row gap-8 lg:gap-12 animate-slide-up" style={{ animationDelay: '100ms', animationFillMode: 'both' }}>
          
          {/* Overlapping Poster */}
          <div className="shrink-0 w-[180px] md:w-[260px] mx-auto md:mx-0">
            <div className="bg-white/5 p-2 rounded-2xl border border-white/10 shadow-[0_20px_40px_rgba(0,0,0,0.6),0_0_20px_rgba(16,185,129,0.1)]">
              <div className="relative w-full aspect-2/3 rounded-xl overflow-hidden bg-[#0a0a0a] shadow-[inset_0_1px_1px_rgba(255,255,255,0.15)]">
                {posterPath ? (
                  <img
                    src={getImageUrl(posterPath, 'w500')}
                    alt={title}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-zinc-500 font-medium">
                    No Poster
                  </div>
                )}
              </div>
            </div>
            
          </div>

          {/* Text Content */}
          <div className="flex flex-col flex-1 text-center md:text-left pt-2 md:pt-32">
            <h1 className="font-outfit text-4xl md:text-5xl lg:text-[4.5rem] font-black text-white tracking-tight leading-tight mb-3 drop-shadow-lg">
              {title}
            </h1>
            
            {tagline && (
              <p className="text-accent-red text-xl font-bold tracking-wide uppercase mb-6">{tagline}</p>
            )}

            {/* Anime Meta Grid */}
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 mb-8">
              {voteAverage > 0 && (
                <div className="bg-white/10 backdrop-blur-md px-3 py-1.5 rounded-lg border border-white/5 flex items-center gap-2">
                  <span className="text-zinc-400 text-xs font-bold uppercase tracking-wider">Score</span>
                  <RatingBadge rating={voteAverage} showRing={false} size="sm" />
                </div>
              )}
              
              {year && (
                <div className="bg-white/10 backdrop-blur-md px-4 py-2 rounded-lg border border-white/5">
                  <span className="text-white font-bold">{year}</span>
                </div>
              )}
              
              <div className="bg-white/10 backdrop-blur-md px-4 py-2 rounded-lg border border-white/5">
                <span className="text-white font-bold uppercase tracking-widest">{mediaType}</span>
              </div>
              
              {genres.length > 0 && (
                <div className="flex flex-wrap gap-2 ml-0 md:ml-4">
                  {genres.map((g) => (
                    <span key={g.id} className="px-3 py-1.5 bg-accent-red/10 text-accent-red rounded border border-accent-red/20 text-xs font-bold tracking-wider">
                      {g.name.toUpperCase()}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Island Actions */}
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 mb-12">
              {playUrl && (
                <Link href={playUrl} passHref legacyBehavior>
                  <motion.a 
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="group flex items-center gap-4 pl-6 pr-2 py-2 bg-white text-black rounded-full font-bold transition-shadow duration-300 shadow-[0_0_30px_rgba(255,255,255,0.15)] hover:shadow-[0_0_50px_rgba(255,255,255,0.3)] hover:bg-zinc-100"
                  >
                    <span className="text-sm uppercase tracking-wide group-hover:text-accent-red transition-colors duration-300">Play</span>
                    <div className="w-10 h-10 rounded-full bg-black/5 flex items-center justify-center transition-all duration-300 group-hover:bg-accent-red group-hover:text-white group-hover:translate-x-1 group-hover:shadow-[0_0_20px_rgba(16,185,129,0.4)]">
                      <Play fill="currentColor" size={18} className="ml-0.5" />
                    </div>
                  </motion.a>
                </Link>
              )}
              
              <motion.button 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleListToggle}
                className={`group flex items-center gap-4 pl-6 pr-2 py-2 rounded-full font-bold transition-all duration-300 border
                  ${isSaved 
                    ? 'bg-accent-green/10 border-accent-green/30 text-accent-green hover:bg-accent-green/20 hover:border-accent-green/50' 
                    : 'glass-panel text-white hover:bg-white/10 hover:border-white/20'
                  }`}
                title={isSaved ? "Remove from List" : "Add to List"}
              >
                <span className="text-sm uppercase tracking-wide group-hover:text-white transition-colors duration-300">{isSaved ? 'Saved' : 'My List'}</span>
                <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-transform duration-300
                  ${isSaved ? 'bg-accent-green/20 group-hover:bg-accent-green/40' : 'bg-white/5 group-hover:bg-white/20'}`}>
                  {isSaved ? <Check size={18} /> : <Plus size={18} />}
                </div>
              </motion.button>
            </div>

          </div>
        </div>

        {/* Synopsis (Moved to span full width below poster and text content) */}
        <div className="mt-12 md:mt-16 animate-slide-up" style={{ animationDelay: '200ms', animationFillMode: 'both' }}>
          <div className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-2xl p-6 md:p-8 shadow-xl w-full">
            <h3 className="text-sm font-bold text-accent-red mb-4 tracking-[0.2em] uppercase">Synopsis</h3>
            <p className="text-zinc-300 leading-relaxed text-base md:text-lg">
              {overview || "No overview available."}
            </p>
          </div>
        </div>
      </div>
      
      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
    </div>
  );
};
