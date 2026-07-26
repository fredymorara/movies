import React from 'react';
import { MediaCard } from './MediaCard';
import { MediaItem } from '@/lib/tmdb-types';

interface StaggeredGridProps {
  items: MediaItem[];
  title: string;
  eyebrow?: string;
}

export const StaggeredGrid: React.FC<StaggeredGridProps> = ({ items, title, eyebrow }) => {
  if (!items || items.length === 0) return null;

  return (
    <div className="w-full py-8 md:py-16 relative">
      <div className="w-full px-4 md:px-12 flex flex-col gap-8 lg:gap-12">
        {/* Editorial Header */}
        <div className="flex flex-col items-center justify-center text-center max-w-2xl mx-auto space-y-4">
          {eyebrow && (
            <span className="px-3 py-1 bg-white/5 backdrop-blur-md rounded-full text-[10px] uppercase tracking-[0.3em] font-bold text-white/60 border border-white/5 shadow-[0_0_10px_rgba(255,255,255,0.05)]">
              {eyebrow}
            </span>
          )}
          <h2 className="text-4xl md:text-6xl lg:text-7xl font-outfit font-black text-white tracking-[-0.02em] leading-tight drop-shadow-xl">
            {title}
          </h2>
        </div>

        {/* Staggered Masonry Layout (Edge to Edge) */}
        <div className="flex flex-wrap justify-center gap-3 sm:gap-6 lg:gap-8 pb-16 lg:pb-0 w-full">
          {items.slice(0, 10).map((item, index) => {
            // Create a breathtaking fashion-editorial rhythm
            // Even items sit higher. Odd items sink lower.
            // This works infinitely regardless of how many items wrap per row!
            const isStaggered = index % 2 !== 0;
            const translateY = isStaggered ? 'translate-y-6 md:translate-y-8 lg:translate-y-12' : 'translate-y-0';

            return (
              <div 
                key={`staggered-${item.id}-${index}`} 
                className={`w-[140px] sm:w-[160px] md:w-[180px] lg:w-[200px] shrink-0 transition-transform duration-1000 ease-spring ${translateY}`}
              >
                <div className="w-full h-full shadow-2xl">
                  <MediaCard
                    id={item.id}
                    title={item.media_type === 'movie' ? (item.title || '') : (item.name || '')}
                    posterPath={item.poster_path}
                    voteAverage={item.vote_average}
                    releaseDate={item.media_type === 'movie' ? item.release_date : item.first_air_date}
                    mediaType={(item.media_type === 'tv' ? 'tv' : 'movie')}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
