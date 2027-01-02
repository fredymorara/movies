/* eslint-disable @next/next/no-img-element */
import React from 'react';
import Link from 'next/link';
import { Star } from 'lucide-react';
import { getImageUrl } from '@/lib/tmdb';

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
  const year = releaseDate ? releaseDate.substring(0, 4) : '';
  const href = `/${mediaType}/${id}`;

  return (
    <Link 
      href={href}
      prefetch={false}
      className="group relative block w-full rounded-xl overflow-hidden bg-surface-1 transition-[transform,border-color] duration-200 ease-spring cursor-pointer border border-white/8 hover:border-accent-red/50 md:hover:-translate-y-1 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-red-light focus-visible:border-accent-red [contain:layout_style_paint]"
      style={{ aspectRatio: '2/3' }}
    >
      {/* Poster Image */}
      {posterPath ? (
        <img
          src={getImageUrl(posterPath, 'w342')}
          alt={title}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover transform-gpu transition-transform duration-500 ease-spring group-hover:scale-105"
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center bg-surface-2">
          <span className="text-zinc-400 text-sm font-medium">No Image</span>
        </div>
      )}

      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-linear-to-t from-black/95 via-black/20 to-transparent opacity-100 md:opacity-80 md:group-hover:opacity-100 md:group-focus-visible:opacity-100 transition-opacity duration-300 z-0"></div>

      {/* Rating Badge */}
      {voteAverage > 0 && (
        <div className="absolute top-2 right-2 bg-bg-primary/85 px-2 py-0.5 rounded-full border border-white/10 flex items-center gap-1 z-10 opacity-100 md:opacity-0 md:group-hover:opacity-100 md:group-focus-visible:opacity-100 transition-opacity duration-200">
          <Star className="w-3 h-3 text-accent-red fill-accent-red" />
          <span className="text-[11px] font-bold text-white">{voteAverage.toFixed(1)}</span>
        </div>
      )}

      {/* Content */}
      <div className="absolute bottom-0 w-full p-3.5 z-10 flex flex-col justify-end">
        <h3 className="text-sm md:text-base font-bold font-outfit text-white mb-0.5 truncate drop-shadow-md">
          {title}
        </h3>
        <div className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-zinc-400 opacity-100 md:opacity-0 md:group-hover:opacity-100 md:group-focus-visible:opacity-100 transition-opacity duration-200">
          {year && <span>{year}</span>}
          {year && <span>·</span>}
          <span className="text-accent-red-light">{mediaType === 'tv' ? 'Series' : 'Film'}</span>
        </div>
      </div>
    </Link>
  );
};
