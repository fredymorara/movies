"use client";
/* eslint-disable @next/next/no-img-element */

import React, { useEffect, useState } from "react";
import { AlertCircle, Play } from "lucide-react";
import { availableAdapters, type PlayerAdapter } from "@/lib/player-adapters";
import { getBackdropUrl } from "@/lib/tmdb";
import { NextEpisodeNotice } from "@/components/NextEpisodeNotice";
import { TitleLogo } from "@/components/TitleLogo";
import {
  QUALITY_OPTIONS,
  formatQualityLabel,
  type DeviceStreamProfile,
  type QualityPreference,
  type StreamQuality,
} from "@/lib/stream-optimizer";
import type { NextEpisode } from "@/lib/tmdb-types";

const CAP_REASON_LABELS: Record<DeviceStreamProfile["capReason"], string> = {
  "data-saver": "Data Saver",
  network: "network",
  device: "device",
  display: "screen",
  optimal: "optimal",
};

interface ServerSelectorProps {
  adapters?: PlayerAdapter[];
  selectedAdapter: PlayerAdapter;
  onSelectAdapter: (adapter: PlayerAdapter) => void;
  streamError?: string | null;
  isPlaying?: boolean;
  qualityPreference?: QualityPreference;
  onQualityPreferenceChange?: (pref: QualityPreference) => void;
  effectiveQuality?: StreamQuality;
  streamProfile?: DeviceStreamProfile | null;
}

export const ServerSelector: React.FC<ServerSelectorProps> = ({
  adapters = availableAdapters,
  selectedAdapter,
  onSelectAdapter,
  streamError,
  isPlaying,
  qualityPreference = "auto",
  onQualityPreferenceChange,
  effectiveQuality = "1080",
  streamProfile,
}) => {
  const showQualityControls =
    selectedAdapter.name === "cinesrc" && Boolean(onQualityPreferenceChange);
  const fallbackAdapter = adapters[1];
  const qualityStatus =
    qualityPreference === "auto"
      ? `Auto · ${formatQualityLabel(effectiveQuality)}${
          streamProfile && streamProfile.capReason !== "optimal"
            ? ` (${CAP_REASON_LABELS[streamProfile.capReason]})`
            : ""
        }`
      : `Manual · ${formatQualityLabel(effectiveQuality)}`;

  return (
    <section className="border-t border-white/8 pt-4 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-accent-red" aria-hidden="true" />
          <span className="text-[11px] font-bold uppercase tracking-widest text-zinc-400">
            Servers
          </span>
        </div>
        <span className="text-[11px] text-zinc-500">
          {isPlaying ? "Switch if stream fails" : `${adapters.length} sources`}
        </span>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {adapters.map((adapter, index) => {
          const isActive = selectedAdapter.name === adapter.name;
          const display = adapter.displayName || `Server ${index + 1}`;
          return (
            <button
              key={adapter.name}
              type="button"
              aria-pressed={isActive}
              onClick={() => onSelectAdapter(adapter)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold font-outfit transition-[transform,background-color,border-color,color] duration-150 active:scale-95 ${
                isActive
                  ? "bg-accent-red border-accent-red text-white shadow-[0_0_16px_rgba(225,29,72,0.28)]"
                  : "bg-white/[0.04] border-white/10 text-zinc-300 hover:bg-white/[0.09] hover:border-white/20 hover:text-white"
              }`}
            >
              {isActive && (
                <span className="w-1.5 h-1.5 rounded-full bg-white shrink-0" aria-hidden="true" />
              )}
              <span>{display}</span>
            </button>
          );
        })}
      </div>

      {showQualityControls && onQualityPreferenceChange && (
        <div className="border-t border-white/6 pt-3 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-widest text-zinc-400">
              Quality
            </span>
            <span className="text-[11px] text-zinc-500">{qualityStatus}</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {QUALITY_OPTIONS.map((option) => {
              const isSelected = qualityPreference === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => onQualityPreferenceChange(option.value)}
                  className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold font-outfit transition-[transform,background-color,border-color,color] duration-150 active:scale-95 ${
                    isSelected
                      ? "bg-white/14 border-white/30 text-white"
                      : "bg-white/[0.03] border-white/8 text-zinc-400 hover:bg-white/[0.08] hover:border-white/15 hover:text-zinc-200"
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {streamError && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-accent-red/30 bg-accent-red/10 px-3 py-2 text-xs text-zinc-200 animate-fade-in">
          <div className="flex items-center gap-2 min-w-0">
            <AlertCircle className="w-4 h-4 text-accent-red shrink-0" />
            <span>{streamError}</span>
          </div>
          {selectedAdapter.name === "cinesrc" && fallbackAdapter && (
            <button
              type="button"
              onClick={() => onSelectAdapter(fallbackAdapter)}
              className="shrink-0 rounded-full border border-accent-red/40 bg-accent-red/20 px-2.5 py-1 text-[11px] font-semibold text-white transition-[transform,background-color] duration-150 hover:bg-accent-red active:scale-95"
            >
              Try {fallbackAdapter.displayName}
            </button>
          )}
        </div>
      )}
    </section>
  );
};

interface VideoPlayerProps {
  mediaType: "movie" | "tv";
  tmdbId: number;
  season?: number;
  episode?: number;
  title?: string;
  posterPath?: string | null;
  backdropPath?: string | null;
  logoPath?: string | null;
  nextEpisode?: NextEpisode | null;
  selectedAdapter?: PlayerAdapter;
  onSelectAdapter?: (adapter: PlayerAdapter) => void;
  hideServerSelector?: boolean;
  onStreamError?: (message: string | null) => void;
  onPlayStateChange?: (isPlaying: boolean) => void;
  quality?: StreamQuality;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({
  mediaType,
  tmdbId,
  season,
  episode,
  title,
  posterPath,
  backdropPath,
  logoPath,
  nextEpisode,
  selectedAdapter,
  onSelectAdapter,
  hideServerSelector = false,
  onStreamError,
  onPlayStateChange,
  quality,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [internalAdapter, setInternalAdapter] = useState<PlayerAdapter>(
    () => availableAdapters[0],
  );
  const [streamErrorState, setStreamErrorState] = useState<{
    url: string;
    message: string;
  } | null>(null);

  const activeAdapter = selectedAdapter ?? internalAdapter;

  const embedUrl = React.useMemo(() => {
    return activeAdapter.getEmbedUrl({
      mediaType,
      tmdbId,
      season,
      episode,
      autoPlay: true,
      autoSkip: true,
      quality,
      prioritizeServer: true,
    });
  }, [activeAdapter, mediaType, tmdbId, season, episode, quality]);

  const streamError =
    streamErrorState?.url === embedUrl ? streamErrorState.message : null;
  const isPlaceholder = !embedUrl || activeAdapter.name === "placeholder";

  useEffect(() => {
    if (!isPlaying || activeAdapter.name !== "cinesrc") return;

    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== "https://cinesrc.st") return;
      const data = event.data as { type?: string; error?: string } | null;
      if (data?.type === "cinesrc:error") {
        const message =
          typeof data.error === "string" && data.error.trim()
            ? data.error
            : `${activeAdapter.displayName} could not load this stream. Try selecting another server.`;
        setStreamErrorState({ url: embedUrl, message });
        onStreamError?.(message);
      }
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [isPlaying, activeAdapter.name, activeAdapter.displayName, embedUrl, onStreamError]);

  const handleSelectAdapter = (adapter: PlayerAdapter) => {
    if (onSelectAdapter) {
      onSelectAdapter(adapter);
    } else {
      setInternalAdapter(adapter);
    }
    setStreamErrorState(null);
    onStreamError?.(null);
  };

  const prePlayBackdrop = backdropPath || posterPath || null;

  // If we haven't clicked play yet, or it's a placeholder
  if (!isPlaying || isPlaceholder) {
    return (
      <div className="w-full">
        <div
          className={`relative w-full aspect-video rounded-none sm:rounded-2xl overflow-hidden bg-bg-primary border-y sm:border border-white/10 shadow-[0_24px_64px_rgba(0,0,0,0.65)] transition-[border-color] duration-300 group hover:border-white/20 flex flex-col items-center justify-center ${
            hideServerSelector ? "" : "mb-6"
          }`}
        >
          {prePlayBackdrop && (
            <img
              src={getBackdropUrl(prePlayBackdrop, "w1280")}
              alt=""
              aria-hidden="true"
              decoding="async"
              className="absolute inset-0 w-full h-full object-cover object-center opacity-45 scale-105 transition-transform duration-700 ease-spring group-hover:scale-110 pointer-events-none"
            />
          )}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(3,3,5,0.35)_0%,rgba(3,3,5,0.88)_85%)] pointer-events-none" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(225,29,72,0.16)_0%,transparent_60%)] pointer-events-none" />

          {/* Central Play Button & Title Artwork */}
          <div className="relative z-10 flex flex-col items-center px-6 text-center max-w-xl">
            <button
              onClick={() => {
                setIsPlaying(true);
                onPlayStateChange?.(true);
              }}
              aria-label={`Play ${title || (mediaType === "movie" ? "Movie" : "Episode")}`}
              className="w-20 h-20 rounded-full flex items-center justify-center mb-5 group/btn relative focus:outline-none active:scale-95 transition-transform duration-200"
            >
              <div className="relative flex items-center justify-center w-16 h-16 rounded-full bg-bg-secondary/95 border border-white/20 text-white transition-[transform,background-color,border-color,color] duration-300 group-hover/btn:bg-accent-red group-hover/btn:border-accent-red group-hover/btn:scale-110 shadow-[0_8px_28px_rgba(225,29,72,0.35)]">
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
            ) : logoPath && title ? (
              <TitleLogo
                logoPath={logoPath}
                title={title}
                as="div"
                priority
                imgClassName="max-h-14 sm:max-h-20 md:max-h-24 w-auto max-w-[260px] sm:max-w-[340px] mx-auto object-contain object-center drop-shadow-[0_6px_24px_rgba(0,0,0,0.9)]"
                textClassName="text-lg md:text-2xl font-bold font-outfit text-white drop-shadow-lg"
              />
            ) : (
              <h3 className="text-lg md:text-xl font-bold font-outfit text-white drop-shadow-lg">
                Play {title || (mediaType === "movie" ? "Movie" : "Episode")}
              </h3>
            )}
          </div>
        </div>
        <NextEpisodeNotice episode={nextEpisode} />
        {!hideServerSelector && (
          <div className="mt-6">
            <ServerSelector
              selectedAdapter={activeAdapter}
              onSelectAdapter={handleSelectAdapter}
              streamError={streamError}
              isPlaying={isPlaying}
            />
          </div>
        )}
      </div>
    );
  }

  // Active Player Iframe
  return (
    <div className="w-full animate-fade-in">
      <div
        className={`relative w-full aspect-video rounded-none sm:rounded-2xl overflow-hidden bg-bg-primary border-y sm:border border-white/10 shadow-[0_24px_64px_rgba(0,0,0,0.65)] transition-[border-color] duration-300 hover:border-white/20 ${
          hideServerSelector ? "" : "mb-6"
        }`}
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
          allow="encrypted-media; autoplay *; fullscreen *; picture-in-picture"
          allowFullScreen
        ></iframe>
      </div>
      <NextEpisodeNotice episode={nextEpisode} />
      {!hideServerSelector && (
        <div className="mt-6">
          <ServerSelector
            selectedAdapter={activeAdapter}
            onSelectAdapter={handleSelectAdapter}
            streamError={streamError}
            isPlaying={isPlaying}
          />
        </div>
      )}
    </div>
  );
};
