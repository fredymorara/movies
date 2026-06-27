'use client';

<<<<<<< Updated upstream
import React, { useState, useEffect, useRef } from 'react';
import { Play } from 'lucide-react';
import { availableAdapters, activeAdapter as defaultAdapter } from '@/lib/player-adapters';
import { useContinueWatching } from '@/contexts/ContinueWatchingContext';
=======
import React, { useState, useRef } from 'react';
import { Play, Server } from 'lucide-react';
import { availableAdapters, PlayerAdapter } from '@/lib/player-adapters';
>>>>>>> Stashed changes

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
<<<<<<< Updated upstream
  const [selectedAdapter, setSelectedAdapter] = useState(defaultAdapter);
  const { addToHistory, updateProgress, watchHistory } = useContinueWatching();
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Find if we have previous progress for this item
  const previousProgress = watchHistory.find(
    (i) => i.id === tmdbId && i.mediaType === mediaType
  );
  
  // Store the initial timestamp to prevent the embedUrl from changing during playback
  const [initialTimestamp, setInitialTimestamp] = useState<number | undefined>(previousProgress?.timestamp);
  const hasAddedRef = React.useRef(!!previousProgress);
  
  // Update the initial timestamp and hasAddedRef if watchHistory loads asynchronously, but ONLY if we haven't started playing
  useEffect(() => {
    if (!isPlaying) {
      if (previousProgress?.timestamp !== undefined) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setInitialTimestamp(previousProgress.timestamp);
      }
      hasAddedRef.current = !!previousProgress;
    }
  }, [previousProgress, isPlaying]);

  // Calculate the embed URL using the stable timestamp
  const embedUrl = React.useMemo(() => {
    return selectedAdapter.getEmbedUrl({ 
      mediaType, 
      tmdbId, 
      season, 
      episode,
      timestamp: initialTimestamp 
    });
  }, [mediaType, tmdbId, season, episode, selectedAdapter, initialTimestamp]);
  
  const isPlaceholder = !embedUrl || selectedAdapter.name === 'placeholder';

  useEffect(() => {
    if (!isPlaying || isPlaceholder) return;

    const handleVideasyMessage = (data: { progress?: number, timestamp?: number, duration?: number }) => {
      if (!data || typeof data.progress !== 'number') return;
      
      if (hasAddedRef.current) {
        updateProgress(tmdbId, mediaType, data.progress, data.timestamp, data.duration);
      } else {
        addToHistory({
          id: tmdbId,
          mediaType,
          title: title || 'Unknown Title',
          posterPath: posterPath,
          progress: data.progress,
          timestamp: data.timestamp,
          duration: data.duration,
          season: season,
          episode: episode,
          lastWatched: new Date().toISOString(),
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
        } as any);
        hasAddedRef.current = true;
      }
    };

    const handleVidnestMessage = (data: { type?: string, data?: { event?: string, currentTime?: number, duration?: number } }) => {
      if (data?.type !== 'PLAYER_EVENT' || !data.data) return;
      
      const { event: eventType, currentTime, duration } = data.data;
      const isProgressEvent = eventType === 'timeupdate' || eventType === 'seeked' || eventType === 'pause';
      
      if (isProgressEvent && currentTime && duration) {
        const progressPct = (currentTime / duration) * 100;
        
        if (hasAddedRef.current) {
          updateProgress(tmdbId, mediaType, progressPct, currentTime, duration);
        } else {
          addToHistory({
            id: tmdbId,
            mediaType,
            title: title || 'Unknown Title',
            posterPath: posterPath,
            progress: progressPct,
            timestamp: currentTime,
            duration: duration,
            season: season,
            episode: episode,
            lastWatched: new Date().toISOString(),
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
          } as any);
          hasAddedRef.current = true;
        }
      }
    };

    const handleMessage = (event: MessageEvent) => {
      try {
        const data = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
        
        // Fullscreen capture for videasy and vidnest
        if (
          data === 'fullscreen' || 
          data?.type === 'fullscreen' || 
          data?.event === 'fullscreen' || 
          data?.data?.event === 'fullscreen' ||
          data?.action === 'fullscreen' ||
          data?.name === 'fullscreen'
        ) {
          if (document.fullscreenElement) {
            document.exitFullscreen?.().catch(console.error);
          } else {
            containerRef.current?.requestFullscreen?.().catch(console.error);
          }
          return;
        }

        if (selectedAdapter.name === 'videasy' && event.origin === 'https://player.videasy.net') {
          handleVideasyMessage(data);
        } else if (selectedAdapter.name === 'vidnest' && event.origin === 'https://vidnest.fun') {
          handleVidnestMessage(data);
        }
      } catch (err) {
        console.error('Failed to parse player message:', err);
=======
  const [currentAdapter, setCurrentAdapter] = useState<PlayerAdapter>(availableAdapters[0]);
  const containerRef = useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== 'https://vidlink.pro') return;
      
      if (event.data?.type === 'MEDIA_DATA') {
        const mediaData = event.data.data;
        localStorage.setItem('vidLinkProgress', JSON.stringify(mediaData));
      }
      
      if (event.data?.type === 'PLAYER_EVENT') {
        const { event: eventType, currentTime, duration } = event.data.data;
        // Optional: Handle player events
        // console.log(`Player ${eventType} at ${currentTime}s of ${duration}s`);
>>>>>>> Stashed changes
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
<<<<<<< Updated upstream
  }, [isPlaying, isPlaceholder, addToHistory, updateProgress, tmdbId, mediaType, title, posterPath, season, episode, selectedAdapter]);

  const renderSourceSelector = () => (
    <div className="flex justify-end gap-2 mb-3">
      {availableAdapters.map((adapter) => (
        <button
          key={adapter.name}
          onClick={() => setSelectedAdapter(adapter)}
          className={`px-3 py-1.5 text-xs font-medium rounded-full transition-colors border ${
            selectedAdapter.name === adapter.name
              ? 'bg-accent-red text-white border-accent-red shadow-[0_0_15px_rgba(239,68,68,0.3)]'
              : 'bg-white/5 text-zinc-400 border-white/10 hover:bg-white/10 hover:text-white'
          }`}
        >
          {adapter.displayName || adapter.name}
        </button>
      ))}
    </div>
  );
=======
  }, []);
>>>>>>> Stashed changes

  const embedUrl = currentAdapter.getEmbedUrl({
    mediaType,
    tmdbId,
    season,
    episode,
  });

  // If we haven't clicked play yet
  if (!isPlaying) {
    return (
      <div className="w-full">
        {renderSourceSelector()}
        <div className="relative w-full bg-white/5 p-2 md:p-3 rounded-4xl border border-white/10 shadow-[0_20px_60px_rgba(0,0,0,0.6),0_0_20px_rgba(255,255,255,0.05)] transition-all duration-700 ease-spring group hover:-translate-y-2">
          <div className="relative w-full aspect-video rounded-3xl overflow-hidden bg-[#0a0a0a] shadow-[inset_0_1px_1px_rgba(255,255,255,0.15)] flex flex-col items-center justify-center">
            
            {/* Subtle background glow */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(239,68,68,0.1)_0%,#0a0a0a_70%)] opacity-50"></div>
            
            {/* Central Play Button Area */}
            <div className="relative z-10 flex flex-col items-center">
              <button 
                onClick={() => setIsPlaying(true)}
<<<<<<< Updated upstream
                className="w-20 h-20 md:w-24 md:h-24 rounded-full bg-accent-red/10 border border-accent-red/30 flex items-center justify-center mb-8 group-hover:scale-110 group-hover:bg-accent-red/20 group-hover:border-accent-red/50 transition-all duration-700 ease-spring relative"
              >
                <div className="absolute inset-0 rounded-full animate-pulse-glow bg-accent-red/20 blur-xl"></div>
                <div className="relative w-14 h-14 md:w-16 md:h-16 rounded-full bg-accent-red text-white flex items-center justify-center pl-1 shadow-[0_0_30px_rgba(239,68,68,0.6)]">
=======
                className="w-20 h-20 md:w-24 md:h-24 rounded-full bg-accent-red/10 border-accent-red/30 group-hover:scale-110 group-hover:bg-accent-red/20 group-hover:border-accent-red/50 flex items-center justify-center mb-8 transition-all duration-700 ease-spring relative"
              >
                <div className="absolute inset-0 rounded-full animate-pulse-glow bg-accent-red/20 blur-xl"></div>
                <div className="relative w-14 h-14 md:w-16 md:h-16 rounded-full bg-accent-red text-white shadow-[0_0_30px_rgba(239,68,68,0.6)] flex items-center justify-center pl-1">
>>>>>>> Stashed changes
                  <Play fill="currentColor" size={32} />
                </div>
              </button>
              
<<<<<<< Updated upstream
              {isPlaceholder ? (
                <div className="text-center px-4 animate-slide-up" style={{ animationDelay: '100ms' }}>
                  <h3 className="text-2xl md:text-3xl font-black text-white mb-3 tracking-tight">
                    Player Unavailable
                  </h3>
                  <p className="text-zinc-400 text-sm md:text-base max-w-md mx-auto font-medium">
                  Flic Movies is currently using a placeholder player adapter. Configure a video source in <code className="bg-white/10 px-2 py-1 rounded-md text-accent-red font-mono text-xs">src/lib/player-adapters.ts</code> to enable playback.
                </p>
                </div>
              ) : (
                <h3 className="text-2xl md:text-3xl font-black text-white opacity-0 group-hover:opacity-100 transition-opacity duration-700 transform translate-y-4 group-hover:translate-y-0 ease-spring">
                  Play {title || (mediaType === 'movie' ? 'Movie' : 'Episode')}
                </h3>
              )}
=======
              <h3 className="text-2xl md:text-3xl font-black text-white opacity-0 group-hover:opacity-100 transition-opacity duration-700 transform translate-y-4 group-hover:translate-y-0 ease-spring">
                Watch {mediaType === 'movie' ? 'Movie' : 'Episode'}
              </h3>
>>>>>>> Stashed changes
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Active Player Iframe
  return (
<<<<<<< Updated upstream
    <div className="w-full animate-fade-in">
      {renderSourceSelector()}
=======
    <div className="w-full animate-fade-in flex flex-col gap-4">
      {/* Server Selector */}
      <div className="flex flex-wrap items-center gap-2 px-2">
        <div className="flex items-center gap-2 text-zinc-400 mr-2">
          <Server size={16} />
          <span className="text-sm font-medium">Servers:</span>
        </div>
        {availableAdapters.map((adapter) => (
          <button
            key={adapter.name}
            onClick={() => setCurrentAdapter(adapter)}
            className={`px-4 py-1.5 text-sm font-medium rounded-full transition-all duration-300 ${
              currentAdapter.name === adapter.name 
                ? 'bg-accent-red text-white shadow-[0_0_15px_rgba(239,68,68,0.4)]' 
                : 'bg-white/5 text-zinc-400 hover:text-white hover:bg-white/10'
            }`}
          >
            {adapter.displayName || adapter.name}
          </button>
        ))}
      </div>

>>>>>>> Stashed changes
      <div className="relative w-full bg-white/5 p-2 md:p-3 rounded-4xl border border-white/10 shadow-[0_20px_60px_rgba(0,0,0,0.6),0_0_20px_rgba(255,255,255,0.05)] transition-all duration-700 ease-spring">
        <div ref={containerRef} className="relative w-full aspect-video rounded-3xl overflow-hidden bg-black shadow-[inset_0_1px_1px_rgba(255,255,255,0.15)]">
          <iframe
            src={embedUrl}
            title={title || "Video Player"}
            style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}
            frameBorder="0"
            allow="encrypted-media"
            allowFullScreen
          ></iframe>
        </div>
      </div>
    </div>
  );
};
