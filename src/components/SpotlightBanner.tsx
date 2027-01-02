/* eslint-disable @next/next/no-img-element */
import React from 'react';
import Link from 'next/link';
import { Play, Info, Star } from 'lucide-react';
import { getBackdropUrl } from '@/lib/tmdb';
import { TitleLogo } from '@/components/TitleLogo';
import type { MediaItem } from '@/lib/tmdb-types';

interface SpotlightBannerProps {
  item: MediaItem;
  mediaType: 'movie' | 'tv';
  logoPath?: string | null;
  genreNames?: string[];
}

export const SpotlightBanner: React.FC<SpotlightBannerProps> = ({
  item,
  mediaType,
  logoPath,
  genreNames = [],
}) => {
  const title = mediaType === 'movie' ? item.title || '' : item.name || '';
  const releaseDate = mediaType === 'movie' ? item.release_date : item.first_air_date;
  const year = releaseDate ? releaseDate.slice(0, 4) : '';
  const watchHref = `/${mediaType}/${item.id}/watch`;
  const detailsHref = `/${mediaType}/${item.id}`;

  return (
    <section
      aria-label={`Featured: ${title}`}
      className="relative w-full min-h-[360px] sm:min-h-[420px] md:min-h-[460px] h-[52svh] md:h-[62svh] max-h-[700px] flex items-end pt-10 pb-8 md:pt-16 md:pb-16 overflow-hidden my-4 md:my-9 [content-visibility:auto] [contain-intrinsic-size:auto_560px] [contain:layout_style_paint]"
    >
      {/* Crisp Backdrop Artwork — pure-CSS top & bottom fade to #030305 */}
      {item.backdrop_path && (
        <div className="absolute inset-0 z-0 pointer-events-none">
          <img
            src={getBackdropUrl(item.backdrop_path, 'w1280')}
            alt={title}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover object-center opacity-75"
          />
          <div className="absolute inset-0 bg-[linear-gradient(to_bottom,#030305_0%,rgba(3,3,5,0.35)_14%,transparent_30%,transparent_68%,rgba(3,3,5,0.55)_85%,#030305_100%)]" />
          <div className="absolute inset-0 bg-linear-to-r from-bg-primary/90 via-bg-primary/45 to-transparent" />
        </div>
      )}

      {/* Bottom-Left Editorial Stack */}
      <div className="relative z-10 w-full px-5 sm:px-8 md:px-12 lg:px-16 2xl:px-20">
        <div className="max-w-2xl space-y-4">
          <TitleLogo
            logoPath={logoPath}
            title={title}
            as="h2"
            imgClassName="max-h-24 md:max-h-32 w-auto max-w-[85%] object-contain object-left drop-shadow-[0_6px_24px_rgba(0,0,0,0.8)]"
            textClassName="font-outfit text-3xl sm:text-5xl md:text-6xl font-black text-white tracking-[-0.03em] leading-[0.98] drop-shadow-2xl"
          />

          {/* Meta Row */}
          <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-medium text-zinc-200/90">
            {genreNames.length > 0 && (
              <span>{genreNames.slice(0, 3).join(', ')}</span>
            )}
            {genreNames.length > 0 && year && <span className="text-zinc-500">·</span>}
            {year && <span>{year}</span>}
            {item.vote_average > 0 && (
              <>
                <span className="text-zinc-500">·</span>
                <span className="inline-flex items-center gap-1 font-semibold text-white">
                  <Star className="w-3.5 h-3.5 text-accent-red fill-accent-red" aria-hidden="true" />
                  {item.vote_average.toFixed(1)}
                </span>
              </>
            )}
            <span className="ml-1 rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest text-white/85">
              {mediaType === 'tv' ? 'Series' : 'Film'}
            </span>
          </div>

          {/* Overview */}
          {item.overview && (
            <p className="text-zinc-300 text-sm md:text-base line-clamp-2 md:line-clamp-3 max-w-[60ch] leading-relaxed">
              {item.overview}
            </p>
          )}

          {/* CTAs */}
          <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center sm:gap-3 pt-1">
            <Link
              href={watchHref}
              prefetch={false}
              className="group/btn inline-flex items-center justify-center gap-2 rounded-full bg-accent-red hover:bg-accent-red-light px-5 sm:px-6 py-3 text-sm font-bold text-white transition-[transform,background-color] duration-200 ease-spring active:scale-[0.97] shadow-[0_8px_24px_rgba(225,29,72,0.38)]"
            >
              <Play fill="currentColor" size={16} aria-hidden="true" />
              <span>Watch</span>
            </Link>
            <Link
              href={detailsHref}
              prefetch={false}
              className="inline-flex items-center justify-center gap-2 rounded-full glass-acrylic px-5 py-3 text-sm font-semibold text-white hover:bg-white/15 transition-[transform,background-color] duration-200 ease-spring active:scale-[0.97]"
            >
              <Info size={16} aria-hidden="true" />
              <span>Details</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};
