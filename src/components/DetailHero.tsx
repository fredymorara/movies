'use client';

import React from 'react';
import Image from 'next/image';
import { Play, Plus, Check } from 'lucide-react';
import { getImageUrl, getBackdropUrl } from '@/lib/tmdb';
import { RatingBadge } from './RatingBadge';
import { useContinueWatching } from '@/contexts/ContinueWatchingContext';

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
}) => {
  const year = releaseDate ? releaseDate.substring(0, 4) : '';
  const { isInHistory, addToHistory, removeFromHistory } = useContinueWatching();
  const isSaved = isInHistory(id, mediaType);

  const formatRuntime = (minutes: number) => {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
  };

  const handleListToggle = () => {
    if (isSaved) {
      removeFromHistory(id, mediaType);
    } else {
      addToHistory({
        id,
        mediaType,
        title,
        posterPath,
        backdropPath,
        progress: 0,
        lastWatched: new Date().toISOString(),
      });
    }
  };

  return (
    <div className="relative w-full min-h-[60vh] flex items-center pt-24 pb-12">
      {/* Background */}
      {backdropPath && (
        <div className="absolute inset-0 z-0">
          <Image
            src={getBackdropUrl(backdropPath, 'original')}
            alt={title}
            fill
            priority
            className="object-cover object-center"
          />
        </div>
      )}
      
      {/* Gradients */}
      <div className="absolute inset-0 z-0 bg-bg-primary/80 backdrop-blur-sm" />
      <div className="absolute inset-0 z-0 bg-gradient-to-t from-bg-primary via-bg-primary/90 to-transparent" />

      {/* Content Container */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 md:px-8">
        <div className="flex flex-col md:flex-row gap-8 items-center md:items-start animate-fade-in">
          
          {/* Poster */}
          <div className="flex-shrink-0 w-[200px] md:w-[300px] aspect-[2/3] relative rounded-xl overflow-hidden shadow-2xl border border-border">
            {posterPath ? (
              <Image
                src={getImageUrl(posterPath, 'w500')}
                alt={title}
                fill
                priority
                className="object-cover"
              />
            ) : (
              <div className="w-full h-full bg-bg-tertiary flex items-center justify-center text-zinc-500">
                No Poster
              </div>
            )}
          </div>

          {/* Details */}
          <div className="flex flex-col flex-1 max-w-3xl text-center md:text-left pt-4">
            <h1 className="font-outfit text-3xl md:text-5xl font-extrabold text-white mb-2">
              {title} <span className="font-normal text-zinc-400">({year})</span>
            </h1>
            
            {tagline && (
              <p className="text-zinc-400 italic text-lg mb-6">{tagline}</p>
            )}

            {/* Meta Row */}
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 mb-8">
              {voteAverage > 0 && (
                <RatingBadge rating={voteAverage} showRing={true} size="md" />
              )}
              
              <div className="flex flex-col md:flex-row gap-2 md:gap-4 text-sm font-medium">
                <div className="flex items-center gap-2 text-zinc-300">
                  <span className="capitalize px-1.5 py-0.5 bg-bg-tertiary border border-border rounded text-xs text-white">
                    {mediaType}
                  </span>
                  {runtime && <span>• {formatRuntime(runtime)}</span>}
                </div>
                
                <div className="flex flex-wrap justify-center md:justify-start gap-2">
                  {genres.map((g) => (
                    <span key={g.id} className="text-zinc-300 hover:text-white transition-colors cursor-pointer">
                      {g.name}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-center md:justify-start gap-4 mb-8">
              <button 
                onClick={onPlay}
                className="flex items-center gap-2 px-8 py-4 bg-accent-red hover:bg-accent-red-dark text-white rounded font-bold transition-all glow-red hover:scale-105"
              >
                <Play fill="currentColor" size={20} />
                <span>Play Now</span>
              </button>
              
              <button 
                onClick={handleListToggle}
                className={`flex items-center gap-2 p-4 rounded-full transition-all border
                  ${isSaved 
                    ? 'bg-accent-green/20 border-accent-green/50 text-accent-green hover:bg-accent-green/30' 
                    : 'bg-bg-tertiary border-border text-white hover:bg-bg-hover hover:border-zinc-500'
                  }`}
                title={isSaved ? "Remove from List" : "Add to List"}
              >
                {isSaved ? <Check size={20} /> : <Plus size={20} />}
              </button>
            </div>

            {/* Overview */}
            <div className="mb-4">
              <h3 className="text-xl font-bold text-white mb-2">Overview</h3>
              <p className="text-zinc-300 leading-relaxed text-sm md:text-base">
                {overview || "No overview available."}
              </p>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};
