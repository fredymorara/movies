'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { X, Play } from 'lucide-react';
import { useContinueWatching } from '@/contexts/ContinueWatchingContext';
import { getImageUrl, getBackdropUrl } from '@/lib/tmdb';

export const ContinueWatchingRow: React.FC = () => {
  const { watchHistory, removeFromHistory } = useContinueWatching();

  if (!watchHistory || watchHistory.length === 0) {
    return null;
  }

  return (
    <div className="py-8">
      <h2 className="text-xl md:text-2xl font-outfit font-bold text-white mb-6 pl-4 md:pl-8 border-l-4 border-accent-green">
        Continue Watching
      </h2>
      
      <div className="flex overflow-x-auto gap-4 md:gap-6 px-4 md:px-8 pb-4 scroll-smooth snap-x snap-mandatory no-scrollbar">
        {watchHistory.map((item) => {
          const href = `/${item.mediaType}/${item.id}`;
          // Use backdrop if available (wider), otherwise poster
          const imageUrl = item.backdropPath 
            ? getBackdropUrl(item.backdropPath, 'w780')
            : getImageUrl(item.posterPath, 'w500');
            
          return (
            <div key={`${item.mediaType}-${item.id}`} className="flex-shrink-0 snap-start w-[240px] md:w-[280px] lg:w-[320px] group relative">
              
              {/* Delete Button */}
              <button 
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  removeFromHistory(item.id, item.mediaType);
                }}
                className="absolute -top-3 -right-3 z-20 w-8 h-8 bg-bg-tertiary hover:bg-accent-red text-zinc-400 hover:text-white rounded-full flex items-center justify-center shadow-lg border border-border transition-colors opacity-0 group-hover:opacity-100"
                aria-label="Remove from history"
              >
                <X size={16} />
              </button>

              <Link href={href} className="block relative w-full aspect-video rounded-lg overflow-hidden bg-bg-secondary cursor-pointer border border-border group-hover:border-zinc-500 transition-colors">
                {imageUrl ? (
                  <Image
                    src={imageUrl}
                    alt={item.title}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105 opacity-80 group-hover:opacity-100"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-zinc-500">
                    No Image
                  </div>
                )}
                
                {/* Play Overlay */}
                <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-sm border border-white/40 flex items-center justify-center pl-1 text-white">
                    <Play fill="currentColor" size={24} />
                  </div>
                </div>

                {/* Progress Bar Container */}
                <div className="absolute bottom-0 left-0 w-full h-1.5 bg-black/60">
                  <div 
                    className="h-full bg-accent-green glow-green"
                    style={{ width: `${Math.max(5, item.progress)}%` }}
                  />
                </div>
              </Link>
              
              {/* Info Text */}
              <div className="mt-3">
                <h3 className="text-white font-medium text-sm line-clamp-1 group-hover:text-accent-green transition-colors">
                  {item.title}
                </h3>
                <p className="text-zinc-400 text-xs mt-1">
                  {item.mediaType === 'tv' && item.season && item.episode
                    ? `S${item.season} E${item.episode} ${item.episodeTitle ? `· ${item.episodeTitle}` : ''}`
                    : 'Movie'}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
