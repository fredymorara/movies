/* eslint-disable @next/next/no-img-element */
import React from 'react';
import Link from 'next/link';
import { Star } from 'lucide-react';
import { getBackdropUrl, getImageUrl } from '@/lib/tmdb';

interface LandscapeCardProps {
  id: number;
  title: string;
  backdropPath: string | null;
  posterPath?: string | null;
  voteAverage?: number;
  releaseDate?: string;
  mediaType: 'movie' | 'tv';
  rank?: number;
  subtitle?: string;
}

export const LandscapeCard: React.FC<LandscapeCardProps> = ({
  id,
  title,
  backdropPath,
  posterPath,
  voteAverage = 0,
  releaseDate,
  mediaType,
  rank,
  subtitle,
}) => {
  const year = releaseDate ? releaseDate.substring(0, 4) : '';
  const href = `/${mediaType}/${id}`;
  const imageSrc = backdropPath
    ? getBackdropUrl(backdropPath, 'w780')
    : posterPath
      ? getImageUrl(posterPath, 'w500')
      : '';

  return (
    <Link
      href={href}
      prefetch={false}
      className="group relative block w-full aspect-video rounded-xl overflow-hidden bg-surface-1 border border-white/8 hover:border-accent-red/50 md:hover:-translate-y-1 transition-[transform,border-color] duration-200 ease-spring active:scale-[0.97] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-red-light [contain:layout_style_paint]"
    >
      {imageSrc ? (
        <img
          src={imageSrc}
          alt={title}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover transform-gpu transition-transform duration-500 ease-spring group-hover:scale-105"
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center bg-surface-2">
          <span className="text-zinc-500 text-xs font-medium">No Image</span>
        </div>
      )}

      {/* Bottom & Edge Legibility Scrim */}
      <div className="absolute inset-0 bg-linear-to-t from-black/90 via-black/25 to-transparent z-0" />

      {/* Top-Left Rank Numeral for Top 10 Rows */}
      {typeof rank === 'number' && (
        <span
          aria-hidden="true"
          className="rank-numeral absolute top-1.5 left-3 z-10 font-outfit text-5xl sm:text-6xl font-black leading-none tracking-tighter select-none pointer-events-none"
        >
          {rank}
        </span>
      )}

      {/* Rating Pill */}
      {voteAverage > 0 && (
        <div className="absolute top-2.5 right-2.5 z-10 flex items-center gap-1 rounded-full bg-bg-primary/80 border border-white/10 px-2 py-0.5 text-[11px] font-bold text-white opacity-90 md:opacity-0 md:group-hover:opacity-100 md:group-focus-visible:opacity-100 transition-opacity duration-200">
          <Star className="w-3 h-3 text-accent-red fill-accent-red" aria-hidden="true" />
          <span>{voteAverage.toFixed(1)}</span>
        </div>
      )}

      {/* Bottom Content */}
      <div className="absolute inset-x-0 bottom-0 p-3.5 sm:p-4 z-10 flex flex-col justify-end">
        <h3 className="text-sm sm:text-base md:text-lg font-outfit font-bold text-white truncate drop-shadow-md">
          {title}
        </h3>
        <div className="mt-0.5 flex items-center gap-1.5 text-[11px] font-medium text-zinc-300/90 truncate">
          {subtitle ? (
            <span>{subtitle}</span>
          ) : (
            <>
              <span className="text-accent-red-light font-semibold">
                {mediaType === 'tv' ? 'Series' : 'Film'}
              </span>
              {year && (
                <>
                  <span className="text-zinc-500">·</span>
                  <span>{year}</span>
                </>
              )}
            </>
          )}
        </div>
      </div>
    </Link>
  );
};
