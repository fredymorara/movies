"use client";

import React, { useState, useEffect, useRef } from "react";
import { Play, Server } from "lucide-react";
import {
  availableAdapters,
  activeAdapter as defaultAdapter,
} from "@/lib/player-adapters";
import { useContinueWatching } from "@/contexts/ContinueWatchingContext";

interface VideoPlayerProps {
  mediaType: "movie" | "tv" | "anime";
  tmdbId: number;
  season?: number;
  episode?: number;
  title?: string;
  posterPath?: string | null;
  animeStatus?: string;
  latestSubEpisode?: number;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({
  mediaType,
  tmdbId,
  season,
  episode,
  title,
  posterPath = null,
  animeStatus,
  latestSubEpisode,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const filteredAdapters = availableAdapters.filter(
    (adapter) => mediaType !== "anime" || adapter.supportsAnime,
  );
  const [selectedAdapter, setSelectedAdapter] = useState(() =>
    filteredAdapters.length > 0 ? filteredAdapters[0] : defaultAdapter,
  );
  const { addToHistory, updateProgress, watchHistory } = useContinueWatching();
  const containerRef = useRef<HTMLDivElement>(null);

  const [audioPref, setAudioPref] = useState<"sub" | "dub">("sub");
  const [autoPlay, setAutoPlay] = useState(true);
  const [autoSkip, setAutoSkip] = useState(true);
  const [dubWarning, setDubWarning] = useState(false);

  // Prevent malicious iframe redirects (The Hijack Catcher)
  useEffect(() => {
    if (!isPlaying) return;
    
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      // If we are actively playing a video, we assume any unload event
      // is a malicious hijack attempt by the iframe, unless the user initiated it.
      e.preventDefault();
      e.returnValue = ''; // Required for Chrome
      return '';
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isPlaying]);

  // Predictive Dub Offset Logic
  useEffect(() => {
    if (
      mediaType === "anime" &&
      audioPref === "dub" &&
      animeStatus === "RELEASING" &&
      latestSubEpisode &&
      episode
    ) {
      // predictive offset: Dub is generally 2 episodes behind Sub
      const estimatedLatestDub = Math.max(1, latestSubEpisode - 2);
      if (episode > estimatedLatestDub) {
        // Defer the state updates to the next tick to avoid synchronous cascading renders
        setTimeout(() => {
          setAudioPref("sub");
          setDubWarning(true);
        }, 0);
        const timer = setTimeout(() => setDubWarning(false), 5000);
        return () => clearTimeout(timer);
      }
    }
  }, [audioPref, episode, mediaType, animeStatus, latestSubEpisode]);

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
      audioPref,
      autoPlay,
      autoSkip,
    });
  }, [
    mediaType,
    tmdbId,
    season,
    episode,
    selectedAdapter,
    initialTimestamp,
    audioPref,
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
    } else {
      updateProgress(
        tmdbId,
        mediaType,
        previousProgress?.progress || 0,
        previousProgress?.timestamp,
        previousProgress?.duration,
        season,
        episode,
      );
    }
  }, [
    isPlaying,
    isPlaceholder,
    tmdbId,
    mediaType,
    season,
    episode,
    title,
    posterPath,
    previousProgress,
    addToHistory,
    updateProgress,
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

    const handleVidnestMessage = (data: {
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

    const handleMessage = (event: MessageEvent) => {
      try {
        const data =
          typeof event.data === "string" ? JSON.parse(event.data) : event.data;

        // Fullscreen capture for videasy and vidnest
        if (
          data === "fullscreen" ||
          data?.type === "fullscreen" ||
          data?.event === "fullscreen" ||
          data?.data?.event === "fullscreen" ||
          data?.action === "fullscreen" ||
          data?.name === "fullscreen"
        ) {
          if (document.fullscreenElement) {
            document.exitFullscreen?.().catch(console.error);
          } else {
            containerRef.current?.requestFullscreen?.().catch(console.error);
          }
          return;
        }

        if (
          selectedAdapter.name === "videasy" &&
          event.origin.endsWith("videasy.net")
        ) {
          handleVideasyMessage(data);
        } else if (
          selectedAdapter.name === "vidnest" &&
          event.origin === "https://vidnest.fun"
        ) {
          handleVidnestMessage(data);
        } else if (
          selectedAdapter.name === "vidlink" &&
          event.origin === "https://vidlink.pro"
        ) {
          handleVidnestMessage(data);
        }
      } catch (err) {
        console.error("Failed to parse player message:", err);
      }
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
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
        <div className="flex items-center gap-2 text-zinc-400 px-2 mb-3">
          <Server size={14} className="text-zinc-500" />
          <span className="text-xs font-bold uppercase tracking-widest">
            Select Server
          </span>
        </div>
        <div className="flex flex-wrap gap-3">
          {filteredAdapters.map((adapter, index) => {
            const isActive = selectedAdapter.name === adapter.name;
            const display = `Server ${index + 1}`;
            return (
              <button
                key={adapter.name}
                onClick={() =>
                  handleSettingToggle(() => setSelectedAdapter(adapter))
                }
                className={`group min-w-[140px] flex items-center justify-between px-4 py-3 rounded-full transition-all duration-300 border ${
                  isActive
                    ? "bg-accent-red/10 border-accent-red text-white shadow-[0_0_15px_rgba(239,68,68,0.2)]"
                    : "bg-bg-tertiary border-white/5 text-zinc-400 hover:bg-bg-hover hover:border-white/10 hover:text-white"
                }`}
              >
                <span className="text-sm font-semibold truncate mr-2">
                  {display}
                </span>
                <div className="flex items-center gap-2 shrink-0">
                  {isActive && (
                    <span className="hidden sm:inline-block text-[10px] font-bold text-green-400 uppercase tracking-wider">
                      Online
                    </span>
                  )}
                  <div className="relative flex items-center justify-center w-2.5 h-2.5">
                    {isActive ? (
                      <>
                        <div className="absolute inset-0 bg-green-500 rounded-full animate-ping opacity-75"></div>
                        <div className="relative w-2 h-2 bg-green-500 rounded-full shadow-[0_0_8px_rgba(34,197,94,0.8)]"></div>
                      </>
                    ) : (
                      <div className="w-2 h-2 bg-zinc-500 rounded-full"></div>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {mediaType === "anime" && (
        <div className="flex flex-wrap items-center gap-2 p-2 bg-black/40 rounded-full border border-white/5 shrink-0 self-end">
          {/* Audio Toggle */}
          <div className="flex items-center bg-white/5 rounded-full p-1 border border-white/5">
            <button
              onClick={() => handleSettingToggle(() => setAudioPref("sub"))}
              className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest transition-all duration-300 ${audioPref === "sub" ? "bg-accent-red text-white shadow-lg" : "text-zinc-500 hover:text-white"}`}
            >
              Sub
            </button>
            <button
              onClick={() => handleSettingToggle(() => setAudioPref("dub"))}
              className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest transition-all duration-300 ${audioPref === "dub" ? "bg-accent-red text-white shadow-lg" : "text-zinc-500 hover:text-white"}`}
            >
              Dub
            </button>
          </div>

          <div className="flex flex-col gap-1 ml-2 mr-2">
            {/* Auto Skip */}
            <button
              onClick={() => handleSettingToggle(() => setAutoSkip((p) => !p))}
              className={`flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all duration-300 ${autoSkip ? "text-white" : "text-zinc-500 hover:text-zinc-300"}`}
            >
              <div
                className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${autoSkip ? "bg-accent-red shadow-[0_0_8px_rgba(239,68,68,0.8)]" : "bg-zinc-600"}`}
              />
              Auto Skip
            </button>

            {/* Auto Play */}
            <button
              onClick={() => handleSettingToggle(() => setAutoPlay((p) => !p))}
              className={`flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all duration-300 ${autoPlay ? "text-white" : "text-zinc-500 hover:text-zinc-300"}`}
            >
              <div
                className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${autoPlay ? "bg-accent-red shadow-[0_0_8px_rgba(239,68,68,0.8)]" : "bg-zinc-600"}`}
              />
              Auto Play
            </button>
          </div>
        </div>
      )}
    </div>
  );

  // If we haven't clicked play yet, or it's a placeholder
  if (!isPlaying || isPlaceholder) {
    return (
      <div className="w-full">
        <div className="relative w-full bg-white/5 p-2 md:p-3 rounded-4xl border border-white/10 shadow-[0_20px_60px_rgba(0,0,0,0.6),0_0_20px_rgba(255,255,255,0.05)] transition-all duration-700 ease-spring group hover:-translate-y-2">
          <div className="relative w-full aspect-video rounded-3xl overflow-hidden bg-[#0a0a0a] shadow-[inset_0_1px_1px_rgba(255,255,255,0.15)] flex flex-col items-center justify-center">
            {/* Subtle background glow */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(239,68,68,0.1)_0%,#0a0a0a_70%)] opacity-50"></div>

            {/* Dub Warning Overlay */}
            {dubWarning && (
              <div className="absolute top-4 right-4 z-50 animate-fade-in">
                <div className="bg-red-500/90 text-white px-4 py-2 rounded-lg shadow-lg backdrop-blur-sm text-sm font-bold border border-red-400/50 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-white animate-pulse"></span>
                  Dub not yet available. Playing Sub.
                </div>
              </div>
            )}

            {/* Central Play Button Area */}
            <div className="relative z-10 flex flex-col items-center">
              <button
                onClick={() => setIsPlaying(true)}
                aria-label={`Play ${title || (mediaType === "movie" ? "Movie" : "Episode")}`}
                className="w-20 h-20 md:w-24 md:h-24 rounded-full bg-accent-red/10 border border-accent-red/30 flex items-center justify-center mb-8 group-hover:scale-110 group-hover:bg-accent-red/20 group-hover:border-accent-red/50 transition-all duration-700 ease-spring relative"
              >
                <div className="absolute inset-0 rounded-full animate-pulse-glow bg-accent-red/20 blur-xl"></div>
                <div className="relative w-14 h-14 md:w-16 md:h-16 rounded-full bg-accent-red text-white flex items-center justify-center pl-1 shadow-[0_0_30px_rgba(239,68,68,0.6)]">
                  <Play fill="currentColor" size={32} />
                </div>
              </button>

              {isPlaceholder ? (
                <div
                  className="text-center px-4 animate-slide-up"
                  style={{ animationDelay: "100ms" }}
                >
                  <h3 className="text-2xl md:text-3xl font-black text-white mb-3 tracking-tight">
                    Player Unavailable
                  </h3>
                  <p className="text-zinc-400 text-sm md:text-base max-w-md mx-auto font-medium">
                    Flic Movies is currently using a placeholder player adapter.
                    Configure a video source in{" "}
                    <code className="bg-white/10 px-2 py-1 rounded-md text-accent-red font-mono text-xs">
                      src/lib/player-adapters.ts
                    </code>{" "}
                    to enable playback.
                  </p>
                </div>
              ) : (
                <h3 className="text-2xl md:text-3xl font-black text-white">
                  Play {title || (mediaType === "movie" ? "Movie" : "Episode")}
                </h3>
              )}
            </div>
          </div>
        </div>
        {renderSourceSelector()}
      </div>
    );
  }

  // Active Player Iframe
  return (
    <div className="w-full animate-fade-in">
      <div className="relative w-full bg-white/5 p-2 md:p-3 rounded-4xl border border-white/10 shadow-[0_20px_60px_rgba(0,0,0,0.6),0_0_20px_rgba(255,255,255,0.05)] transition-all duration-700 ease-spring">
        <div
          ref={containerRef}
          className="relative w-full aspect-video rounded-3xl overflow-hidden bg-black shadow-[inset_0_1px_1px_rgba(255,255,255,0.15)]"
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
            scrolling="no"
            allow="encrypted-media"
            loading="lazy"
            allowFullScreen
          ></iframe>

          {/* Dub Warning Overlay */}
          {dubWarning && (
            <div className="absolute top-4 right-4 z-50 animate-fade-in pointer-events-none">
              <div className="bg-red-500/90 text-white px-4 py-2 rounded-lg shadow-lg backdrop-blur-sm text-sm font-bold border border-red-400/50 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-white animate-pulse"></span>
                Dub not yet available. Playing Sub.
              </div>
            </div>
          )}
        </div>
      </div>
      {renderSourceSelector()}
    </div>
  );
};
