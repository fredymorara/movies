'use client';

import React, { useState, useEffect } from 'react';
import { Play } from 'lucide-react';
import { activeAdapter } from '@/lib/player-adapters';
import { useContinueWatching } from '@/contexts/ContinueWatchingContext';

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
  season,
  episode,
  title,
  posterPath = null,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const { addToHistory } = useContinueWatching();
  const embedUrl = activeAdapter.getEmbedUrl({ mediaType, tmdbId, season, episode });
  
  const isPlaceholder = !embedUrl || activeAdapter.name === 'placeholder';

  useEffect(() => {
    if (!isPlaying || isPlaceholder) return;

    const handleMessage = (event: MessageEvent) => {
      try {
        const data = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
        if (data && typeof data.progress === 'number') {
          addToHistory({
            id: tmdbId,
            mediaType,
            title: title || 'Unknown Title',
            posterPath: posterPath,
            progress: data.progress,
            season: season,
            episode: episode,
            lastWatched: new Date().toISOString(),
          } as any);
        }
      } catch (err) {
        // Ignore parsing errors for other messages
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [isPlaying, isPlaceholder, addToHistory, tmdbId, mediaType, title, posterPath, season, episode]);

  // If we haven't clicked play yet, or it's a placeholder
  if (!isPlaying || isPlaceholder) {
    return (
      <div className="w-full max-w-6xl mx-auto px-4 md:px-8 mb-12">
        <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-bg-secondary border border-border flex flex-col items-center justify-center group shadow-2xl">
          
          {/* Subtle background glow */}
          <div className="absolute inset-0 bg-gradient-to-br from-bg-tertiary to-bg-primary opacity-50"></div>
          
          {/* Central Play Button Area */}
          <div className="relative z-10 flex flex-col items-center">
            <button 
              onClick={() => setIsPlaying(true)}
              className="w-20 h-20 md:w-24 md:h-24 rounded-full bg-accent-red/10 border-2 border-accent-red/30 flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-accent-red/20 group-hover:border-accent-red/50 transition-all duration-300 animate-pulse-glow"
            >
              <div className="w-14 h-14 md:w-16 md:h-16 rounded-full bg-accent-red text-white flex items-center justify-center pl-1 shadow-[0_0_30px_rgba(239,68,68,0.6)]">
                <Play fill="currentColor" size={32} />
              </div>
            </button>
            
            {isPlaceholder ? (
              <div className="text-center px-4">
                <h3 className="text-xl md:text-2xl font-bold text-white mb-2">
                  Player Unavailable
                </h3>
                <p className="text-zinc-400 text-sm md:text-base max-w-md mx-auto">
                  StreamVault is currently using a placeholder player adapter. Configure a video source in <code className="bg-bg-tertiary px-1 py-0.5 rounded text-accent-red">src/lib/player-adapters.ts</code> to enable playback.
                </p>
              </div>
            ) : (
              <h3 className="text-xl md:text-2xl font-bold text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300 transform translate-y-4 group-hover:translate-y-0">
                Play {title || (mediaType === 'movie' ? 'Movie' : 'Episode')}
              </h3>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Active Player Iframe
  return (
    <div className="w-full max-w-6xl mx-auto px-4 md:px-8 mb-12 animate-fade-in">
      <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-black border border-zinc-800 shadow-2xl">
        <iframe
          src={embedUrl}
          title={title || "Video Player"}
          width="100%"
          height="100%"
          className="absolute inset-0 w-full h-full border-0"
          allowFullScreen
          allow="autoplay; fullscreen; encrypted-media"
        ></iframe>
      </div>
    </div>
  );
};
