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

const CACHE_TTL_MS = 30 * 60 * 1000;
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
  isEnabled: boolean = true,
  filter: 'all' | 'movie' | 'tv' = 'all',
  pageSize: number = 20
) {
  const trimmed = query.trim();
  const safePage = Math.max(1, page);
  const safePageSize = Math.max(1, pageSize);

  return useCachedFetch<TMDBPaginatedResponse<MediaItem>>(
    `search:${trimmed}:${filter}:${safePage}:${safePageSize}`,
    async (signal) => {
      const TMDB_PAGE_SIZE = 20;
      const MAX_TMDB_PAGES = 500;
      const MAX_EXTRA_PAGES = 3;

      const fetchSearchPage = async (tmdbPage: number) => {
        const cacheKey = `searchRaw:${trimmed}:${tmdbPage}`;
        const cached = getCachedValue<TMDBPaginatedResponse<MediaItem>>(cacheKey);
        if (cached) return cached;

        const res = await fetchFromAPI<TMDBPaginatedResponse<MediaItem>>(
          '/search/multi',
          { query: trimmed, page: String(tmdbPage) },
          signal
        );
        responseCache.set(cacheKey, {
          data: res,
          expiresAt: Date.now() + CACHE_TTL_MS,
        });
        return res;
      };

      const startIndex = (safePage - 1) * safePageSize;
      const firstTmdbPage = Math.floor(startIndex / TMDB_PAGE_SIZE) + 1;
      const lastTmdbPage = Math.min(
        Math.floor((startIndex + safePageSize - 1) / TMDB_PAGE_SIZE) + 1,
        MAX_TMDB_PAGES
      );
      const offsetInFirst = startIndex % TMDB_PAGE_SIZE;

      const initialPages: number[] = [];
      for (let p = firstTmdbPage; p <= lastTmdbPage; p += 1) {
        initialPages.push(p);
      }

      const responses = await Promise.all(initialPages.map((p) => fetchSearchPage(p)));
      const firstRes = responses[0];
      const maxAvailableTmdbPages = Math.min(firstRes.total_pages || 1, MAX_TMDB_PAGES);

      const seen = new Set<string>();
      const collected: MediaItem[] = [];
      const matchesFilter = (item: MediaItem) => {
        if (item.media_type !== 'movie' && item.media_type !== 'tv') return false;
        if (filter === 'all') return true;
        return item.media_type === filter;
      };

      const pushItems = (items: MediaItem[], startOffset = 0) => {
        for (let i = startOffset; i < items.length; i += 1) {
          const item = items[i];
          if (!matchesFilter(item)) continue;
          const key = `${item.media_type}-${item.id}`;
          if (seen.has(key)) continue;
          seen.add(key);
          collected.push(item);
          if (collected.length >= safePageSize) break;
        }
      };

      responses.forEach((res, idx) => {
        if (collected.length < safePageSize) {
          pushItems(res.results || [], idx === 0 ? offsetInFirst : 0);
        }
      });

      let nextPage = lastTmdbPage + 1;
      let extraFetched = 0;
      while (
        collected.length < safePageSize &&
        nextPage <= maxAvailableTmdbPages &&
        extraFetched < MAX_EXTRA_PAGES
      ) {
        const extraRes = await fetchSearchPage(nextPage);
        pushItems(extraRes.results || []);
        nextPage += 1;
        extraFetched += 1;
      }

      const totalResults = Math.min(firstRes.total_results || 0, 10000);
      const totalPages = Math.max(1, Math.ceil(totalResults / safePageSize));

      return {
        page: safePage,
        total_pages: totalPages,
        total_results: totalResults,
        results: collected.slice(0, safePageSize),
      };
    },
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

async function fetchDiscoverRawPage(
  mediaType: 'movie' | 'tv',
  genreId: number,
  tmdbPage: number,
  sortBy: string,
  signal: AbortSignal
): Promise<TMDBPaginatedResponse<Movie | TVShow>> {
  const safeTmdbPage = Math.min(Math.max(tmdbPage, 1), 500);
  const rawKey = `discoverRaw:${mediaType}:${genreId}:${safeTmdbPage}:${sortBy}`;
  const cached = getCachedValue<TMDBPaginatedResponse<Movie | TVShow>>(rawKey);
  if (cached) return cached;

  const params: Record<string, string> = {
    sort_by: sortBy,
    page: String(safeTmdbPage),
  };
  if (genreId > 0) {
    params.with_genres = String(genreId);
  }

  const res = await fetchFromAPI<TMDBPaginatedResponse<Movie | TVShow>>(
    `/discover/${mediaType}`,
    params,
    signal
  );

  responseCache.set(rawKey, {
    data: res,
    expiresAt: Date.now() + CACHE_TTL_MS,
  });

  return res;
}

export function useDiscoverPaginated(
  mediaType: 'movie' | 'tv',
  genreId: number,
  page: number = 1,
  sortBy: string = 'popularity.desc',
  pageSize: number = 20,
  enabled: boolean = true
) {
  const safePage = Math.max(1, page);
  const safePageSize = Math.max(1, pageSize);

  return useCachedFetch<TMDBPaginatedResponse<Movie | TVShow>>(
    `discover:${mediaType}:${genreId}:${safePage}:${sortBy}:${safePageSize}`,
    async (signal) => {
      const TMDB_PAGE_SIZE = 20;
      const MAX_TMDB_PAGES = 500;

      const startIndex = (safePage - 1) * safePageSize;
      const firstTmdbPage = Math.floor(startIndex / TMDB_PAGE_SIZE) + 1;
      const lastTmdbPage = Math.min(
        Math.floor((startIndex + safePageSize - 1) / TMDB_PAGE_SIZE) + 1,
        MAX_TMDB_PAGES
      );
      const offsetInFirst = startIndex % TMDB_PAGE_SIZE;

      const tmdbPages: number[] = [];
      for (let p = firstTmdbPage; p <= lastTmdbPage; p += 1) {
        tmdbPages.push(p);
      }

      const responses = await Promise.all(
        tmdbPages.map((p) => fetchDiscoverRawPage(mediaType, genreId, p, sortBy, signal))
      );

      const firstRes = responses[0];
      const maxTmdbPages = Math.min(firstRes.total_pages || 1, MAX_TMDB_PAGES);

      const seen = new Set<number>();
      const collected: (Movie | TVShow)[] = [];

      const pushUnique = (items: (Movie | TVShow)[], startOffset = 0) => {
        for (let i = startOffset; i < items.length; i += 1) {
          const item = items[i];
          if (seen.has(item.id)) continue;
          seen.add(item.id);
          collected.push(item);
          if (collected.length >= safePageSize) break;
        }
      };

      responses.forEach((res, idx) => {
        if (collected.length < safePageSize) {
          pushUnique(res.results || [], idx === 0 ? offsetInFirst : 0);
        }
      });

      const nextPage = lastTmdbPage + 1;
      if (collected.length < safePageSize && nextPage <= maxTmdbPages) {
        const extraRes = await fetchDiscoverRawPage(
          mediaType,
          genreId,
          nextPage,
          sortBy,
          signal
        );
        pushUnique(extraRes.results || []);
      }

      const totalResults = Math.min(firstRes.total_results || 0, 10000);
      const totalPages = Math.max(1, Math.ceil(totalResults / safePageSize));

      return {
        page: safePage,
        total_pages: totalPages,
        total_results: totalResults,
        results: collected.slice(0, safePageSize),
      };
    },
    enabled
  );
}
