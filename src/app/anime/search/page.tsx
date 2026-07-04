'use client';

import React, { useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { useSearchAnime } from '@/hooks/useAnilist';
import { SearchBar } from '@/components/SearchBar';
import { MediaCard } from '@/components/MediaCard';
import { Pagination } from '@/components/Pagination';
import { SkeletonCard } from '@/components/SkeletonLoader';
import { MediaItem } from '@/lib/tmdb-types';

function AnimeSearchContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  
  const [page, setPage] = useState(1);
  
  const { data, isLoading } = useSearchAnime(initialQuery, page);

  // If query changes in URL, reset page
  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPage(1);
  }, [initialQuery]);

  const results = data?.results || [];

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

    if (results.length > 0) {
      return (
        <>
          <div className="flex flex-wrap justify-center gap-4 md:gap-6 animate-fade-in">
            {results.map((item: MediaItem) => (
              <div key={`anime-${item.id}`} className="w-[140px] sm:w-[160px] md:w-[180px] lg:w-[200px] shrink-0">
                <MediaCard
                  id={item.id}
                  title={item.title || item.name || ''}
                  posterPath={item.poster_path}
                  voteAverage={item.vote_average}
                  releaseDate={item.first_air_date}
                  mediaType="anime"
                />
              </div>
            ))}
          </div>
          
          {data && data.total_pages > 1 && (
            <Pagination
              currentPage={data.page}
              totalPages={Math.min(data.total_pages, 500)} // AniList usually caps pagination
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
        <h3 className="text-2xl font-bold text-zinc-500 mb-2">No anime found</h3>
        <p className="text-zinc-600">Try adjusting your search query or check the spelling.</p>
      </div>
    );
  };

  return (
    <div className="theme-anime min-h-screen pt-24 pb-12 max-w-7xl mx-auto px-4 md:px-8">
      {/* Search Header */}
      <div className="mb-12">
        <h1 className="text-3xl md:text-5xl font-outfit font-bold text-center mb-8">
          Search Anime
        </h1>
        <SearchBar variant="page" defaultValue={initialQuery} />
      </div>

      {initialQuery && (
        <>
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

export default function AnimeSearchPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen pt-24 flex justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-accent-red"></div>
      </div>
    }>
      <AnimeSearchContent />
    </Suspense>
  );
}
