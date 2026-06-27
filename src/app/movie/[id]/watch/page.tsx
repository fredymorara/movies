'use client';

import React from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useMovieDetails } from '@/hooks/useTMDB';
import { SkeletonDetail } from '@/components/SkeletonLoader';
import { ChevronLeft } from 'lucide-react';
import dynamic from 'next/dynamic';
import Link from 'next/link';

const VideoPlayer = dynamic(() => import('@/components/VideoPlayer').then(mod => mod.VideoPlayer), { ssr: false });
const CommentsSection = dynamic(() => import('@/components/CommentsSection').then(mod => mod.CommentsSection));

export default function MovieWatchPage() {
  const params = useParams();
  const router = useRouter();
  const id = Number(params.id);
  const { data: movie, isLoading, error } = useMovieDetails(id);
  const [isAvailable, setIsAvailable] = React.useState<boolean | null>(null);

  React.useEffect(() => {
    import('@/lib/tmdb-filter').then(({ checkMovieIsAvailableToStream }) => {
      checkMovieIsAvailableToStream(id).then((available) => {
        setIsAvailable(available);
      });
    });
  }, [id]);

  if (isLoading) {
    return (
      <div className="min-h-screen pt-24 pb-12 bg-bg-primary">
        <SkeletonDetail />
      </div>
    );
  }

  if (error || !movie) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-accent-red mb-4">Error Loading Movie</h1>
          <button 
            onClick={() => router.back()}
            className="px-6 py-2 bg-bg-secondary hover:bg-bg-hover text-white rounded transition-colors"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-12 animate-fade-in bg-[#050505] pt-24">
      <div className="max-w-[1400px] mx-auto px-4 md:px-8">
        {/* Header / Back Button */}
        <div className="mb-6 flex items-center justify-between">
          <Link href={`/movie/${id}`} className="group flex items-center gap-2 text-zinc-400 hover:text-white transition-colors">
            <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-white/10 transition-colors">
              <ChevronLeft size={20} />
            </div>
            <span className="font-medium tracking-wide">Back to Details</span>
          </Link>
          <h1 className="text-xl md:text-2xl font-black text-white truncate max-w-md hidden sm:block">
            {movie.title}
          </h1>
        </div>

        {isAvailable === false && (
          <div className="w-full mx-auto mb-8">
            <div className="glass-panel border-orange-500/20 bg-orange-500/5 text-orange-200/90 rounded-2xl p-5 flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-orange-500/10 flex items-center justify-center shrink-0">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
                  <line x1="12" y1="9" x2="12" y2="13"></line>
                  <line x1="12" y1="17" x2="12.01" y2="17"></line>
                </svg>
              </div>
              <div className="flex-1">
                <p className="text-sm md:text-base font-medium tracking-wide">
                  <strong className="text-orange-400">Digital release unconfirmed.</strong> The stream may be unavailable or not yet in HD quality.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Video Player */}
        <div className="mb-12">
          <VideoPlayer
            mediaType="movie"
            tmdbId={movie.id}
            title={movie.title}
            posterPath={movie.poster_path}
          />
        </div>

        {/* Comments */}
        <div className="max-w-4xl mx-auto">
          <CommentsSection tmdbId={movie.id} mediaType="movie" />
        </div>
      </div>
    </div>
  );
}
