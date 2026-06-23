'use client';

import React, { useState, useRef } from 'react';
import { Play } from 'lucide-react';
import { useMovieDetails, useTVDetails } from '@/hooks/useTMDB';

interface VideoPlayerProps {
  mediaType: 'movie' | 'tv';
  tmdbId: number;
  season?: number;
  episode?: number;
  title?: string;
  posterPath?: string | null;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({
  mediaType,
  tmdbId,
  title,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const movieQuery = useMovieDetails(mediaType === 'movie' ? tmdbId : 0);
  const tvQuery = useTVDetails(mediaType === 'tv' ? tmdbId : 0);

  const videos = mediaType === 'movie' ? movieQuery.data?.videos?.results : tvQuery.data?.videos?.results;
  const trailerKey = videos?.find(v => v.type === 'Trailer' && v.site === 'YouTube')?.key || videos?.find(v => v.site === 'YouTube')?.key;
  
  const isPlaceholder = !trailerKey;
  const embedUrl = trailerKey ? `https://www.youtube.com/embed/${trailerKey}?autoplay=1&rel=0` : '';

  // If we haven't clicked play yet, or it's a placeholder
  if (!isPlaying || isPlaceholder) {
    return (
      <div className="w-full">
        <div className="relative w-full bg-white/5 p-2 md:p-3 rounded-4xl border border-white/10 shadow-[0_20px_60px_rgba(0,0,0,0.6),0_0_20px_rgba(255,255,255,0.05)] transition-all duration-700 ease-spring group hover:-translate-y-2">
          <div className="relative w-full aspect-video rounded-3xl overflow-hidden bg-[#0a0a0a] shadow-[inset_0_1px_1px_rgba(255,255,255,0.15)] flex flex-col items-center justify-center">
            
            {/* Subtle background glow */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(239,68,68,0.1)_0%,#0a0a0a_70%)] opacity-50"></div>
            
            {/* Central Play Button Area */}
            <div className="relative z-10 flex flex-col items-center">
              <button 
                onClick={() => {
                  if (!isPlaceholder) setIsPlaying(true);
                }}
                disabled={isPlaceholder}
                className={`w-20 h-20 md:w-24 md:h-24 rounded-full ${isPlaceholder ? 'bg-zinc-800/50 border-zinc-700/30' : 'bg-accent-red/10 border-accent-red/30 group-hover:scale-110 group-hover:bg-accent-red/20 group-hover:border-accent-red/50'} flex items-center justify-center mb-8 transition-all duration-700 ease-spring relative`}
              >
                {!isPlaceholder && <div className="absolute inset-0 rounded-full animate-pulse-glow bg-accent-red/20 blur-xl"></div>}
                <div className={`relative w-14 h-14 md:w-16 md:h-16 rounded-full ${isPlaceholder ? 'bg-zinc-700 text-zinc-500' : 'bg-accent-red text-white shadow-[0_0_30px_rgba(239,68,68,0.6)]'} flex items-center justify-center pl-1`}>
                  <Play fill="currentColor" size={32} />
                </div>
              </button>
              
              {isPlaceholder ? (
                <div className="text-center px-4 animate-slide-up" style={{ animationDelay: '100ms' }}>
                  <h3 className="text-2xl md:text-3xl font-black text-white mb-3 tracking-tight">
                    Trailer Unavailable
                  </h3>
                  <p className="text-zinc-400 text-sm md:text-base max-w-md mx-auto font-medium">
                    No YouTube trailer was found for this {mediaType}.
                  </p>
                </div>
              ) : (
                <h3 className="text-2xl md:text-3xl font-black text-white opacity-0 group-hover:opacity-100 transition-opacity duration-700 transform translate-y-4 group-hover:translate-y-0 ease-spring">
                  Watch Trailer
                </h3>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Active Player Iframe
  return (
    <div className="w-full animate-fade-in">
      <div className="relative w-full bg-white/5 p-2 md:p-3 rounded-4xl border border-white/10 shadow-[0_20px_60px_rgba(0,0,0,0.6),0_0_20px_rgba(255,255,255,0.05)] transition-all duration-700 ease-spring">
        <div ref={containerRef} className="relative w-full aspect-video rounded-3xl overflow-hidden bg-black shadow-[inset_0_1px_1px_rgba(255,255,255,0.15)]">
          <iframe
            src={embedUrl}
            title={title || "YouTube Trailer"}
            style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          ></iframe>
        </div>
      </div>
    </div>
  );
};
