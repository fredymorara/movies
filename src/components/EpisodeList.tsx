/* eslint-disable @next/next/no-img-element */
'use client';

import React from 'react';
import { Play } from 'lucide-react';
import { getImageUrl } from '@/lib/tmdb';

interface EpisodeListProps {
  episodes: {
    id: number;
    name: string;
    overview: string;
    episode_number: number;
    still_path: string | null;
    air_date: string | null;
    runtime: number | null;
    vote_average: number;
  }[];

  onPlayEpisode?: (episodeNumber: number) => void;
  activeEpisode?: number;
  variant?: 'list' | 'grid';
}

export const EpisodeList: React.FC<EpisodeListProps> = ({
  episodes,
  onPlayEpisode,
  activeEpisode,
  variant = 'list',
}) => {
  const [today] = React.useState(() => new Date().toISOString().slice(0, 10));
  const releasedEpisodes = episodes?.filter((episode) => {
    const airDate = episode.air_date;
    if (!airDate) return false;
    return airDate <= today;
  }) ?? [];

  if (releasedEpisodes.length === 0) {
    return <div className="p-8 text-center text-sm text-zinc-500">No episodes available.</div>;
  }

  if (variant === 'grid') {
    return (
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {releasedEpisodes.map((episode) => {
          const isActive = activeEpisode === episode.episode_number;

          return (
            <button
              key={episode.id}
              type="button"
              aria-current={isActive ? 'true' : undefined}
              onClick={() => onPlayEpisode?.(episode.episode_number)}
              aria-label={`Play episode ${episode.episode_number}${episode.name ? `: ${episode.name}` : ''}`}
              className={`group relative aspect-video overflow-hidden rounded-lg border bg-bg-primary text-left transition-all active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-red ${
                isActive
                  ? 'border-accent-red shadow-[0_0_16px_rgba(225,29,72,0.25)]'
                  : 'border-white/10 hover:border-accent-red/60'
              }`}
            >
              {episode.still_path ? (
                <img
                  src={getImageUrl(episode.still_path, 'w300')}
                  alt=""
                  decoding="async"
                  className={`absolute inset-0 h-full w-full object-cover transition-opacity ${
                    isActive ? 'opacity-100' : 'opacity-75 group-hover:opacity-100'
                  }`}
                  loading="lazy"
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center bg-bg-secondary text-xs font-medium text-zinc-400">
                  No image
                </div>
              )}
              <div className="absolute inset-0 bg-linear-to-t from-black/85 via-black/10 to-transparent" />
              <span className={`absolute bottom-2 left-2 text-sm font-bold ${isActive ? 'text-accent-red' : 'text-white'}`}>
                E{episode.episode_number}
              </span>
              <span className={`absolute inset-0 flex items-center justify-center transition-opacity ${
                isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
              }`}>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent-red text-white shadow-lg">
                  <Play size={14} fill="currentColor" />
                </span>
              </span>
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {releasedEpisodes.map((episode) => {
        const isActive = activeEpisode === episode.episode_number;
        const formattedRuntime = episode.runtime ? `${episode.runtime}m` : null;

        return (
          <button
            key={episode.id}
            type="button"
            aria-current={isActive ? 'true' : undefined}
            onClick={() => onPlayEpisode?.(episode.episode_number)}
            aria-label={`Play episode ${episode.episode_number}${episode.name ? `: ${episode.name}` : ''}`}
            className={`group [contain:layout_style] flex w-full items-center gap-3 rounded-xl border p-2 text-left transition-[background-color,border-color,transform] duration-150 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-red ${
              isActive
                ? 'border-accent-red/60 bg-accent-red/12 shadow-[0_0_20px_rgba(225,29,72,0.16)]'
                : 'border-white/8 bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.06]'
            }`}
          >
            <div className="relative w-28 sm:w-32 shrink-0 aspect-video overflow-hidden rounded-lg bg-bg-tertiary border border-white/10">
              {episode.still_path ? (
                <img
                  src={getImageUrl(episode.still_path, 'w300')}
                  alt=""
                  decoding="async"
                  className={`h-full w-full object-cover transition-transform duration-200 ${
                    isActive ? 'scale-105 opacity-100' : 'opacity-80 group-hover:scale-105 group-hover:opacity-100'
                  }`}
                  loading="lazy"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-bg-secondary text-[11px] font-medium text-zinc-500">
                  E{episode.episode_number}
                </div>
              )}
              <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/15 to-transparent" />
              <span
                className={`absolute bottom-1.5 left-1.5 rounded px-1.5 py-0.5 text-[10px] font-bold tracking-wide ${
                  isActive
                    ? 'bg-accent-red text-white'
                    : 'bg-black/75 text-zinc-200'
                }`}
              >
                E{episode.episode_number}
              </span>
              <span
                className={`absolute inset-0 flex items-center justify-center transition-opacity ${
                  isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                }`}
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-accent-red/95 text-white shadow-lg">
                  <Play size={12} fill="currentColor" className="ml-0.5" />
                </span>
              </span>
            </div>

            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <p
                  className={`truncate text-sm font-semibold leading-snug ${
                    isActive ? 'text-white' : 'text-zinc-100 group-hover:text-white'
                  }`}
                >
                  {episode.name || `Episode ${episode.episode_number}`}
                </p>
                {isActive ? (
                  <span className="shrink-0 rounded-full border border-accent-red/40 bg-accent-red/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-accent-red-light">
                    Playing
                  </span>
                ) : (
                  formattedRuntime && (
                    <span className="shrink-0 text-[11px] font-medium text-zinc-500">
                      {formattedRuntime}
                    </span>
                  )
                )}
              </div>

              {episode.overview ? (
                <p className="line-clamp-1 text-xs text-zinc-400">
                  {episode.overview}
                </p>
              ) : (
                formattedRuntime &&
                isActive && (
                  <p className="text-[11px] text-zinc-400">{formattedRuntime}</p>
                )
              )}
            </div>
          </button>
        );
      })}
    </div>
  );
};
