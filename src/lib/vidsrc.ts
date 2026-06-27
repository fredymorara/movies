export const VIDSRC_BASE_URL = 'https://vidsrc.to';

export interface VidsrcItem {
  imdb_id?: string;
  tmdb_id?: string;
  title?: string;
  quality?: string;
  embed_url?: string;
  type?: string;
}

export interface VidsrcResponse {
  status?: number;
  result?: {
    items?: VidsrcItem[];
  } | VidsrcItem[]; // handling different possible formats
}

/**
 * Fetch list of items from vidsrc API.
 */
async function fetchVidsrcAPI(endpoint: string): Promise<VidsrcItem[]> {
  try {
    const response = await fetch(`${VIDSRC_BASE_URL}${endpoint}`, {
      next: { revalidate: 3600 } // cache for 1 hour
    });
    
    if (!response.ok) {
      console.error(`Vidsrc API error: ${response.status} ${response.statusText}`);
      return [];
    }

    const data = await response.json();
    
    // Defensive parsing: could be an array or an object with result/items
    if (Array.isArray(data)) {
      return data;
    } else if (data && data.result) {
      if (Array.isArray(data.result)) {
        return data.result;
      } else if (Array.isArray(data.result.items)) {
        return data.result.items;
      }
    }
    
    return [];
  } catch (error) {
    console.error('Failed to fetch from Vidsrc:', error);
    return [];
  }
}

export async function getVidsrcMovies(type: 'new' | 'add', page?: number): Promise<VidsrcItem[]> {
  const endpoint = page && page > 1 ? `/vapi/movie/${type}/${page}` : `/vapi/movie/${type}`;
  return fetchVidsrcAPI(endpoint);
}

export async function getVidsrcTv(type: 'new' | 'add', page?: number): Promise<VidsrcItem[]> {
  const endpoint = page && page > 1 ? `/vapi/tv/${type}/${page}` : `/vapi/tv/${type}`;
  return fetchVidsrcAPI(endpoint);
}

export async function getVidsrcLatestEpisodes(page?: number): Promise<VidsrcItem[]> {
  const endpoint = page && page > 1 ? `/vapi/episode/latest/${page}` : `/vapi/episode/latest`;
  return fetchVidsrcAPI(endpoint);
}
