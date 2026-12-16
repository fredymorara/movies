import type { MediaItem } from './tmdb-types';

type FilterableMedia = Partial<MediaItem> & {
  adult?: boolean;
  genre_ids?: number[];
  genres?: { id: number }[];
  original_language?: string;
  original_name?: string;
};

const BAD_WORDS_REGEX =
  /\b(porn|erotic|xxx|kama sutra|ecchi|hentai|uncensored|softcore|nympho|incest|stepmom|stepbro|milf|sex|lingerie|panties|breasts|boobs|harem|succubus|lust|seduce|seduces|seduction|nudity|nude|latina|sister-in-law|affair)\b/i;

const SAFE_TITLE_WHITELIST = ['sex education', 'the naked gun'];

/** Returns today's UTC date formatted as YYYY-MM-DD. */
export function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Checks whether a movie or TV show has already been released (at least
 * theatrically for movies, or premiered for TV shows).
 */
export function isReleased(
  item: FilterableMedia | null | undefined,
  fallbackType?: 'movie' | 'tv'
): boolean {
  if (!item) return false;

  const mediaType = item.media_type === 'movie' || item.media_type === 'tv'
    ? item.media_type
    : fallbackType;

  const releaseDate =
    mediaType === 'tv'
      ? item.first_air_date
      : mediaType === 'movie'
        ? item.release_date
        : item.release_date || item.first_air_date;

  if (!releaseDate) return false;

  const parsed = Date.parse(`${releaseDate}T00:00:00Z`);
  if (Number.isNaN(parsed)) return false;

  return releaseDate <= todayISO();
}

/** Filters out adult/explicit content while keeping whitelisted titles. */
export function isSafe(item: FilterableMedia | null | undefined): boolean {
  if (!item) return false;
  if (item.adult) return false;

  const textToCheck = `${item.title || ''} ${item.name || ''} ${item.original_name || ''} ${item.overview || ''}`.toLowerCase();

  if (BAD_WORDS_REGEX.test(textToCheck)) {
    const title = (item.title || item.name || '').toLowerCase();
    if (!SAFE_TITLE_WHITELIST.some((safe) => title.includes(safe))) {
      return false;
    }
  }

  return true;
}

/** Checks if an item is English-original. */
export function isEnglish(item: FilterableMedia | null | undefined): boolean {
  return item?.original_language === 'en';
}

/**
 * Sitewide discovery gate: excludes people, unreleased titles, unsafe content,
 * and entries with no poster or backdrop artwork.
 */
export function isDiscoverable(
  item: FilterableMedia | null | undefined,
  fallbackType?: 'movie' | 'tv'
): boolean {
  if (!item) return false;
  if (item.media_type === 'person') return false;
  if (!isSafe(item)) return false;
  if (!isReleased(item, fallbackType)) return false;
  if (!item.poster_path && !item.backdrop_path) return false;
  return true;
}

/** Filters an array of TMDB items down to released, safe, discoverable titles. */
export function filterDiscoverable<T extends FilterableMedia>(
  items: T[] | undefined | null,
  fallbackType?: 'movie' | 'tv'
): T[] {
  if (!items || items.length === 0) return [];
  return items.filter((item) => isDiscoverable(item, fallbackType));
}

/**
 * TMDB /discover query parameters ensuring only released titles (at least in
 * theaters for movies) are returned and pagination counts remain accurate.
 */
export function releasedDiscoverParams(
  type: 'movie' | 'tv'
): Record<string, string> {
  const today = todayISO();
  if (type === 'movie') {
    return {
      'primary_release_date.lte': today,
      with_release_type: '2|3|4|5|6',
    };
  }
  return {
    'first_air_date.lte': today,
  };
}
