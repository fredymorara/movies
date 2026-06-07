import type {
  TMDBPaginatedResponse,
  Movie,
  TVShow,
  MediaItem,
  MovieDetails,
  TVShowDetails,
  SeasonDetails,
  Genre,
} from './tmdb-types';

const BASE_URL = 'https://api.themoviedb.org/3';
const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p';

// ---------------------------------------------------------------------------
// Core fetch helper
// ---------------------------------------------------------------------------
export async function tmdbFetch<T>(
  endpoint: string,
  params?: Record<string, string>
): Promise<T> {
  const url = new URL(`${BASE_URL}${endpoint}`);
  if (params) {
    Object.entries(params).forEach(([key, value]) =>
      url.searchParams.append(key, value)
    );
  }
  url.searchParams.append('language', 'en-US');

  const res = await fetch(url.toString(), {
    headers: {
      Authorization: `Bearer ${process.env.TMDB_API_KEY}`,
      'Content-Type': 'application/json',
    },
    next: { revalidate: 3600 }, // Cache for 1 hour
  });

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
  return `${IMAGE_BASE_URL}/${size}${path}`;
}

export function getBackdropUrl(
  path: string | null,
  size: string = 'w1280'
): string {
  if (!path) return '';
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

/** Multi-search across movies, TV shows, and people. */
export async function searchMulti(
  query: string,
  page: number = 1
): Promise<TMDBPaginatedResponse<MediaItem>> {
  return tmdbFetch<TMDBPaginatedResponse<MediaItem>>('/search/multi', {
    query,
    page: String(page),
  });
}

/** Get full movie details with credits, videos, similar, and recommendations. */
export async function getMovieDetails(id: number): Promise<MovieDetails> {
  return tmdbFetch<MovieDetails>(`/movie/${id}`, {
    append_to_response: 'credits,videos,similar,recommendations',
  });
}

/** Get full TV show details with credits, videos, similar, and recommendations. */
export async function getTVDetails(id: number): Promise<TVShowDetails> {
  return tmdbFetch<TVShowDetails>(`/tv/${id}`, {
    append_to_response: 'credits,videos,similar,recommendations',
  });
}

/** Get TV season details including all episodes. */
export async function getTVSeasonDetails(
  tvId: number,
  seasonNumber: number
): Promise<SeasonDetails> {
  return tmdbFetch<SeasonDetails>(`/tv/${tvId}/season/${seasonNumber}`);
}

/** Get genre list for movies or TV. */
export async function getGenres(
  mediaType: 'movie' | 'tv'
): Promise<{ genres: Genre[] }> {
  return tmdbFetch<{ genres: Genre[] }>(`/genre/${mediaType}/list`);
}

/** Discover movies or TV by genre with sorting. */
export async function discoverByGenre(
  mediaType: 'movie' | 'tv',
  genreId: number,
  page: number = 1,
  sortBy: string = 'popularity.desc'
): Promise<TMDBPaginatedResponse<Movie | TVShow>> {
  return tmdbFetch<TMDBPaginatedResponse<Movie | TVShow>>(
    `/discover/${mediaType}`,
    {
      with_genres: String(genreId),
      sort_by: sortBy,
      page: String(page),
    }
  );
}
