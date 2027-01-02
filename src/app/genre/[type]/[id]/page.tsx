'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { useDiscoverPaginated, useGenres } from '@/hooks/useTMDB';
import { useGridColumns } from '@/hooks/useGridColumns';
import { MediaCard } from '@/components/MediaCard';
import { SkeletonCard } from '@/components/SkeletonLoader';
import { Pagination } from '@/components/Pagination';

export default function GenreCategoryPage() {
  const params = useParams();
  const type = params.type as 'movie' | 'tv';
  const idStr = params.id as string;
  
  // Is this the "all" view?
  const isAll = idStr === 'all';
  const genreId = isAll ? 0 : Number(idStr);

  const { data: genresData } = useGenres(type);
  const { pageSize, isReady } = useGridColumns();
  const allLabel = type === 'movie' ? 'Movies' : 'TV Shows';
  const genreName = isAll 
    ? `All ${allLabel}`
    : genresData?.genres?.find(g => g.id === genreId)?.name || 'Loading...';

  const [sortBy, setSortBy] = useState('popularity.desc');
  const [page, setPage] = useState(1);

  // Reset page when sorting changes
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPage(1);
  }, [sortBy]);

  const {
    data,
    isLoading,
  } = useDiscoverPaginated(type, genreId, page, sortBy, pageSize, isReady);

  const results = data?.results || [];
  const showSkeletons = !isReady || isLoading;

  return (
    <div className="relative min-h-screen w-full overflow-x-clip">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-[radial-gradient(ellipse_at_top,rgba(225,29,72,0.14),transparent_68%)] z-0"
      />
      <div className="relative z-10 max-w-[1680px] mx-auto pt-20 md:pt-24 pb-12 px-4 sm:px-6 lg:px-10 xl:px-12">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 md:gap-6 mb-6 md:mb-10 border-b border-white/10 pb-4 md:pb-6">
          <div>
            <h1 className="text-3xl md:text-5xl font-outfit font-bold text-white mb-2 capitalize tracking-tight">
              {genreName}
            </h1>
            <p className="text-zinc-400 text-sm sm:text-base">
              Explore released {type === 'movie' ? 'movies' : 'TV shows'} in this category
            </p>
          </div>

          {/* Sort Select */}
          <div className="flex items-center justify-between sm:justify-start gap-3 glass-acrylic px-4 py-2.5 rounded-full w-full sm:w-auto self-start md:self-auto focus-within:border-accent-red/70 transition-colors">
            <span className="text-xs uppercase tracking-wider text-zinc-400 font-semibold">Sort by</span>
            <select 
              aria-label="Sort media"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-transparent text-white text-sm font-medium outline-none focus:outline-none focus-visible:outline-none cursor-pointer"
            >
              <option value="popularity.desc" className="bg-surface-1 text-white">Popularity (Desc)</option>
              <option value="popularity.asc" className="bg-surface-1 text-white">Popularity (Asc)</option>
              <option value="vote_average.desc" className="bg-surface-1 text-white">Rating (Desc)</option>
              <option value="vote_average.asc" className="bg-surface-1 text-white">Rating (Asc)</option>
              {type === 'movie' ? (
                <>
                  <option value="primary_release_date.desc" className="bg-surface-1 text-white">Release Date (Newest)</option>
                  <option value="primary_release_date.asc" className="bg-surface-1 text-white">Release Date (Oldest)</option>
                </>
              ) : (
                <>
                  <option value="first_air_date.desc" className="bg-surface-1 text-white">Release Date (Newest)</option>
                  <option value="first_air_date.asc" className="bg-surface-1 text-white">Release Date (Oldest)</option>
                </>
              )}
            </select>
          </div>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 2xl:grid-cols-7 gap-2.5 sm:gap-3.5 md:gap-5 animate-fade-in">
        {showSkeletons ? (
          <>
            {Array.from({ length: pageSize }, (_, index) => index + 1).map((n) => (
              <SkeletonCard key={n} />
            ))}
          </>
        ) : (
          results.map((item, index) => (
            <MediaCard
              key={`${item.id}-${index}`}
              id={item.id}
              title={type === 'movie' ? (item.title || '') : (item.name || '')}
              posterPath={item.poster_path}
              voteAverage={item.vote_average}
              releaseDate={type === 'movie' ? item.release_date : item.first_air_date}
              mediaType={type}
            />
          ))
        )}
      </div>

      {/* Pagination */}
      {!showSkeletons && data && data.total_pages > 1 && (
        <Pagination
          currentPage={data.page}
          totalPages={data.total_pages}
          onPageChange={(p) => {
            setPage(p);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}

      {/* Empty State */}
      {!showSkeletons && results.length === 0 && (
        <div className="text-center py-20">
          <h3 className="text-2xl font-bold text-zinc-500 mb-2">No results found</h3>
          <p className="text-zinc-400">Try changing your sort criteria or check back later.</p>
        </div>
      )}
      </div>
    </div>
  );
}
