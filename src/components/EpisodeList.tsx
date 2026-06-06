'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { Play, ChevronDown, ChevronUp } from 'lucide-react';
import { getImageUrl } from '@/lib/tmdb';
import { RatingBadge } from './RatingBadge';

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
  tvId: number;
  seasonNumber: number;
  onPlayEpisode?: (episodeNumber: number) => void;
  activeEpisode?: number;
}

export const EpisodeList: React.FC<EpisodeListProps> = ({
  episodes,
  tvId,
  seasonNumber,
  onPlayEpisode,
  activeEpisode,
}) => {
  const [expandedId, setExpandedId] = useState<number | null>(null);

  if (!episodes || episodes.length === 0) {
    return <div className="p-8 text-center text-zinc-500">No episodes available.</div>;
  }

  const formatRuntime = (minutes: number) => {
    return minutes ? `${minutes}m` : '';
  };

  return (
    <div className="w-full">
      <div className="flex flex-col gap-4">
        {episodes.map((episode) => {
          const isExpanded = expandedId === episode.id;
          const isActive = activeEpisode === episode.episode_number;
          
          return (
            <div 
              key={episode.id}
              className={`flex flex-row gap-3 md:gap-4 p-2 rounded-xl md:rounded-2xl border transition-all duration-700 ease-[var(--ease-spring)]
                ${isActive 
                  ? 'bg-accent-red/5 border-accent-red/30 shadow-[0_0_20px_rgba(239,68,68,0.1)]' 
                  : 'bg-white/5 border-white/10 hover:border-white/20 hover:bg-white/10 hover:-translate-y-1'
                }`}
            >
              {/* Still Image */}
              <div 
                className="relative flex-shrink-0 w-[110px] sm:w-[130px] md:w-[160px] aspect-video rounded-lg md:rounded-xl overflow-hidden bg-[#0a0a0a] group cursor-pointer shadow-[inset_0_1px_1px_rgba(255,255,255,0.15)]"
                onClick={() => onPlayEpisode && onPlayEpisode(episode.episode_number)}
              >
                {episode.still_path ? (
                  <Image
                    src={getImageUrl(episode.still_path, 'w300')}
                    alt={episode.name}
                    fill
                    className={`object-cover transition-transform duration-700 ease-[var(--ease-spring)] group-hover:scale-105 ${isActive ? 'opacity-80' : ''}`}
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center text-zinc-600 text-xs font-medium bg-[#050505]">
                    No Image
                  </div>
                )}
                
                {/* Play Overlay */}
                <div className={`absolute inset-0 flex items-center justify-center bg-black/40 transition-opacity duration-500 ease-[var(--ease-spring)]
                  ${isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}
                >
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center pl-0.5 border transition-transform duration-500 ease-[var(--ease-spring)]
                    ${isActive ? 'border-accent-red/50 bg-accent-red text-white scale-110' : 'border-white/30 bg-white/10 backdrop-blur-md text-white group-hover:scale-110'}`}
                  >
                    <Play fill="currentColor" size={16} />
                  </div>
                </div>
              </div>

              {/* Info */}
              <div className="flex flex-col flex-1 min-w-0 py-0.5 md:py-1 pr-1 md:pr-2">
                <div className="flex flex-col mb-0.5 md:mb-1">
                  <h3 className={`text-sm md:text-base font-bold flex items-center gap-2 tracking-tight line-clamp-2 leading-tight md:leading-normal
                    ${isActive ? 'text-accent-red' : 'text-white'}`}
                  >
                    <span className="text-zinc-500 font-medium bg-black/40 px-1 md:px-1.5 py-0.5 rounded text-[10px] md:text-xs">{episode.episode_number}</span>
                    {episode.name}
                  </h3>
                  <div className="flex flex-wrap items-center gap-x-2 text-[10px] md:text-xs text-zinc-400 mt-1 font-medium">
                    <span>{episode.air_date}</span>
                    {episode.runtime && <span className="flex items-center gap-1"><span className="w-1 h-1 rounded-full bg-zinc-700" />{formatRuntime(episode.runtime)}</span>}
                  </div>
                </div>

                <div 
                  className="mt-0.5 md:mt-1 text-zinc-400 text-[10px] md:text-xs cursor-pointer hover:text-white transition-colors flex flex-col items-start font-medium"
                  onClick={() => setExpandedId(isExpanded ? null : episode.id)}
                >
                  <p className={`leading-relaxed ${isExpanded ? '' : 'line-clamp-1 md:line-clamp-2'}`}>
                    {episode.overview || "No overview available."}
                  </p>
                  {episode.overview && episode.overview.length > 80 && (
                    <button className="flex items-center gap-1 text-accent-red text-[10px] font-bold uppercase tracking-wider mt-1 hover:text-white transition-colors">
                      {isExpanded ? (
                        <>Less <ChevronUp size={12} /></>
                      ) : (
                        <>More <ChevronDown size={12} /></>
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
