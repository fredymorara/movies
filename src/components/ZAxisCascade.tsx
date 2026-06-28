import React from 'react';
import { MediaCard } from './MediaCard';
import { MediaItem } from '@/lib/tmdb-types';

interface ZAxisCascadeProps {
  items: MediaItem[];
  title: string;
  eyebrow?: string;
}

export const ZAxisCascade: React.FC<ZAxisCascadeProps> = ({ items, title, eyebrow }) => {
  if (!items || items.length === 0) return null;

  return (
    <div className="w-full py-24 md:py-40 group/cascade relative overflow-hidden">
      <div className="w-full px-4 md:px-12 flex flex-col gap-16 lg:gap-24">
        
        {/* Editorial Header */}
        <div className="flex flex-col items-center justify-center text-center max-w-2xl mx-auto space-y-4">
          {eyebrow && (
            <span className="px-3 py-1 bg-white/5 backdrop-blur-md rounded-full text-[10px] uppercase tracking-[0.3em] font-bold text-white/60 border border-white/5">
              {eyebrow}
            </span>
          )}
          <h2 className="text-4xl md:text-6xl lg:text-7xl font-outfit font-black text-white tracking-[-0.02em] leading-tight drop-shadow-xl">
            {title}
          </h2>
        </div>

        {/* Z-Axis Overlapping Row */}
        <div className="relative w-full max-w-[1400px] mx-auto flex justify-center items-center h-[500px] md:h-[600px] perspective-[2000px]">
          {items.slice(0, 7).map((item, index) => {
            // Center is index 3 (if 7 items). 
            const offsetFromCenter = index - 3;
            // The further from center, the more it rotates and drops in Z-index
            const rotation = offsetFromCenter * 5; // -15deg, -10deg, -5deg, 0, 5deg, 10deg, 15deg
            const translateZ = Math.abs(offsetFromCenter) * -100; // Push back into Z-space
            const translateX = offsetFromCenter * 60; // Spread out horizontally
            const zIndex = 10 - Math.abs(offsetFromCenter);

            return (
              <div 
                key={`zaxis-${item.id}-${index}`} 
                className="absolute w-[200px] md:w-[260px] lg:w-[300px] transition-all duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] hover:!z-50 hover:!rotate-0 hover:scale-110 hover:!-translate-y-8"
                style={{
                  zIndex,
                  transform: `translateX(${translateX}px) translateZ(${translateZ}px) rotateY(${rotation}deg)`,
                  transformStyle: 'preserve-3d',
                }}
              >
                {/* Double Bezel Architecture */}
                <div className="p-1.5 md:p-2 bg-white/5 rounded-[2.25rem] border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.5)] backdrop-blur-md">
                  <div className="rounded-[1.875rem] overflow-hidden bg-bg-secondary">
                    <MediaCard
                      id={item.id}
                      title={item.media_type === 'movie' ? (item.title || '') : (item.name || '')}
                      posterPath={item.poster_path}
                      voteAverage={item.vote_average}
                      releaseDate={item.media_type === 'movie' ? item.release_date : item.first_air_date}
                      mediaType={item.media_type || 'tv'}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </div>
  );
};
