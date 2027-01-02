'use client';

import React, { useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { useSearchMulti } from '@/hooks/useTMDB';
import { useGridColumns } from '@/hooks/useGridColumns';
import { SearchBar } from '@/components/SearchBar';
import { MediaCard } from '@/components/MediaCard';
import { Pagination } from '@/components/Pagination';
import { SkeletonCard } from '@/components/SkeletonLoader';
import { MediaItem } from '@/lib/tmdb-types';

function SearchContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState<'all' | 'movie' | 'tv'>('all');
  const { columns, pageSize, isReady } = useGridColumns();
  
  const { data, isLoading } = useSearchMulti(initialQuery, page, isReady, filter, pageSize);

  // Reset page when query or filter changes
  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPage(1);
  }, [initialQuery, filter]);

  const filteredResults = data?.results || [];
  const showSkeletons = !isReady || isLoading;

  const renderContent = () => {
    if (showSkeletons) {
      return (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 2xl:grid-cols-7 gap-2.5 sm:gap-3.5 md:gap-5">
          {Array.from({ length: columns * 3 }, (_, idx) => idx + 1).map((n) => (
            <SkeletonCard key={n} />
          ))}
        </div>
      );
    }

    if (filteredResults.length > 0) {
      return (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 2xl:grid-cols-7 gap-2.5 sm:gap-3.5 md:gap-5 animate-fade-in">
            {filteredResults.map((item: MediaItem) => (
              <MediaCard
                key={`${item.media_type}-${item.id}`}
                id={item.id}
                title={item.media_type === 'movie' ? (item.title || '') : (item.name || '')}
                posterPath={item.poster_path}
                voteAverage={item.vote_average}
                releaseDate={item.media_type === 'movie' ? item.release_date : item.first_air_date}
                mediaType={item.media_type as 'movie' | 'tv'}
              />
            ))}
          </div>
          
          {data && data.total_pages > 1 && (
            <Pagination
              currentPage={data.page}
              totalPages={data.total_pages}
              onPageChange={(p) => {
                setPage(p);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          )}
        </>
      );
    }

    return (
      <div className="text-center py-20">
        <h3 className="text-2xl font-bold text-zinc-500 mb-2">No results found</h3>
        <p className="text-zinc-400">Try adjusting your search query or filters.</p>
      </div>
    );
  };

  return (
    <div className="relative min-h-screen overflow-x-clip">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-[radial-gradient(ellipse_at_top,rgba(225,29,72,0.14),transparent_68%)] z-0"
      />
      <div className="relative z-10 pt-20 md:pt-24 pb-12 max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12">
        {/* Search Header */}
        <div className="mb-6 md:mb-10 max-w-3xl mx-auto">
          <h1 className="text-2xl sm:text-3xl md:text-5xl font-outfit font-bold text-left md:text-center mb-4 md:mb-6 tracking-tight">
            Search
          </h1>
          <SearchBar variant="page" defaultValue={initialQuery} />
        </div>

        {initialQuery && (
          <>
            {/* Tabs */}
            <div className="grid grid-cols-3 sm:flex sm:items-center sm:justify-center gap-2 sm:gap-3 mb-6 md:mb-8">
              {(['all', 'movie', 'tv'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setFilter(t)}
                  className={`px-4 sm:px-5 py-2 rounded-full text-sm font-semibold transition-[background-color,border-color,color,transform] duration-200 active:scale-[0.97] capitalize border ${
                    filter === t
                      ? 'bg-accent-red border-accent-red text-white shadow-[0_6px_20px_rgba(225,29,72,0.35)]'
                      : 'glass-acrylic text-zinc-300 hover:text-white hover:border-white/25'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            {/* Results Info */}
            <div className="mb-6 flex justify-between items-center text-sm text-zinc-400">
              <p>
                Showing results for <span className="text-white font-medium">&quot;{initialQuery}&quot;</span>
              </p>
              {data && <p>Page {data.page} of {data.total_pages}</p>}
            </div>

            {/* Results Grid */}
            {renderContent()}
          </>
        )}
      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen pt-24 flex justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-accent-red"></div>
      </div>
    }>
      <SearchContent />
    </Suspense>
  );
}
