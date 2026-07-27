"use client";

import React, { useState, useEffect, useRef } from "react";
import { Play, Maximize } from "lucide-react";
import {
  availableAdapters,
  activeAdapter as defaultAdapter,
} from "@/lib/player-adapters";
import { useContinueWatching } from "@/contexts/ContinueWatchingContext";

interface VideoPlayerProps {
  mediaType: "movie" | "tv";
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
  const filteredAdapters = availableAdapters;
  const [selectedAdapter, setSelectedAdapter] = useState(() =>
    filteredAdapters.length > 0 ? filteredAdapters[0] : defaultAdapter,
  );
  const { addToHistory, updateProgress, watchHistory } = useContinueWatching();
  const containerRef = useRef<HTMLDivElement>(null);

  const [autoPlay] = useState(true);
  const [autoSkip] = useState(true);

  // Find if we have previous progress for this item
  const previousProgress = watchHistory.find(
    (i) => i.id === tmdbId && i.mediaType === mediaType,
  );

  // Store the initial timestamp to prevent the embedUrl from changing during playback
  const [initialTimestamp, setInitialTimestamp] = useState<number | undefined>(
    previousProgress?.timestamp,
  );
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
      timestamp: initialTimestamp,
      autoPlay,
      autoSkip,
    });
  }, [
    selectedAdapter,
    mediaType,
    tmdbId,
    season,
    episode,
    initialTimestamp,
    autoPlay,
    autoSkip,
  ]);

  const isPlaceholder = !embedUrl || selectedAdapter.name === "placeholder";

  // Initialize history and track UI-level episode changes for all adapters (even those without events)
  useEffect(() => {
    if (!isPlaying || isPlaceholder) return;

    if (!hasAddedRef.current) {
      addToHistory({
        id: tmdbId,
        mediaType,
        title: title || "Unknown Title",
        posterPath: posterPath,
        progress: previousProgress?.progress || 0,
        timestamp: previousProgress?.timestamp,
        duration: previousProgress?.duration,
        season,
        episode,
        lastWatched: new Date().toISOString(),
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } as any);
      hasAddedRef.current = true;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    isPlaying,
    isPlaceholder,
    tmdbId,
    mediaType,
    season,
    episode,
    title,
    posterPath,
  ]);

  useEffect(() => {
    if (!isPlaying || isPlaceholder) return;

    const handleVideasyMessage = (data: {
      progress?: number;
      timestamp?: number;
      duration?: number;
      season?: number;
      episode?: number;
    }) => {
      if (!data || typeof data.progress !== "number") return;

      const currentSeason = data.season ?? season;
      const currentEpisode = data.episode ?? episode;

      updateProgress(
        tmdbId,
        mediaType,
        data.progress,
        data.timestamp,
        data.duration,
        currentSeason,
        currentEpisode,
      );
    };

    const handleVidlinkMessage = (data: {
      type?: string;
      data?: {
        event?: string;
        currentTime?: number;
        duration?: number;
        season?: number;
        episode?: number;
      };
    }) => {
      if (data?.type !== "PLAYER_EVENT" || !data.data) return;

      const {
        event: eventType,
        currentTime,
        duration,
        season: internalSeason,
        episode: internalEpisode,
      } = data.data;
      const isProgressEvent =
        eventType === "timeupdate" ||
        eventType === "seeked" ||
        eventType === "pause";

      if (isProgressEvent && currentTime && duration) {
        const progressPct = (currentTime / duration) * 100;
        const currentSeason = internalSeason ?? season;
        const currentEpisode = internalEpisode ?? episode;

        updateProgress(
          tmdbId,
          mediaType,
          progressPct,
          currentTime,
          duration,
          currentSeason,
          currentEpisode,
        );
      }
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const handleVidsrcMessage = (data: any) => {
      if (!data) return;
      const payload = data.data || data;
      const currentTime = payload.currentTime ?? payload.position ?? payload.time ?? payload.current_time;
      const duration = payload.duration ?? payload.length;
      
      if (typeof currentTime === "number" && typeof duration === "number" && duration > 0) {
        const progressPct = (currentTime / duration) * 100;
        updateProgress(
          tmdbId,
          mediaType,
          progressPct,
          currentTime,
          duration,
          season,
          episode,
        );
      }
    };

    const handlePeachifyMessage = (data: {
      type?: string;
      data?: {
        event?: string;
        currentTime?: number;
        duration?: number;
        season?: number;
        episode?: number;
      };
    }) => {
      if (data?.type !== "PLAYER_EVENT" || !data.data) return;

      const {
        event: eventType,
        currentTime,
        duration,
        season: internalSeason,
        episode: internalEpisode,
      } = data.data;
      
      const isProgressEvent =
        eventType === "timeupdate" ||
        eventType === "seeked" ||
        eventType === "pause" ||
        eventType === "ended";

      if (isProgressEvent && typeof currentTime === "number" && typeof duration === "number" && duration > 0) {
        const progressPct = (currentTime / duration) * 100;
        const currentSeason = internalSeason ?? season;
        const currentEpisode = internalEpisode ?? episode;

        updateProgress(
          tmdbId,
          mediaType,
          progressPct,
          currentTime,
          duration,
          currentSeason,
          currentEpisode,
        );
      }
    };

    const handleMessage = (event: MessageEvent) => {
      try {
        let data;
        if (typeof event.data === "string") {
          try {
            data = JSON.parse(event.data);
          } catch {
            data = event.data;
          }
        } else {
          data = event.data;
        }





        if (
          selectedAdapter.name === "videasy" &&
          event.origin.endsWith("videasy.net")
        ) {
          handleVideasyMessage(data);
        } else if (
          selectedAdapter.name === "vidlink" &&
          event.origin === "https://vidlink.pro"
        ) {
          handleVidlinkMessage(data);
        } else if (
          selectedAdapter.name === "peachify" &&
          event.origin === "https://peachify.top"
        ) {
          handlePeachifyMessage(data);
        } else if (
          selectedAdapter.name === "vidsrc" &&
          event.origin.includes("vidsrc")
        ) {
          handleVidsrcMessage(data);
        }
      } catch (err) {
        console.error("Failed to parse player message:", err);
      }
    };

    window.addEventListener("message", handleMessage);
    return () => {
      window.removeEventListener("message", handleMessage);
    };
  }, [
    isPlaying,
    isPlaceholder,
    addToHistory,
    updateProgress,
    tmdbId,
    mediaType,
    title,
    posterPath,
    season,
    episode,
    selectedAdapter,
  ]);

  const handleSettingToggle = (setter: () => void) => {
    // Before we trigger a re-render of the iframe by changing URL parameters,
    // we MUST capture the absolute latest progress so the new iframe resumes exactly where we left off.
    const currentProgress = watchHistory.find(
      (i) => i.id === tmdbId && i.mediaType === mediaType,
    )?.timestamp;
    if (currentProgress !== undefined) {
      setInitialTimestamp(currentProgress);
    }
    setter();
  };

  const renderSourceSelector = () => (
    <div className="relative z-50 w-full mt-6 animate-fade-in flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
      <div className="flex-1 w-full">
        <div className="flex flex-col gap-2 mb-4">
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-accent-red"></span>
              <span className="text-xs font-bold uppercase tracking-widest text-zinc-400">
                Available Servers
              </span>
            </div>
            {isPlaying && (
              <button
                onClick={() => {
                  const iframe = containerRef.current?.querySelector('iframe');
                  if (!document.fullscreenElement) {
                    iframe?.requestFullscreen?.().catch(console.error);
                  }
                }}
                className="flex items-center gap-2 px-3 py-1.5 bg-[#111111] hover:bg-white/10 border border-white/10 rounded-lg text-zinc-400 hover:text-white transition-colors"
                title="Fullscreen"
              >
                <Maximize size={14} />
                <span className="text-xs font-bold tracking-wider uppercase">Fullscreen</span>
              </button>
            )}
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          {filteredAdapters.map((adapter, index) => {
            const isActive = selectedAdapter.name === adapter.name;
            const display = adapter.displayName || `Server ${index + 1}`;
            return (
              <button
                key={adapter.name}
                onClick={() =>
                  handleSettingToggle(() => setSelectedAdapter(adapter))
                }
                className={`group min-w-35 flex items-center justify-between px-5 py-3.5 rounded-xl transition-all duration-300 border ${
                  isActive
                    ? "bg-accent-red/10 border-accent-red text-white shadow-[0_0_20px_rgba(239,68,68,0.2)]"
                    : "bg-white/5 border-white/10 text-zinc-400 hover:border-white/30 hover:text-white hover:bg-white/10"
                }`}
              >
                <span className="text-sm font-bold font-outfit truncate mr-2">
                  {display}
                </span>
                <div className="flex items-center gap-2 shrink-0">
                  {isActive && (
                    <span className="hidden sm:inline-block text-[10px] font-bold text-accent-red uppercase tracking-wider">
                      Active
                    </span>
                  )}
                  <div className={`relative flex items-center justify-center w-2 h-2 rounded-full ${isActive ? 'bg-accent-red shadow-[0_0_8px_rgba(239,68,68,0.8)]' : 'bg-zinc-600 group-hover:bg-zinc-400 transition-colors'}`}>
                    {isActive && <div className="absolute inset-0 bg-accent-red rounded-full animate-ping opacity-75"></div>}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
        {isPlaying && (
          <p className="mt-4 text-xs text-zinc-500 flex items-center gap-2 animate-fade-in">
            <span className="inline-block w-1 h-1 rounded-full bg-zinc-600"></span>
            Video not loading? Try selecting a different server.
          </p>
        )}
      </div>


    </div>
  );

  // If we haven't clicked play yet, or it's a placeholder
  if (!isPlaying || isPlaceholder) {
    return (
      <div className="w-full">
        <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-[#0a0a0a] border border-accent-red/20 shadow-[0_0_15px_rgba(239,68,68,0.1)] transition-all duration-700 ease-spring group hover:shadow-[0_0_25px_rgba(239,68,68,0.25)] hover:border-accent-red/50 flex flex-col items-center justify-center mb-8">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(239,68,68,0.15)_0%,#000000_70%)] opacity-50"></div>

            {/* Central Play Button Area */}
            <div className="relative z-10 flex flex-col items-center">
              <button
                onClick={() => setIsPlaying(true)}
                aria-label={`Play ${title || (mediaType === "movie" ? "Movie" : "Episode")}`}
                className="w-20 h-20 rounded-full flex items-center justify-center mb-6 group/btn relative focus:outline-none"
              >
                <div className="absolute inset-0 rounded-full animate-pulse-glow bg-accent-red/20 blur-xl transition-all duration-500 group-hover/btn:bg-accent-red/40 group-hover/btn:blur-2xl"></div>
                <div className="relative flex items-center justify-center w-16 h-16 rounded-full bg-white/5 backdrop-blur-md border border-white/20 text-white transition-all duration-500 group-hover/btn:bg-accent-red group-hover/btn:border-accent-red group-hover/btn:scale-110 shadow-lg">
                  <Play className="w-8 h-8 ml-1 fill-current" />
                </div>
              </button>

              {isPlaceholder ? (
                <div
                  className="text-center px-4 animate-slide-up"
                  style={{ animationDelay: "100ms" }}
                >
                  <h3 className="text-xl md:text-2xl font-bold font-outfit text-white mb-2 tracking-tight">
                    Player Unavailable
                  </h3>
                  <p className="text-zinc-400 text-sm max-w-md mx-auto">
                    Flic Movies is currently using a placeholder player adapter.
                    Configure a video source in{" "}
                    <code className="bg-zinc-900 px-1.5 py-0.5 rounded text-accent-red font-mono text-xs border border-white/10">
                      src/lib/player-adapters.ts
                    </code>{" "}
                    to enable playback.
                  </p>
                </div>
              ) : (
                <h3 className="text-lg md:text-xl font-bold font-outfit text-white">
                  Play {title || (mediaType === "movie" ? "Movie" : "Episode")}
                </h3>
              )}
            </div>
        </div>
        {renderSourceSelector()}
      </div>
    );
  }

  // Active Player Iframe
  return (
    <div className="w-full animate-fade-in">
      <div
        ref={containerRef}
        className="relative w-full aspect-video rounded-2xl overflow-hidden bg-[#0a0a0a] border border-accent-red/20 shadow-[0_0_15px_rgba(239,68,68,0.1)] transition-all duration-700 ease-spring hover:shadow-[0_0_25px_rgba(239,68,68,0.25)] hover:border-accent-red/50 mb-8"
      >
          <iframe
            src={embedUrl}
            title={title || "Video Player"}
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "100%",
              height: "100%",
            }}
            frameBorder="0"
            allow="encrypted-media"
            allowFullScreen
          ></iframe>


      </div>
      {renderSourceSelector()}
    </div>
  );
};
