'use client';

import React, { useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { useSearchMulti } from '@/hooks/useTMDB';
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
  
  const { data, isLoading } = useSearchMulti(initialQuery, page);

  // If query changes in URL, reset page
  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPage(1);
  }, [initialQuery]);

  const results = data?.results || [];
  
  // Filter results client-side (TMDB search/multi doesn't support type filtering)
  const filteredResults = results.filter((item: MediaItem) => {
    // Only show movies and tv shows, not people
    if (item.media_type !== 'movie' && item.media_type !== 'tv') return false;
    
    if (filter === 'all') return true;
    return item.media_type === filter;
  });

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="flex flex-wrap justify-center gap-4 md:gap-6">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((n) => (
            <div key={n} className="w-[140px] sm:w-[160px] md:w-[180px] lg:w-[200px] shrink-0">
              <SkeletonCard />
            </div>
          ))}
        </div>
      );
    }

    if (filteredResults.length > 0) {
      return (
        <>
          <div className="flex flex-wrap justify-center gap-4 md:gap-6 animate-fade-in">
            {filteredResults.map((item: MediaItem) => (
              <div key={`${item.media_type}-${item.id}`} className="w-[140px] sm:w-[160px] md:w-[180px] lg:w-[200px] shrink-0">
                <MediaCard
                  id={item.id}
                  title={item.media_type === 'movie' ? (item.title || '') : (item.name || '')}
                  posterPath={item.poster_path}
                  voteAverage={item.vote_average}
                  releaseDate={item.media_type === 'movie' ? item.release_date : item.first_air_date}
                  mediaType={item.media_type as 'movie' | 'tv'}
                />
              </div>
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
    <div className="min-h-screen pt-24 pb-12 max-w-7xl mx-auto px-4 md:px-8">
      {/* Search Header */}
      <div className="mb-12">
        <h1 className="text-3xl md:text-5xl font-outfit font-bold text-center mb-8">
          Search
        </h1>
        <SearchBar variant="page" defaultValue={initialQuery} />
      </div>

      {initialQuery && (
        <>
          {/* Tabs */}
          <div className="flex items-center justify-center gap-4 mb-8">
            {(['all', 'movie', 'tv'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setFilter(t)}
                className={`px-6 py-2 rounded-full font-medium transition-colors capitalize border
                  ${filter === t
                    ? 'bg-accent-red border-accent-red text-white glow-red'
                    : 'bg-bg-secondary border-border text-zinc-400 hover:text-white hover:border-zinc-500'
                  }`}
              >
                {t}
              </button>
            ))}
          </div>

          {/* Results Info */}
          <div className="mb-6 flex justify-between items-center text-zinc-400">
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
