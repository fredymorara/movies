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
  return tmdbFetch<TMDBPaginatedResponse<TVShow>>('/tv/on_the_air', {
    page: String(page),
  });
}

/** Get a single TV season with its episode air dates. */
export async function getTVSeasonDetails(
  id: number,
  seasonNumber: number
) {
  return tmdbFetch<SeasonDetails>(
    `/tv/${id}/season/${seasonNumber}`,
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



/** Get full movie details with credits, videos, recommendations, and release dates. */
export async function getMovieDetails(id: number): Promise<MovieDetails> {
  return tmdbFetch<MovieDetails>(`/movie/${id}`, {
    append_to_response: 'credits,videos,recommendations,release_dates',
  });
}

/** Get full TV show details with credits, videos, and recommendations. */
export async function getTVDetails(id: number): Promise<TVShowDetails> {
  return tmdbFetch<TVShowDetails>(`/tv/${id}`, {
    append_to_response: 'credits,videos,recommendations',
  });
}

/** Get basic TV show details without extra appended payloads. */
export async function getTVShowBasic(id: number): Promise<TVShowDetails> {
  return tmdbFetch<TVShowDetails>(`/tv/${id}`);
}

/** Get the official TMDB genre list for movies or TV shows. */
export async function getGenres(
  mediaType: 'movie' | 'tv'
): Promise<{ genres: Genre[] }> {
  return tmdbFetch<{ genres: Genre[] }>(`/genre/${mediaType}/list`);
}
