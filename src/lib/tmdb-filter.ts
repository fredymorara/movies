import type { ReleaseDatesResult } from './tmdb-types';

/**
 * Checks if a movie has been released digitally (type 4) or physically (type 5)
 * in the US (or globally if no US specific dates) using bundled release_dates.
 */
export function isMovieAvailableToStream(
  releaseDates?: { results?: ReleaseDatesResult[] }
): boolean {
  if (!releaseDates?.results) return true;

  const targetCountry = releaseDates.results.find((r) => r.iso_3166_1 === 'US');
  const dateGroupsToCheck = targetCountry ? [targetCountry] : releaseDates.results;
  const now = new Date();

  return dateGroupsToCheck.some((group) =>
    group.release_dates.some(
      (dateObj) => [4, 5, 6].includes(dateObj.type) && new Date(dateObj.release_date) <= now
    )
  );
}
