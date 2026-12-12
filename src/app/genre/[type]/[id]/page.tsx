'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { useDiscoverPaginated, useGenres } from '@/hooks/useTMDB';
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
  } = useDiscoverPaginated(type, genreId, page, sortBy);

  const results = data?.results || [];

  return (
    <div className="min-h-screen w-full pt-24 pb-12 px-4 md:px-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 border-b border-border pb-6">
        <div>
          <h1 className="text-3xl md:text-5xl font-outfit font-bold text-white mb-2 capitalize">
            {genreName}
          </h1>
          <p className="text-zinc-400">
            Explore {type === 'movie' ? 'movies' : 'TV shows'} in this category
          </p>
        </div>

        {/* Sort Select */}
        <div className="flex items-center gap-3 bg-bg-secondary px-4 py-2 rounded-lg border border-border">
          <span className="text-sm text-zinc-400 font-medium">Sort by:</span>
          <select 
            aria-label="Sort media"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="bg-transparent text-white text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-red-light rounded cursor-pointer"
          >
            <option value="popularity.desc" className="bg-bg-secondary text-white">Popularity (Desc)</option>
            <option value="popularity.asc" className="bg-bg-secondary text-white">Popularity (Asc)</option>
            <option value="vote_average.desc" className="bg-bg-secondary text-white">Rating (Desc)</option>
            <option value="vote_average.asc" className="bg-bg-secondary text-white">Rating (Asc)</option>
            {type === 'movie' ? (
              <>
                <option value="primary_release_date.desc" className="bg-bg-secondary text-white">Release Date (Newest)</option>
                <option value="primary_release_date.asc" className="bg-bg-secondary text-white">Release Date (Oldest)</option>
              </>
            ) : (
              <>
                <option value="first_air_date.desc" className="bg-bg-secondary text-white">Release Date (Newest)</option>
                <option value="first_air_date.asc" className="bg-bg-secondary text-white">Release Date (Oldest)</option>
              </>
            )}
          </select>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-6 animate-fade-in">
        {isLoading ? (
          <>
            {Array.from({ length: 24 }, (_, index) => index + 1).map((n) => (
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
      {!isLoading && data && data.total_pages > 1 && (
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
      {!isLoading && results.length === 0 && (
        <div className="text-center py-20">
          <h3 className="text-2xl font-bold text-zinc-500 mb-2">No results found</h3>
          <p className="text-zinc-400">Try changing your sort criteria or check back later.</p>
        </div>
      )}
    </div>
  );
}
