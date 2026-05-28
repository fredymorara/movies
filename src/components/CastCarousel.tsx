import React from 'react';
import Image from 'next/image';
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
    <div className="py-6">
      <h2 className="text-xl md:text-2xl font-outfit font-bold text-white mb-6 pl-4 md:pl-8 border-l-4 border-accent-red">
        Top Cast
      </h2>
      
      <div className="flex overflow-x-auto gap-4 md:gap-6 px-4 md:px-8 pb-4 scroll-smooth no-scrollbar">
        {topCast.map((person) => (
          <div key={person.id} className="flex-shrink-0 w-[100px] md:w-[120px] flex flex-col items-center group">
            <div className="w-24 h-24 md:w-28 md:h-28 rounded-full overflow-hidden bg-bg-tertiary mb-3 border-2 border-transparent group-hover:border-zinc-500 transition-colors relative">
              {person.profile_path ? (
                <Image
                  src={getImageUrl(person.profile_path, 'w185')}
                  alt={person.name}
                  fill
                  className="object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-zinc-500">
                  <User size={40} />
                </div>
              )}
            </div>
            <span className="text-white font-medium text-sm text-center leading-tight mb-1">
              {person.name}
            </span>
            <span className="text-zinc-400 text-xs text-center leading-tight">
              {person.character}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
