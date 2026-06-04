const BASE_URL = 'https://api.themoviedb.org/3';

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
 * 
 * Release Type integers:
 * 1. Premiere
 * 2. Theatrical (limited)
 * 3. Theatrical
 * 4. Digital (PVOD, streaming)
 * 5. Physical (Blu-ray, DVD)
 * 6. TV
 */
export async function checkMovieIsAvailableToStream(movieId: number): Promise<boolean> {
  try {
    // If running in browser, proxy through our API. If server, hit TMDB directly.
    const isClient = typeof window !== 'undefined';
    let url = '';
    let headers: Record<string, string> = {};

    if (isClient) {
      url = `/api/tmdb/movie/${movieId}/release_dates`;
    } else {
      url = `${BASE_URL}/movie/${movieId}/release_dates?language=en-US`;
      headers = {
        Authorization: `Bearer ${process.env.TMDB_API_KEY}`,
        'Content-Type': 'application/json',
      };
    }

    const res = await fetch(url, { headers, next: { revalidate: 3600 } });
    if (!res.ok) return true; // If API fails, default to showing the movie to prevent breaking

    const data: ReleaseDatesResponse = await res.json();
    if (!data || !data.results) return true;

    // First try to find US release dates
    let targetCountry = data.results.find((r) => r.iso_3166_1 === 'US');
    
    // If no US dates, check all countries
    const dateGroupsToCheck = targetCountry ? [targetCountry] : data.results;

    const now = new Date();

    for (const group of dateGroupsToCheck) {
      for (const dateObj of group.release_dates) {
        // We look for Type 4 (Digital) or Type 5 (Physical) or Type 6 (TV)
        if ([4, 5, 6].includes(dateObj.type)) {
          const releaseDate = new Date(dateObj.release_date);
          if (releaseDate <= now) {
            return true; // Available to stream
          }
        }
      }
    }

    // If we only found theatrical release dates or dates in the future
    return false;
  } catch (error) {
    console.error('Error checking release dates:', error);
    return true; // Fallback to allowing access
  }
}
