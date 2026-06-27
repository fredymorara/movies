export const VIDSRC_RU_BASE_URL = 'https://vidsrc-embed.ru';

export interface VidsrcRuItem {
  imdb_id?: string;
  tmdb_id?: string;
  title?: string;
  quality?: string;
  time_added?: string;
  embed_url?: string;
  embed_url_tmdb?: string;
}

export interface VidsrcRuResponse {
  result?: VidsrcRuItem[];
  pages?: number;
}

/**
 * Fetch list of items from vidsrc-embed.ru API.
 */
async function fetchVidsrcRuAPI(endpoint: string): Promise<VidsrcRuItem[]> {
  try {
    const response = await fetch(`${VIDSRC_RU_BASE_URL}${endpoint}`, {
      next: { revalidate: 3600 } // cache for 1 hour
    });
    
    if (!response.ok) {
      console.error(`Vidsrc.ru API error: ${response.status} ${response.statusText}`);
      return [];
    }

    const data = await response.json();
    
    // Defensive parsing
    if (data && Array.isArray(data.result)) {
      return data.result;
    } else if (Array.isArray(data)) {
      return data;
    }
    
    return [];
  } catch (error) {
    console.error('Failed to fetch from Vidsrc.ru:', error);
    return [];
  }
}

export async function getVidsrcRuLatestMovies(page: number = 1): Promise<VidsrcRuItem[]> {
  const endpoint = `/movies/latest/page-${page}.json`;
  return fetchVidsrcRuAPI(endpoint);
}

export async function getVidsrcRuLatestTvShows(page: number = 1): Promise<VidsrcRuItem[]> {
  const endpoint = `/tvshows/latest/page-${page}.json`;
  return fetchVidsrcRuAPI(endpoint);
}

export async function getVidsrcRuLatestEpisodes(page: number = 1): Promise<VidsrcRuItem[]> {
  const endpoint = `/episodes/latest/page-${page}.json`;
  return fetchVidsrcRuAPI(endpoint);
}
