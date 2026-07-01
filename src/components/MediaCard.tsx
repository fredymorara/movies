'use client';

import React from 'react';
import Link from 'next/link';
import { getImageUrl } from '@/lib/tmdb';
import { RatingBadge } from './RatingBadge';
import { useQueryClient } from '@tanstack/react-query';
import { CinematicImage } from './CinematicImage';

interface MediaCardProps {
  id: number;
  title: string;
  posterPath: string | null;
  voteAverage: number;
  releaseDate?: string;
  mediaType: 'movie' | 'tv' | 'anime';
}

export const MediaCard: React.FC<MediaCardProps> = ({
  id,
  title,
  posterPath,
  voteAverage,
  releaseDate,
  mediaType,
}) => {
  const queryClient = useQueryClient();
  const year = releaseDate ? releaseDate.substring(0, 4) : '';
  const href = `/${mediaType}/${id}`;

  const handleMouseEnter = () => {
    // Prefetch the detail page data on hover for instant navigation
    if (mediaType === 'movie') {
      queryClient.prefetchQuery({
        queryKey: ['movie', id],
      });
    } else if (mediaType === 'tv') {
      queryClient.prefetchQuery({
        queryKey: ['tv', id],
      });
    } else if (mediaType === 'anime') {
      queryClient.prefetchQuery({
        queryKey: ['anime', id],
      });
    }
  };

  return (
    <Link 
      href={href}
      className="group relative block w-full outline-none"
      onMouseEnter={handleMouseEnter}
    >
      {/* Sleek Glass Card */}
      <div className="relative w-full aspect-2/3 rounded-3xl overflow-hidden bg-bg-secondary border border-white/5 shadow-[0_8px_24px_rgba(0,0,0,0.4)] transition-all duration-600 ease-spring group-hover:-translate-y-3 group-hover:scale-[1.05] group-hover:shadow-[0_30px_60px_rgba(0,0,0,0.8),0_0_40px_rgba(225,29,72,0.15)] group-hover:border-white/20 group-active:scale-[0.98] group-active:translate-y-0">
        
        {posterPath ? (
          <CinematicImage
            src={mediaType === 'anime' ? (posterPath || '/no-image.svg') : getImageUrl(posterPath, 'w500')}
            alt={title}
            className="absolute inset-0 w-full h-full transition-transform duration-700 ease-spring group-hover:scale-110"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-bg-tertiary">
            <span className="text-zinc-600 text-sm font-medium">No Image</span>
          </div>
        )}

        {/* Hover Overlay */}
        <div className="absolute inset-0 bg-linear-to-t from-bg-primary via-bg-primary/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 ease-spring flex flex-col justify-end p-5">
          <div className="transform translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500 delay-50 ease-spring">
            <h3 className="text-white font-bold text-base md:text-lg line-clamp-2 leading-tight mb-2 tracking-tight">
              {title}
            </h3>
            <div className="flex items-center justify-between text-xs text-zinc-400 font-medium tabular-nums">
              <span>{year}</span>
              <span className="capitalize px-2 py-0.5 bg-white/10 text-white rounded-full text-[10px] tracking-wider border border-white/10 shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)]">
                {mediaType}
              </span>
            </div>
          </div>
        </div>

        {/* Rating Badge (Always visible) */}
        {voteAverage > 0 && (
          <div className="absolute top-3 right-3 shadow-2xl z-10 scale-90 origin-top-right transition-transform duration-500 ease-spring group-hover:scale-100">
            <RatingBadge rating={voteAverage} size="sm" />
          </div>
        )}
      </div>
    </Link>
  );
};
