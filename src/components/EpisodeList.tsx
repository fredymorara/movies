/* eslint-disable @next/next/no-img-element */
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
        setTimeout(() => setCurrentPage(expectedPage), 0);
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
        <div className="flex flex-col gap-2 p-2">
          {paginatedEpisodes.map((episode) => {
            const isExpanded = expandedId === episode.id;
            const isActive = activeEpisode === episode.episode_number;
          
          return (
            <div 
              key={episode.id}
              className={`flex flex-col gap-0 rounded-xl transition-all duration-300 ease-spring group/item
              ${isActive 
                ? 'bg-accent-red/10 border border-accent-red/30 shadow-[0_0_20px_rgba(239,68,68,0.1)]' 
                : 'bg-transparent border border-transparent hover:bg-white/5 hover:border-white/5'
              }`}
            >
              <div className="flex flex-row gap-4 p-3">
                {/* Still Image */}
                <button 
                  type="button"
                  className="relative shrink-0 w-[120px] sm:w-[140px] md:w-[160px] aspect-video rounded-lg overflow-hidden bg-[#0a0a0a] group/img cursor-pointer shadow-md block p-0 border-0"
                  onClick={() => onPlayEpisode?.(episode.episode_number)}
                >
                  {episode.still_path ? (
                    <img
                      src={getImageUrl(episode.still_path, 'w300')}
                      alt={episode.name}
                      className={`absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-spring group-hover/img:scale-105 ${isActive ? 'opacity-90' : 'opacity-80 group-hover/img:opacity-100'}`}
                      loading="lazy"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center text-zinc-600 text-xs font-medium bg-bg-secondary">
                      No Image
                    </div>
                  )}
                  
                  {/* Runtime Badge (Inside Image) */}
                  {episode.runtime && (
                    <span className="absolute bottom-1 right-1 bg-black/80 px-1.5 py-0.5 rounded text-[10px] text-white font-medium backdrop-blur-sm z-10">
                      {formatRuntime(episode.runtime)}
                    </span>
                  )}
                  
                  {/* Play Overlay */}
                  <div className={`absolute inset-0 flex items-center justify-center bg-black/40 transition-opacity duration-300 ease-spring z-10
                    ${isActive ? 'opacity-100' : 'opacity-0 group-hover/img:opacity-100'}`}
                  >
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center pl-0.5 transition-transform duration-300 ease-spring
                      ${isActive ? 'bg-accent-red/90 text-white scale-110 shadow-[0_0_15px_rgba(239,68,68,0.5)]' : 'bg-white/20 backdrop-blur-md text-white group-hover/img:scale-110 group-hover/img:bg-accent-red group-hover/img:border-transparent'}`}
                    >
                      <Play fill="currentColor" size={18} />
                    </div>
                  </div>
                </button>

                {/* Info */}
                <div className="flex flex-col justify-center flex-1 min-w-0">
                  <div className="flex flex-col">
                    <span className={`text-xs md:text-sm font-bold tracking-wide mb-1 transition-colors
                      ${isActive ? 'text-accent-red' : 'text-zinc-400 group-hover/item:text-zinc-300'}`}>
                      Episode {episode.episode_number}
                    </span>
                    
                    <button 
                      type="button" 
                      onClick={() => onPlayEpisode?.(episode.episode_number)}
                      className={`text-left text-sm md:text-base font-bold tracking-tight line-clamp-2 leading-tight md:leading-normal transition-colors cursor-pointer outline-none
                        ${isActive ? 'text-white' : 'text-zinc-200 group-hover/item:text-white'}`}
                    >
                      {episode.name}
                    </button>
                    
                    {episode.air_date && (
                      <span className="text-[10px] md:text-xs text-zinc-500 mt-1 font-medium">
                        {new Date(episode.air_date).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                      </span>
                    )}
                  </div>
                </div>

                {/* Overview Toggle Button */}
                {episode.overview && (
                  <div className="flex items-center shrink-0">
                    <button 
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : episode.id)}
                      className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors border
                        ${isActive 
                          ? 'border-accent-red/30 text-accent-red hover:bg-accent-red/10' 
                          : 'border-white/10 text-zinc-400 hover:text-white hover:bg-white/10'}`}
                      aria-label="Toggle details"
                    >
                      {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </button>
                  </div>
                )}
              </div>

              {/* Expandable Overview */}
              {isExpanded && episode.overview && (
                <div className="px-4 pb-4 pt-1 text-sm md:text-base text-zinc-300 leading-relaxed font-medium animate-fade-in border-t border-white/5 mt-1 ml-2">
                  <p className="pt-3">{episode.overview}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>
      )}
    </div>
  );
};
