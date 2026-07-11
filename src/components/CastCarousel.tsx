/* eslint-disable @next/next/no-img-element */
import React from 'react';
import { User } from 'lucide-react';
import { getImageUrl } from '@/lib/tmdb';

interface CastCarouselProps {
  cast: {
    id: number;
    name: string;
    character: string;
    profile_path: string | null;
  }[];
}

export const CastCarousel: React.FC<CastCarouselProps> = ({ cast }) => {
  if (!cast || cast.length === 0) return null;

  const topCast = cast.slice(0, 20);

  return (
    <div className="py-8">
      <h2 className="text-2xl md:text-3xl font-outfit font-black text-white mb-8 pl-6 md:pl-12 tracking-tight">
        Top Cast
      </h2>
      
      <div className="flex overflow-x-auto gap-6 md:gap-8 px-6 md:px-12 pt-4 pb-8 scroll-smooth no-scrollbar snap-x">
        {topCast.map((person) => (
          <div key={person.id} className="shrink-0 w-[110px] md:w-[130px] flex flex-col items-center group snap-start">
            <div className="w-24 h-24 md:w-28 md:h-28 rounded-full overflow-hidden bg-[#0a0a0a] mb-4 border border-white/10 group-hover:border-white/30 group-hover:shadow-[0_0_20px_rgba(255,255,255,0.15)] transition-all duration-500 ease-spring group-hover:-translate-y-2 group-active:scale-95 relative">
              {person.profile_path ? (
                <img
                  src={getImageUrl(person.profile_path, 'w185')}
                  alt={person.name}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-spring group-hover:scale-110"
                  loading="lazy"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-zinc-600 bg-white/5">
                  <User size={40} />
                </div>
              )}
            </div>
            <span className="text-white font-bold text-sm text-center leading-tight mb-1 group-hover:text-white/80 transition-colors">
              {person.name}
            </span>
            <span className="text-zinc-400 text-xs text-center leading-tight font-medium">
              {person.character}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
