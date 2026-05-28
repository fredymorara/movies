'use client';

import { useQuery, useInfiniteQuery } from '@tanstack/react-query';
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
  const url = new URL(`/api/tmdb${path}`, window.location.origin);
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

export function useTrending(
  mediaType: 'all' | 'movie' | 'tv' = 'all',
  timeWindow: 'day' | 'week' = 'day'
) {
  return useQuery<TMDBPaginatedResponse<MediaItem>>({
    queryKey: ['trending', mediaType, timeWindow],
    queryFn: () =>
      fetchFromAPI(`/trending/${mediaType}/${timeWindow}`),
  });
}

export function usePopular(mediaType: 'movie' | 'tv') {
  return useQuery<TMDBPaginatedResponse<Movie | TVShow>>({
    queryKey: ['popular', mediaType],
    queryFn: () => fetchFromAPI(`/${mediaType}/popular`),
  });
}

export function useTopRated(mediaType: 'movie' | 'tv') {
  return useQuery<TMDBPaginatedResponse<Movie | TVShow>>({
    queryKey: ['topRated', mediaType],
    queryFn: () => fetchFromAPI(`/${mediaType}/top_rated`),
  });
}

export function useSearchMulti(query: string, page: number = 1) {
  return useQuery<TMDBPaginatedResponse<MediaItem>>({
    queryKey: ['search', query, page],
    queryFn: () =>
      fetchFromAPI('/search/multi', {
        query,
        page: String(page),
      }),
    enabled: query.length > 0,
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

export function useDiscoverInfinite(
  mediaType: 'movie' | 'tv',
  genreId: number,
  sortBy: string = 'popularity.desc'
) {
  return useInfiniteQuery<TMDBPaginatedResponse<Movie | TVShow>>({
    queryKey: ['discover', mediaType, genreId, sortBy],
    queryFn: ({ pageParam }) => {
      const params: Record<string, string> = {
        sort_by: sortBy,
        page: String(pageParam),
      };
      if (genreId > 0) {
        params.with_genres = String(genreId);
      }
      return fetchFromAPI(`/discover/${mediaType}`, params);
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage) =>
      lastPage.page < lastPage.total_pages ? lastPage.page + 1 : undefined,
  });
}
