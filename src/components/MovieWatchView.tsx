'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';
import { CastCarousel } from '@/components/CastCarousel';
import { ContentRow } from '@/components/ContentRow';
import { MediaCard } from '@/components/MediaCard';
import type { MediaItem, MovieDetails } from '@/lib/tmdb-types';

const VideoPlayer = dynamic(
  () => import('@/components/VideoPlayer').then((mod) => mod.VideoPlayer),
  { ssr: false }
);
const CommentsSection = dynamic(
  () => import('@/components/CommentsSection').then((mod) => mod.CommentsSection)
);

interface MovieWatchViewProps {
  movie: MovieDetails;
  isAvailable: boolean;
}

export function MovieWatchView({ movie, isAvailable }: MovieWatchViewProps) {
  return (
    <div className="min-h-screen pb-12 bg-black animate-fade-in">
      {/* Theater Mode Top Bar */}
      <div className="pt-24 pb-4 px-4 md:px-8 max-w-7xl mx-auto w-full flex items-center">
        <Link
          href={`/movie/${movie.id}`}
          className="group flex items-center gap-2 text-zinc-400 hover:text-white transition-colors"
        >
          <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center border border-white/10 group-hover:bg-white/10 transition-colors">
            <ChevronLeft size={20} aria-hidden="true" />
          </div>
          <span className="text-sm font-medium tracking-wide">Back to Details</span>
        </Link>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-8 space-y-8">
        {/* Warning Banner */}
        {!isAvailable && (
          <div className="w-full mb-2">
            <div className="glass-panel border-white/5 bg-white/2 text-zinc-300 rounded-2xl p-5 flex items-center gap-4 shadow-lg">
              <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center shrink-0 border border-white/10 shadow-[inset_0_1px_1px_rgba(255,255,255,0.1)]">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#EAB308" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
                  <line x1="12" y1="9" x2="12" y2="13"></line>
                  <line x1="12" y1="17" x2="12.01" y2="17"></line>
                </svg>
              </div>
              <div className="flex-1">
                <p className="text-sm md:text-base font-medium tracking-wide leading-relaxed">
                  <strong className="text-yellow-500 font-semibold mr-1">Digital release unconfirmed.</strong>
                  <span className="text-zinc-400">The stream may be unavailable or not yet in HD quality.</span>
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Video Player */}
        <div className="w-full bg-black">
          <VideoPlayer
            mediaType="movie"
            tmdbId={movie.id}
            title={movie.title}
            posterPath={movie.poster_path}
          />
        </div>

        {/* Compact Metadata */}
        <div className="space-y-4 pt-4">
          <h1 className="text-3xl md:text-4xl font-outfit font-bold text-white tracking-tight">
            {movie.title}
          </h1>
          <p className="text-zinc-400 text-base leading-relaxed max-w-3xl">
            {movie.overview}
          </p>
        </div>

        <div className="mt-8">
          <CommentsSection tmdbId={movie.id} mediaType="movie" />
        </div>

        <div className="pt-8">
          {movie.credits?.cast && movie.credits.cast.length > 0 && (
            <div className="-mx-4 md:-mx-8">
              <CastCarousel cast={movie.credits.cast} />
            </div>
          )}

          {movie.recommendations?.results && movie.recommendations.results.length > 0 && (
            <div className="mt-12 -mx-4 md:-mx-8">
              <ContentRow title="Recommended For You">
                {movie.recommendations.results.map((item: MediaItem) => (
                  <MediaCard
                    key={`rec-${item.id}`}
                    id={item.id}
                    title={item.title || ''}
                    posterPath={item.poster_path}
                    voteAverage={item.vote_average}
                    releaseDate={item.release_date}
                    mediaType="movie"
                  />
                ))}
              </ContentRow>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
