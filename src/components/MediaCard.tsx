'use client';

import React from 'react';
import Link from 'next/link';
import { Star } from 'lucide-react';
import { getImageUrl } from '@/lib/tmdb';
import { useQueryClient } from '@tanstack/react-query';
import { CinematicImage } from './CinematicImage';

interface MediaCardProps {
  id: number;
  title: string;
  posterPath: string | null;
  voteAverage: number;
  releaseDate?: string;
  mediaType: 'movie' | 'tv';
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
    }
  };

  return (
    <Link 
      href={href}
      className="group relative block w-full rounded-lg overflow-hidden bg-bg-secondary transition-all duration-700 ease-spring hover:shadow-[0_0_30px_rgba(239,68,68,0.3)] hover:-translate-y-2 cursor-pointer border border-white/5 hover:border-accent-red/50 focus-within:outline-none focus-within:ring-2 focus-within:ring-accent-red"
      style={{ aspectRatio: '2/3' }}
      onMouseEnter={handleMouseEnter}
    >
      {/* Poster Image */}
      {posterPath ? (
        <CinematicImage
          src={getImageUrl(posterPath, 'w500')}
          alt={title}
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center bg-zinc-900">
          <span className="text-zinc-400 text-sm font-medium">No Image</span>
        </div>
      )}

      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-linear-to-t from-black via-transparent to-transparent opacity-100 md:opacity-80 md:group-hover:opacity-100 transition-opacity duration-300 z-0"></div>

      {/* Rating Badge */}
      {voteAverage > 0 && (
        <div className="absolute top-2 right-2 bg-black/80 backdrop-blur-md px-2 py-1 rounded-sm border border-white/10 flex items-center gap-1 z-10 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-300">
          <Star className="w-3 h-3 text-accent-red fill-accent-red" />
          <span className="text-xs font-bold text-white">{voteAverage.toFixed(1)}</span>
        </div>
      )}

      {/* Content */}
      <div className="absolute bottom-0 w-full p-4 transform translate-y-0 md:translate-y-4 md:group-hover:translate-y-0 transition-transform duration-300 z-10 flex flex-col justify-end">
        <h3 className="text-lg font-bold font-outfit text-white mb-1 truncate drop-shadow-md">
          {title}
        </h3>
        <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-zinc-400 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-300 delay-100">
          {year && <span>{year}</span>}
          {year && <span>•</span>}
          <span className="text-accent-red">{mediaType}</span>
        </div>
      </div>
    </Link>
  );
};
