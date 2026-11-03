'use client';

import { useQuery } from '@tanstack/react-query';
import type {
  TMDBPaginatedResponse,
  Movie,
  TVShow,
  MediaItem,
  MovieDetails,
  TVShowDetails,
  SeasonDetails,
  Genre,
} from '@/lib/tmdb-types';

// ---------------------------------------------------------------------------
// Fetch helper — calls our /api/tmdb proxy instead of TMDB directly
// ---------------------------------------------------------------------------
async function fetchFromAPI<T>(
  path: string,
  params?: Record<string, string>
): Promise<T> {
  const url = new URL(`/api/tmdb${path}`, globalThis.window.location.origin);
  if (params) {
    Object.entries(params).forEach(([key, value]) =>
      url.searchParams.append(key, value)
    );
  }
  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

// ---------------------------------------------------------------------------
// Hooks
// ---------------------------------------------------------------------------




export function useSearchMulti(query: string, page: number = 1, isEnabled: boolean = true) {
  return useQuery<TMDBPaginatedResponse<MediaItem>>({
    queryKey: ['search', query, page],
    queryFn: () =>
      fetchFromAPI('/search/multi', {
        query,
        page: String(page),
      }),
    enabled: query.length > 0 && isEnabled,
  });
}

export function useMovieDetails(id: number) {
  return useQuery<MovieDetails>({
    queryKey: ['movie', id],
    queryFn: () =>
      fetchFromAPI(`/movie/${id}`, {
        append_to_response: 'credits,videos,similar,recommendations',
      }),
    enabled: id > 0,
  });
}

export function useTVDetails(id: number) {
  return useQuery<TVShowDetails>({
    queryKey: ['tv', id],
    queryFn: () =>
      fetchFromAPI(`/tv/${id}`, {
        append_to_response: 'credits,videos,similar,recommendations',
      }),
    enabled: id > 0,
  });
}

export function useTVSeasonDetails(
  tvId: number,
  seasonNumber: number | undefined
) {
  return useQuery<SeasonDetails>({
    queryKey: ['tvSeason', tvId, seasonNumber],
    queryFn: () => fetchFromAPI(`/tv/${tvId}/season/${seasonNumber}`),
    enabled: seasonNumber !== undefined && tvId > 0,
  });
}

export function useGenres(mediaType: 'movie' | 'tv') {
  return useQuery<{ genres: Genre[] }>({
    queryKey: ['genres', mediaType],
    queryFn: () => fetchFromAPI(`/genre/${mediaType}/list`),
  });
}

export function useDiscoverPaginated(
  mediaType: 'movie' | 'tv',
  genreId: number,
  page: number = 1,
  sortBy: string = 'popularity.desc'
) {
  return useQuery<TMDBPaginatedResponse<Movie | TVShow>>({
    queryKey: ['discover', mediaType, genreId, page, sortBy],
    queryFn: async () => {
      const resultsPerGridPage = 60;
      const tmdbPageSize = 20;
      const firstTMDBPage = (page - 1) * (resultsPerGridPage / tmdbPageSize) + 1;
      const params: Record<string, string> = {
        sort_by: sortBy,
      };
      if (genreId > 0) {
        params.with_genres = String(genreId);
      }

      const pages = await Promise.all(
        Array.from({ length: resultsPerGridPage / tmdbPageSize }, (_, index) =>
          firstTMDBPage + index <= 500
            ? fetchFromAPI<TMDBPaginatedResponse<Movie | TVShow>>(
                `/discover/${mediaType}`,
                { ...params, page: String(firstTMDBPage + index) },
              )
            : Promise.resolve({
                page: firstTMDBPage + index,
                total_pages: 0,
                total_results: 0,
                results: [],
              }),
        ),
      );

      const totalResults = pages[0]?.total_results ?? 0;
      return {
        page,
        total_pages: Math.ceil(totalResults / resultsPerGridPage),
        total_results: totalResults,
        results: pages.flatMap((result) => result.results).slice(0, resultsPerGridPage),
      };
    },
  });
}
