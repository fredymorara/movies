/* eslint-disable @next/next/no-img-element */
import React from 'react';
import Link from 'next/link';
import { getBackdropUrl } from '@/lib/tmdb';

interface CategoryTileProps {
  title: string;
  href: string;
  backdropPath?: string | null;
  accent?: 'red' | 'green' | 'neutral';
  fallbackGradient?: string;
}

export const CategoryTile: React.FC<CategoryTileProps> = ({
  title,
  href,
  backdropPath,
  accent = 'neutral',
  fallbackGradient,
}) => {
  const accentGradient =
    accent === 'red'
      ? 'from-accent-red/25 via-surface-1/60 to-surface-1'
      : accent === 'green'
        ? 'from-accent-green/25 via-surface-1/60 to-surface-1'
        : 'from-white/5 via-surface-1/60 to-surface-1';

  const hoverBorderClass =
    accent === 'green' ? 'hover:border-accent-green/50' : 'hover:border-accent-red/50';
  const focusRingClass =
    accent === 'green'
      ? 'focus-visible:ring-accent-green-light'
      : 'focus-visible:ring-accent-red-light';
  const titleHoverClass =
    accent === 'green'
      ? 'group-hover:text-accent-green-light'
      : 'group-hover:text-accent-red-light';

  return (
    <Link
      href={href}
      prefetch={false}
      className={`group relative block w-full aspect-video rounded-xl overflow-hidden bg-surface-1 border border-white/10 ${hoverBorderClass} md:hover:-translate-y-1 transition-[transform,border-color] duration-200 ease-spring active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 ${focusRingClass} [contain:layout_style_paint]`}
    >
      {backdropPath ? (
        <img
          src={getBackdropUrl(backdropPath, 'w780')}
          alt={title}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover opacity-75 group-hover:opacity-90 group-hover:scale-105 transform-gpu transition-[transform,opacity] duration-500 ease-spring"
        />
      ) : (
        <div
          className={`absolute inset-0 bg-linear-to-br ${fallbackGradient || accentGradient}`}
        />
      )}

      <div className="absolute inset-0 bg-linear-to-t from-black/90 via-black/40 to-black/10 z-0" />

      <div className="absolute inset-x-0 bottom-0 p-3.5 sm:p-4 z-10 flex items-end justify-between gap-2">
        <span className={`font-outfit text-base sm:text-lg font-bold text-white tracking-tight drop-shadow-md ${titleHoverClass} transition-colors`}>
          {title}
        </span>
      </div>
    </Link>
  );
};
