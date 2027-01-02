import { cache } from 'react';
import type {
  TMDBPaginatedResponse,
  Movie,
  TVShow,
  MediaItem,
  MovieDetails,
  TVShowDetails,
  SeasonDetails,
  Genre,
  TMDBCollection,
  TMDBListResponse,
  TMDBImagesResponse,
} from './tmdb-types';
import { filterDiscoverable, releasedDiscoverParams } from './content-filter';

const BASE_URL = 'https://api.themoviedb.org/3';
const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p';

// ---------------------------------------------------------------------------
// Core fetch helper
// ---------------------------------------------------------------------------
export async function tmdbFetch<T>(
  endpoint: string,
  params?: Record<string, string>,
  revalidateSeconds: number | false = 21600
): Promise<T> {
  const url = new URL(`${BASE_URL}${endpoint}`);
  if (params) {
    Object.entries(params).forEach(([key, value]) =>
      url.searchParams.append(key, value)
    );
  }
  url.searchParams.append('language', 'en-US');

  const fetchOptions: RequestInit & { next?: { revalidate: number } } = {
    headers: {
      Authorization: `Bearer ${process.env.TMDB_API_KEY}`,
      'Content-Type': 'application/json',
    },
    ...(revalidateSeconds === false || revalidateSeconds === 0
      ? { cache: 'no-store' }
      : { next: { revalidate: revalidateSeconds } }),
  };

  const res = await fetch(url.toString(), fetchOptions);

  if (!res.ok) {
    throw new Error(`TMDB API error: ${res.status} ${res.statusText}`);
  }

  return res.json();
}

// ---------------------------------------------------------------------------
// Image URL helpers
// ---------------------------------------------------------------------------
export function getImageUrl(
  path: string | null,
  size: string = 'w500'
): string {
  if (!path) return '/no-image.svg';
  if (path.startsWith('http')) return path;
  return `${IMAGE_BASE_URL}/${size}${path}`;
}

export function getBackdropUrl(
  path: string | null,
  size: string = 'w1280'
): string {
  if (!path) return '';
  if (path.startsWith('http')) return path;
  return `${IMAGE_BASE_URL}/${size}${path}`;
}

// ---------------------------------------------------------------------------
// API functions
// ---------------------------------------------------------------------------

/** Get trending movies, TV shows, or both. */
export async function getTrending(
  mediaType: 'all' | 'movie' | 'tv' = 'all',
  timeWindow: 'day' | 'week' = 'day'
): Promise<TMDBPaginatedResponse<MediaItem>> {
  return tmdbFetch<TMDBPaginatedResponse<MediaItem>>(
    `/trending/${mediaType}/${timeWindow}`
  );
}

/** Get popular movies or TV shows. */
export async function getPopular(
  mediaType: 'movie' | 'tv',
  page: number = 1
): Promise<TMDBPaginatedResponse<Movie | TVShow>> {
  return tmdbFetch<TMDBPaginatedResponse<Movie | TVShow>>(
    `/${mediaType}/popular`,
    { page: String(page) }
  );
}

/** Get TV shows with episodes airing soon. */
export async function getTVOnTheAir(
  page: number = 1
): Promise<TMDBPaginatedResponse<TVShow>> {
  return tmdbFetch<TMDBPaginatedResponse<TVShow>>(
    '/tv/on_the_air',
    { page: String(page) },
    43200
  );
}

/** Get a single TV season with its episode air dates. */
export async function getTVSeasonDetails(
  id: number,
  seasonNumber: number
) {
  return tmdbFetch<SeasonDetails>(
    `/tv/${id}/season/${seasonNumber}`,
    undefined,
    false
  );
}

/** Get top-rated movies or TV shows. */
export async function getTopRated(
  mediaType: 'movie' | 'tv',
  page: number = 1
): Promise<TMDBPaginatedResponse<Movie | TVShow>> {
  return tmdbFetch<TMDBPaginatedResponse<Movie | TVShow>>(
    `/${mediaType}/top_rated`,
    { page: String(page) }
  );
}



/** Get trending movies, TV shows, or both, filtered to released discoverable items. */
export async function getTrendingFiltered(
  mediaType: 'all' | 'movie' | 'tv' = 'all',
  timeWindow: 'day' | 'week' = 'day'
): Promise<MediaItem[]> {
  const res = await getTrending(mediaType, timeWindow);
  const fallback = mediaType === 'all' ? undefined : mediaType;
  return filterDiscoverable(res.results, fallback);
}

/** Discover released movies or TV shows with custom TMDB filters. */
export async function discoverMedia(
  mediaType: 'movie' | 'tv',
  params: Record<string, string> = {},
  page: number = 1
): Promise<MediaItem[]> {
  const mergedParams: Record<string, string> = {
    ...releasedDiscoverParams(mediaType),
    ...params,
    page: String(page),
  };
  const res = await tmdbFetch<TMDBPaginatedResponse<MediaItem>>(
    `/discover/${mediaType}`,
    mergedParams,
    false
  );
  return filterDiscoverable(res.results, mediaType);
}

/** Get movies currently playing in US theaters, filtered to released items. */
export async function getNowPlayingMovies(page: number = 1): Promise<MediaItem[]> {
  const res = await tmdbFetch<TMDBPaginatedResponse<MediaItem>>(
    '/movie/now_playing',
    { page: String(page), region: 'US' }
  );
  return filterDiscoverable(res.results, 'movie');
}

/** Get a TMDB franchise collection for backdrop artwork. */
export async function getCollection(id: number): Promise<TMDBCollection> {
  return tmdbFetch<TMDBCollection>(`/collection/${id}`, undefined, 86400);
}

/** Get all entries from a public TMDB list, including its movie and TV entries. */
export async function getTMDBListItems(id: number): Promise<MediaItem[]> {
  const firstPage = await tmdbFetch<TMDBListResponse>(
    `/list/${id}`,
    { page: '1' },
    86400
  );
  const getItems = (response: TMDBListResponse) => {
    const items = response.items ?? response.results;
    if (!items) {
      throw new Error(`TMDB list ${id} response did not contain an items array`);
    }
    return items;
  };
  const firstItems = getItems(firstPage);
  const totalPages =
    firstPage.total_pages ??
    (firstPage.item_count && firstItems.length > 0
      ? Math.ceil(firstPage.item_count / firstItems.length)
      : 1);
  if (!Number.isInteger(totalPages) || totalPages < 1) {
    throw new Error(`TMDB list ${id} returned an invalid page count`);
  }
  const remainingPages = await Promise.all(
    Array.from({ length: totalPages - 1 }, (_, index) =>
      tmdbFetch<TMDBListResponse>(
        `/list/${id}`,
        { page: String(index + 2) },
        86400
      )
    )
  );
  return [
    ...firstItems,
    ...remainingPages.flatMap(getItems),
  ];
}

/** Get the best English title logo path for a movie or TV show. */
export async function getTitleLogo(
  mediaType: 'movie' | 'tv',
  id: number,
  revalidateSeconds: number | false = false
): Promise<string | null> {
  try {
    const res = await tmdbFetch<TMDBImagesResponse>(
      `/${mediaType}/${id}/images`,
      { include_image_language: 'en,null' },
      revalidateSeconds
    );
    if (!res.logos || res.logos.length === 0) return null;

    const sorted = [...res.logos].sort((a, b) => {
      const aEn = a.iso_639_1 === 'en' ? 1 : 0;
      const bEn = b.iso_639_1 === 'en' ? 1 : 0;
      if (aEn !== bEn) return bEn - aEn;
      if (b.vote_average !== a.vote_average) return b.vote_average - a.vote_average;
      return (b.width || 0) - (a.width || 0);
    });

    return sorted[0]?.file_path ?? null;
  } catch {
    return null;
  }
}

/** Get full movie details with credits, videos, recommendations, and release dates. */
export const getMovieDetails = cache(async (id: number): Promise<MovieDetails> => {
  const movie = await tmdbFetch<MovieDetails>(
    `/movie/${id}`,
    { append_to_response: 'credits,videos,recommendations,release_dates' },
    false
  );
  if (movie.recommendations?.results) {
    movie.recommendations.results = filterDiscoverable(
      movie.recommendations.results,
      'movie'
    );
  }
  return movie;
});

/** Get full TV show details with credits, videos, and recommendations. */
export const getTVDetails = cache(async (id: number): Promise<TVShowDetails> => {
  const tvShow = await tmdbFetch<TVShowDetails>(
    `/tv/${id}`,
    { append_to_response: 'credits,videos,recommendations' },
    false
  );
  if (tvShow.recommendations?.results) {
    tvShow.recommendations.results = filterDiscoverable(
      tvShow.recommendations.results,
      'tv'
    );
  }
  return tvShow;
});

/** Get basic TV show details without extra appended payloads. */
export async function getTVShowBasic(id: number): Promise<TVShowDetails> {
  return tmdbFetch<TVShowDetails>(`/tv/${id}`, undefined, 86400);
}

/** Get the official TMDB genre list for movies or TV shows. */
export async function getGenres(
  mediaType: 'movie' | 'tv'
): Promise<{ genres: Genre[] }> {
  return tmdbFetch<{ genres: Genre[] }>(`/genre/${mediaType}/list`, undefined, 604800);
}
