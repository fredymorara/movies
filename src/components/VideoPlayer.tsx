"use client";

import React, { useState, useRef } from "react";
import { Play, Maximize } from "lucide-react";
import { availableAdapters } from "@/lib/player-adapters";
import { NextEpisodeNotice } from "@/components/NextEpisodeNotice";
import type { NextEpisode } from "@/lib/tmdb-types";

interface VideoPlayerProps {
  mediaType: "movie" | "tv";
  tmdbId: number;
  season?: number;
  episode?: number;
  title?: string;
  posterPath?: string | null;
  nextEpisode?: NextEpisode | null;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({
  mediaType,
  tmdbId,
  season,
  episode,
  title,
  nextEpisode,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedAdapter, setSelectedAdapter] = useState(() =>
    availableAdapters[0],
  );
  const containerRef = useRef<HTMLDivElement>(null);

  const embedUrl = React.useMemo(() => {
    return selectedAdapter.getEmbedUrl({
      mediaType,
      tmdbId,
      season,
      episode,
      autoPlay: true,
      autoSkip: true,
    });
  }, [selectedAdapter, mediaType, tmdbId, season, episode]);

  const isPlaceholder = !embedUrl || selectedAdapter.name === "placeholder";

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
                className="flex items-center gap-2 rounded-full border border-white/10 bg-[#111111] px-4 py-2 text-zinc-400 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-red"
                title="Fullscreen"
              >
                <Maximize size={14} />
                <span className="text-xs font-bold tracking-wider uppercase">Fullscreen</span>
              </button>
            )}
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          {availableAdapters.map((adapter, index) => {
            const isActive = selectedAdapter.name === adapter.name;
            const display = adapter.displayName || `Server ${index + 1}`;
            return (
              <button
                key={adapter.name}
                type="button"
                aria-pressed={isActive}
                onClick={() => setSelectedAdapter(adapter)}
                className={`group flex min-w-32 items-center justify-between rounded-full border px-5 py-3 transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-red ${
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
        <NextEpisodeNotice episode={nextEpisode} />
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
      <NextEpisodeNotice episode={nextEpisode} />
      {renderSourceSelector()}
    </div>
  );
};
