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
  variant,
}) => {
  const [today] = React.useState(() => new Date().toISOString().slice(0, 10));
  const releasedEpisodes = episodes?.filter((episode) => {
    const airDate = episode.air_date;
    if (!airDate) return false;
    return airDate <= today;
  }) ?? [];

  if (releasedEpisodes.length === 0) {
    return <div className="p-8 text-center text-zinc-500">No episodes available.</div>;
  }

  return (
    <div className={`grid grid-cols-2 gap-2.5 ${variant === 'grid' ? 'sm:grid-cols-4' : 'sm:grid-cols-3'}`}>
      {releasedEpisodes.map((episode) => {
        const isActive = activeEpisode === episode.episode_number;

        return (
          <button
            key={episode.id}
            type="button"
            onClick={() => onPlayEpisode?.(episode.episode_number)}
            aria-label={`Play episode ${episode.episode_number}${episode.name ? `: ${episode.name}` : ''}`}
            className={`group relative aspect-video overflow-hidden rounded-lg border bg-bg-primary text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-red ${
              isActive
                ? 'border-accent-red shadow-[0_0_16px_rgba(225,29,72,0.25)]'
                : 'border-white/10 hover:border-accent-red/60'
            }`}
          >
            {episode.still_path ? (
              <img
                src={getImageUrl(episode.still_path, 'w300')}
                alt=""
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
};
