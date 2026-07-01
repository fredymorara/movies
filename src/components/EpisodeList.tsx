'use client';

import React, { useState } from 'react';
import { Play, ChevronDown, ChevronUp } from 'lucide-react';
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
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const itemsPerPage = 100;
  const [currentPage, setCurrentPage] = useState(1);

  // Auto-switch to the page containing the active episode
  React.useEffect(() => {
    if (activeEpisode) {
      const activeIndex = episodes.findIndex(e => e.episode_number === activeEpisode);
      if (activeIndex !== -1) {
        const expectedPage = Math.floor(activeIndex / itemsPerPage) + 1;
        setCurrentPage(expectedPage);
      }
    }
  }, [activeEpisode, episodes]);

  if (!episodes || episodes.length === 0) {
    return <div className="p-8 text-center text-zinc-500">No episodes available.</div>;
  }

  const formatRuntime = (minutes: number) => {
    return minutes ? `${minutes}m` : '';
  };

  const totalPages = Math.ceil(episodes.length / itemsPerPage);
  const paginatedEpisodes = episodes.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  return (
    <div className="w-full">
      {totalPages > 1 && (
        <div className="flex overflow-x-auto gap-3 pb-4 mb-2 custom-scrollbar">
          {Array.from({ length: totalPages }).map((_, i) => {
            const start = i * itemsPerPage + 1;
            const end = Math.min((i + 1) * itemsPerPage, episodes.length);
            return (
              <button 
                key={i} 
                onClick={() => setCurrentPage(i + 1)} 
                className={`px-4 py-2 rounded-xl whitespace-nowrap text-sm font-bold transition-all border ${
                  currentPage === i + 1 
                    ? 'bg-accent-red/10 text-accent-red border-accent-red/30' 
                    : 'bg-transparent text-zinc-400 border-white/5 hover:bg-white/5 hover:text-white'
                }`}
              >
                {start}-{end}
              </button>
            );
          })}
        </div>
      )}

      {variant === 'grid' ? (
        <div className="flex flex-wrap gap-2 sm:gap-3">
          {paginatedEpisodes.map(ep => {
            const isActive = activeEpisode === ep.episode_number;
            return (
              <button 
                key={ep.id}
                onClick={() => onPlayEpisode?.(ep.episode_number)}
                className={`w-10 h-10 sm:w-11 sm:h-11 flex items-center justify-center rounded-full text-sm font-bold transition-all border ${
                  isActive 
                    ? 'bg-accent-red text-white border-accent-red shadow-[0_0_20px_rgba(239,68,68,0.4)]' 
                    : 'bg-transparent text-zinc-300 border-white/10 hover:bg-white/5 hover:text-white hover:border-white/20'
                }`}
              >
                {ep.episode_number}
              </button>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {paginatedEpisodes.map((episode) => {
            const isExpanded = expandedId === episode.id;
            const isActive = activeEpisode === episode.episode_number;
          
          return (
            <div 
              key={episode.id}
              className={`flex flex-row gap-3 md:gap-4 p-2 rounded-xl md:rounded-2xl border transition-all duration-700 ease-spring
              ${isActive 
                ? 'bg-accent-red/5 border-accent-red/30 shadow-[0_0_20px_rgba(239,68,68,0.1)]' 
                : 'bg-white/5 border-white/10 hover:border-white/20 hover:bg-white/10 hover:-translate-y-1'
              }`}
            >
              {/* Still Image */}
              <button 
                type="button"
                className="relative shrink-0 w-[110px] sm:w-[130px] md:w-[160px] aspect-video rounded-lg md:rounded-xl overflow-hidden bg-[#0a0a0a] group cursor-pointer shadow-[inset_0_1px_1px_rgba(255,255,255,0.15)] block p-0 border-0"
                onClick={() => onPlayEpisode?.(episode.episode_number)}
              >
                {episode.still_path ? (
                  <img
                    src={getImageUrl(episode.still_path, 'w300')}
                    alt={episode.name}
                    className={`absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-spring group-hover:scale-105 ${isActive ? 'opacity-80' : ''}`}
                    loading="lazy"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center text-zinc-600 text-xs font-medium bg-[#050505]">
                    No Image
                  </div>
                )}
                
                {/* Play Overlay */}
                <div className={`absolute inset-0 flex items-center justify-center bg-black/40 transition-opacity duration-500 ease-spring
                  ${isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}
                >
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center pl-0.5 border transition-transform duration-500 ease-spring
                    ${isActive ? 'border-accent-red/50 bg-accent-red text-white scale-110' : 'border-white/30 bg-white/10 backdrop-blur-md text-white group-hover:scale-110'}`}
                  >
                    <Play fill="currentColor" size={16} />
                  </div>
                </div>
              </button>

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

                <button 
                  type="button"
                  className="text-left mt-0.5 md:mt-1 text-zinc-400 text-[10px] md:text-xs cursor-pointer hover:text-white transition-colors flex flex-col items-start font-medium w-full bg-transparent border-0 p-0"
                  onClick={() => setExpandedId(isExpanded ? null : episode.id)}
                >
                  <p className={`leading-relaxed ${isExpanded ? '' : 'line-clamp-1 md:line-clamp-2'}`}>
                    {episode.overview || "No overview available."}
                  </p>
                  {episode.overview && episode.overview.length > 80 && (
                    <span className="flex items-center gap-1 text-accent-red text-[10px] font-bold uppercase tracking-wider mt-1 hover:text-white transition-colors">
                      {isExpanded ? (
                        <>Less <ChevronUp size={12} /></>
                      ) : (
                        <>More <ChevronDown size={12} /></>
                      )}
                    </span>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>
      )}
    </div>
  );
};
