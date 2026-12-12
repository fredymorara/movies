'use client';

import { useState, useEffect } from 'react';
import type {
  TMDBPaginatedResponse,
  Movie,
  TVShow,
  MediaItem,
  SeasonDetails,
  Genre,
} from '@/lib/tmdb-types';

const CACHE_TTL_MS = 5 * 60 * 1000;
const responseCache = new Map<string, { data: unknown; expiresAt: number }>();

async function fetchFromAPI<T>(
  path: string,
  params?: Record<string, string>,
  signal?: AbortSignal
): Promise<T> {
  const url = new URL(`/api/tmdb${path}`, globalThis.window.location.origin);
  if (params) {
    Object.entries(params).forEach(([key, value]) =>
      url.searchParams.append(key, value)
    );
  }
  const res = await fetch(url.toString(), { signal });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

function getCachedValue<T>(cacheKey: string): T | undefined {
  const cached = responseCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data as T;
  }
  return undefined;
}

function useCachedFetch<T>(
  cacheKey: string,
  fetcher: (signal: AbortSignal) => Promise<T>,
  enabled: boolean = true
) {
  const [state, setState] = useState<{ key: string; data: T } | null>(null);
  const [settledKey, setSettledKey] = useState<string | null>(null);

  const cached = enabled ? getCachedValue<T>(cacheKey) : undefined;
  const data = cached ?? (state?.key === cacheKey ? state.data : undefined);
  const isLoading = enabled && data === undefined && settledKey !== cacheKey;

  useEffect(() => {
    if (!enabled || getCachedValue<T>(cacheKey) !== undefined) {
      return;
    }

    const controller = new AbortController();

    fetcher(controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) {
          responseCache.set(cacheKey, {
            data: result,
            expiresAt: Date.now() + CACHE_TTL_MS,
          });
          setState({ key: cacheKey, data: result });
          setSettledKey(cacheKey);
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          console.error('TMDB fetch failed:', err);
          setSettledKey(cacheKey);
        }
      });

    return () => controller.abort();
    // cacheKey uniquely identifies the fetcher parameters
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cacheKey, enabled]);

  return { data, isLoading };
}

export function useSearchMulti(
  query: string,
  page: number = 1,
  isEnabled: boolean = true
) {
  const trimmed = query.trim();
  return useCachedFetch<TMDBPaginatedResponse<MediaItem>>(
    `search:${trimmed}:${page}`,
    (signal) =>
      fetchFromAPI(
        '/search/multi',
        { query: trimmed, page: String(page) },
        signal
      ),
    trimmed.length > 0 && isEnabled
  );
}

export function useTVSeasonDetails(
  tvId: number,
  seasonNumber: number | undefined
) {
  return useCachedFetch<SeasonDetails>(
    `tvSeason:${tvId}:${seasonNumber}`,
    (signal) =>
      fetchFromAPI(`/tv/${tvId}/season/${seasonNumber}`, undefined, signal),
    seasonNumber !== undefined && tvId > 0
  );
}

export function useGenres(mediaType: 'movie' | 'tv') {
  return useCachedFetch<{ genres: Genre[] }>(
    `genres:${mediaType}`,
    (signal) => fetchFromAPI(`/genre/${mediaType}/list`, undefined, signal)
  );
}

export function useDiscoverPaginated(
  mediaType: 'movie' | 'tv',
  genreId: number,
  page: number = 1,
  sortBy: string = 'popularity.desc'
) {
  return useCachedFetch<TMDBPaginatedResponse<Movie | TVShow>>(
    `discover:${mediaType}:${genreId}:${page}:${sortBy}`,
    async (signal) => {
      const resultsPerGridPage = 40;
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
                signal
              )
            : Promise.resolve({
                page: firstTMDBPage + index,
                total_pages: 0,
                total_results: 0,
                results: [],
              })
        )
      );

      const totalResults = pages[0]?.total_results ?? 0;
      return {
        page,
        total_pages: Math.ceil(totalResults / resultsPerGridPage),
        total_results: totalResults,
        results: pages.flatMap((result) => result.results).slice(0, resultsPerGridPage),
      };
    }
  );
}
