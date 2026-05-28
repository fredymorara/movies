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
    <div className="max-w-7xl mx-auto px-6 md:px-12 py-8 md:py-16">
      <h2 className="text-2xl md:text-3xl font-outfit font-black text-white mb-8 pl-6 border-l-4 border-accent-red tracking-tight">
        Episodes
      </h2>
      
      <div className="flex flex-col gap-6">
        {episodes.map((episode) => {
          const isExpanded = expandedId === episode.id;
          const isActive = activeEpisode === episode.episode_number;
          
          return (
            <div 
              key={episode.id}
              className={`flex flex-col md:flex-row gap-5 p-2 md:p-3 rounded-[2rem] border transition-all duration-700 ease-[var(--ease-spring)]
                ${isActive 
                  ? 'bg-accent-red/5 border-accent-red/30 shadow-[0_0_40px_rgba(239,68,68,0.1)]' 
                  : 'bg-white/5 border-white/10 hover:border-white/20 hover:bg-white/10 hover:-translate-y-1 shadow-[0_4px_24px_rgba(0,0,0,0.2)] hover:shadow-[0_12px_40px_rgba(0,0,0,0.4)]'
                }`}
            >
              {/* Still Image */}
              <div 
                className="relative flex-shrink-0 w-full md:w-[260px] lg:w-[300px] aspect-video rounded-[calc(2rem-0.75rem)] overflow-hidden bg-[#0a0a0a] group cursor-pointer shadow-[inset_0_1px_1px_rgba(255,255,255,0.15)]"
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
                  <div className="absolute inset-0 flex items-center justify-center text-zinc-600 font-medium bg-[#050505]">
                    No Image
                  </div>
                )}
                
                {/* Play Overlay */}
                <div className={`absolute inset-0 flex items-center justify-center bg-black/40 transition-opacity duration-500 ease-[var(--ease-spring)]
                  ${isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}
                >
                  <div className={`w-14 h-14 rounded-full flex items-center justify-center pl-1 border transition-transform duration-500 ease-[var(--ease-spring)]
                    ${isActive ? 'border-accent-red/50 bg-accent-red text-white shadow-[0_0_30px_rgba(239,68,68,0.5)] scale-110' : 'border-white/30 bg-white/10 backdrop-blur-md text-white shadow-[0_0_30px_rgba(255,255,255,0.2)] group-hover:scale-110'}`}
                  >
                    <Play fill="currentColor" size={24} />
                  </div>
                </div>
              </div>

              {/* Info */}
              <div className="flex flex-col flex-1 min-w-0 py-2 pr-4">
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-2">
                  <div>
                    <h3 className={`text-lg md:text-xl font-bold flex items-center gap-3 tracking-tight
                      ${isActive ? 'text-accent-red drop-shadow-md' : 'text-white'}`}
                    >
                      <span className="text-zinc-500 font-medium bg-black/40 px-2 py-0.5 rounded-md text-sm">{episode.episode_number}</span>
                      {episode.name}
                    </h3>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-zinc-400 mt-2 font-medium">
                      <span>{episode.air_date}</span>
                      {episode.runtime && <span className="flex items-center gap-2"><span className="w-1 h-1 rounded-full bg-zinc-700" />{formatRuntime(episode.runtime)}</span>}
                    </div>
                  </div>
                  
                  {episode.vote_average > 0 && (
                    <div className="flex-shrink-0 md:mt-1">
                      <RatingBadge rating={episode.vote_average} size="sm" />
                    </div>
                  )}
                </div>

                <div 
                  className="mt-3 text-zinc-400 text-sm md:text-base cursor-pointer hover:text-white transition-colors flex flex-col items-start font-medium"
                  onClick={() => setExpandedId(isExpanded ? null : episode.id)}
                >
                  <p className={`leading-relaxed ${isExpanded ? '' : 'line-clamp-2 md:line-clamp-3'}`}>
                    {episode.overview || "No overview available."}
                  </p>
                  {episode.overview && episode.overview.length > 120 && (
                    <button className="flex items-center gap-1 text-accent-red text-xs font-bold uppercase tracking-wider mt-3 hover:text-white transition-colors">
                      {isExpanded ? (
                        <>Show less <ChevronUp size={14} /></>
                      ) : (
                        <>Read more <ChevronDown size={14} /></>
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
