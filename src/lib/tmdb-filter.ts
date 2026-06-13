import { tmdbFetch } from './tmdb';

export interface ReleaseDate {
  certification: string;
  descriptors: string[];
  iso_639_1: string;
  note: string;
  release_date: string;
  type: number;
}

export interface ReleaseDatesResult {
  iso_3166_1: string;
  release_dates: ReleaseDate[];
}

export interface ReleaseDatesResponse {
  id: number;
  results: ReleaseDatesResult[];
}

/**
 * Checks if a movie has been released digitally (type 4) or physically (type 5)
 * in the US (or globally if no US specific dates).
 */
export async function checkMovieIsAvailableToStream(movieId: number): Promise<boolean> {
  try {
    const isClient = globalThis.window !== undefined;
    let data: ReleaseDatesResponse;

    if (isClient) {
      const res = await fetch(`/api/tmdb/movie/${movieId}/release_dates`);
      if (!res.ok) return true;
      data = await res.json();
    } else {
      data = await tmdbFetch<ReleaseDatesResponse>(`/movie/${movieId}/release_dates`);
    }
    if (!data?.results) return true;

    // First try to find US release dates
    const targetCountry = data.results.find((r) => r.iso_3166_1 === 'US');
    
    // If no US dates, check all countries
    const dateGroupsToCheck = targetCountry ? [targetCountry] : data.results;

    const now = new Date();

    return dateGroupsToCheck.some((group) =>
      group.release_dates.some(
        (dateObj) => [4, 5, 6].includes(dateObj.type) && new Date(dateObj.release_date) <= now
      )
    );
  } catch (error) {
    console.error('Error checking release dates:', error);
    return true; // Fallback to allowing access
  }
}
