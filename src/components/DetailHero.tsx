'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Play, Plus, Check } from 'lucide-react';
import { motion } from 'framer-motion';
import { getImageUrl, getBackdropUrl } from '@/lib/tmdb';
import { RatingBadge } from './RatingBadge';
import { useWatchlist } from '@/hooks/useWatchlist';
import { AuthModal } from './AuthModal';

interface DetailHeroProps {
  id: number;
  title: string;
  tagline?: string | null;
  backdropPath: string | null;
  posterPath: string | null;
  voteAverage: number;
  runtime?: number | null;
  releaseDate?: string;
  genres: { id: number; name: string }[];
  overview: string;
  mediaType: 'movie' | 'tv';
  onPlay?: () => void;
  playUrl?: string;
}

export const DetailHero: React.FC<DetailHeroProps> = ({
  id,
  title,
  tagline,
  backdropPath,
  posterPath,
  voteAverage,
  runtime,
  releaseDate,
  genres,
  overview,
  mediaType,
  onPlay,
  playUrl,
}) => {
  const [isAuthModalOpen, setIsAuthModalOpen] = React.useState(false);
  const year = releaseDate ? releaseDate.substring(0, 4) : '';
  const { isInWatchlist, toggleWatchlist } = useWatchlist();
  const isSaved = isInWatchlist(id, mediaType);

  const formatRuntime = (minutes: number) => {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
  };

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
    <div className="relative w-full min-h-[60vh] flex items-center pt-32 pb-16 overflow-hidden bg-bg-primary">
      {/* Background Image with Ethereal Mask */}
      {backdropPath && (
        <div className="absolute inset-0 z-0">
          <Image
            src={getBackdropUrl(backdropPath, 'w1280')}
            alt={title}
            fill
            priority
            sizes="100vw"
            className="object-cover object-top opacity-30 mix-blend-screen scale-105 group-hover:scale-110 transition-transform duration-1000 ease-spring"
          />
          {/* Radial Mesh Gradients */}
          <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_top_right,var(--tw-gradient-stops))] from-accent-red/10 via-bg-primary/80 to-bg-primary" />
          <div className="absolute inset-0 z-0 bg-[radial-gradient(circle_at_bottom_left,var(--tw-gradient-stops))] from-bg-primary/40 via-bg-primary/95 to-bg-primary" />
          <div className="absolute inset-0 z-0 bg-linear-to-t from-bg-primary via-bg-primary/50 to-transparent opacity-90" />
        </div>
      )}

      {/* Content Container */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-6 md:px-12">
        <div className="flex flex-col md:flex-row gap-10 lg:gap-16 items-center md:items-start animate-slide-up" style={{ animationDelay: '200ms', animationFillMode: 'both' }}>
          
          {/* Poster (Double-Bezel) */}
          <div className="shrink-0 w-[220px] md:w-[320px] relative outline-none perspective-1000">
            <div className="bg-white/5 p-2 rounded-4xl border border-white/10 shadow-[0_20px_40px_rgba(0,0,0,0.5),0_0_20px_rgba(255,255,255,0.05)] transform transition-transform duration-700 hover:rotate-y-6 hover:-translate-y-2 ease-spring">
              <div className="relative w-full aspect-2/3 rounded-3xl overflow-hidden bg-[#0a0a0a] shadow-[inset_0_1px_1px_rgba(255,255,255,0.15)]">
                {posterPath ? (
                  <Image
                    src={getImageUrl(posterPath, 'w500')}
                    alt={title}
                    fill
                    priority
                    className="object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-[#0a0a0a] flex items-center justify-center text-zinc-500 font-medium">
                    No Poster
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Details */}
          <div className="flex flex-col flex-1 max-w-3xl text-center md:text-left pt-6">
            <h1 className="font-outfit text-4xl md:text-6xl lg:text-[4rem] font-black text-white tracking-[-0.03em] leading-[1.05] mb-4 drop-shadow-2xl">
              {title} <span className="font-normal text-zinc-400 tracking-normal">({year})</span>
            </h1>
            
            {tagline && (
              <p className="text-zinc-400 text-xl font-medium italic mb-8">{tagline}</p>
            )}

            {/* Meta Row */}
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 mb-10">
              {voteAverage > 0 && (
                <div className="scale-90 origin-left">
                  <RatingBadge rating={voteAverage} showRing={true} size="md" />
                </div>
              )}
              
              <div className="flex flex-col md:flex-row gap-3 md:gap-5 text-sm font-medium">
                <div className="flex items-center justify-center gap-3 text-zinc-300">
                  <span className="px-2 py-0.5 bg-white/5 backdrop-blur-md rounded-full text-[10px] uppercase tracking-[0.2em] font-medium text-white/80 border border-white/10 shadow-[inset_0_1px_1px_rgba(255,255,255,0.1)]">
                    {mediaType}
                  </span>
                  {runtime && <span>• {formatRuntime(runtime)}</span>}
                </div>
                
                <div className="flex flex-wrap justify-center md:justify-start gap-3 items-center">
                  <span className="hidden md:inline text-zinc-600">•</span>
                  {genres.map((g) => (
                    <span key={g.id} className="text-zinc-300 hover:text-white transition-colors cursor-pointer tracking-wide">
                      {g.name}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Island Actions */}
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 mb-12">
              {playUrl ? (
                <Link href={playUrl} passHref legacyBehavior>
                  <motion.a 
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="group flex items-center gap-4 pl-6 pr-2 py-2 bg-white text-black rounded-full font-bold transition-shadow duration-300 shadow-[0_0_30px_rgba(255,255,255,0.15)] hover:shadow-[0_0_50px_rgba(255,255,255,0.3)] hover:bg-zinc-100"
                  >
                    <span className="text-sm uppercase tracking-wide group-hover:text-accent-red transition-colors duration-300">Play Now</span>
                    <div className="w-10 h-10 rounded-full bg-black/5 flex items-center justify-center transition-all duration-300 group-hover:bg-accent-red group-hover:text-white group-hover:translate-x-1 group-hover:shadow-[0_0_20px_rgba(225,29,72,0.4)]">
                      <Play fill="currentColor" size={18} className="ml-0.5" />
                    </div>
                  </motion.a>
                </Link>
              ) : (
                <motion.button 
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={onPlay}
                  className="group flex items-center gap-4 pl-6 pr-2 py-2 bg-white text-black rounded-full font-bold transition-shadow duration-300 shadow-[0_0_30px_rgba(255,255,255,0.15)] hover:shadow-[0_0_50px_rgba(255,255,255,0.3)] hover:bg-zinc-100"
                >
                  <span className="text-sm uppercase tracking-wide group-hover:text-accent-red transition-colors duration-300">Play Now</span>
                  <div className="w-10 h-10 rounded-full bg-black/5 flex items-center justify-center transition-all duration-300 group-hover:bg-accent-red group-hover:text-white group-hover:translate-x-1 group-hover:shadow-[0_0_20px_rgba(225,29,72,0.4)]">
                    <Play fill="currentColor" size={18} className="ml-0.5" />
                  </div>
                </motion.button>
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

            {/* Overview */}
            <div className="mb-4">
              <h3 className="text-lg font-bold text-white mb-3 tracking-wide">Overview</h3>
              <p className="text-zinc-400 leading-relaxed text-base font-medium max-w-3xl">
                {overview || "No overview available."}
              </p>
            </div>

          </div>
        </div>
      </div>
      
      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
    </div>
  );
};
