import { MediaItem } from './tmdb-types';

export interface AniListMedia {
  id: number;
  idMal?: number;
  title: {
    romaji: string;
    english: string;
    native: string;
  };
  coverImage: {
    extraLarge: string;
    large: string;
  };
  bannerImage: string | null;
  description: string;
  averageScore: number;
  seasonYear: number;
  episodes: number;
  format: string;
  status: string;
  genres: string[];
  nextAiringEpisode?: {
    airingAt: number;
    timeUntilAiring: number;
    episode: number;
  };
  streamingEpisodes?: {
    title: string;
  }[];
  airingSchedule?: {
    pageInfo: {
      total: number;
    };
  };
  recommendations?: {
    nodes: {
      mediaRecommendation: AniListMedia;
    }[];
  };
}

const ANILIST_URL = 'https://graphql.anilist.co';

async function fetchAnilist<T>(query: string, variables: any = {}): Promise<T> {
  const response = await fetch(ANILIST_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      query,
      variables,
    }),
    next: { revalidate: 3600 },
  });

  if (!response.ok) {
    throw new Error(`AniList API error: ${response.statusText}`);
  }

  const data = await response.json();
  if (data.errors) {
    throw new Error(`AniList GraphQL error: ${data.errors[0].message}`);
  }

  return data.data;
}

const MEDIA_FRAGMENT = `
  id
  idMal
  title {
    romaji
    english
    native
  }
  coverImage {
    extraLarge
    large
  }
  bannerImage
  description(asHtml: false)
  averageScore
  seasonYear
  episodes
  format
  status
  genres
  nextAiringEpisode {
    airingAt
    timeUntilAiring
    episode
  }
  streamingEpisodes {
    title
  }
  airingSchedule(notYetAired: false) {
    pageInfo {
      total
    }
  }
  recommendations(sort: RATING_DESC, page: 1, perPage: 12) {
    nodes {
      mediaRecommendation {
        id
        title {
          romaji
          english
          native
        }
        coverImage {
          extraLarge
          large
        }
        bannerImage
        averageScore
        format
        status
      }
    }
  }
`;

export async function getTrendingAnime(perPage: number = 20): Promise<AniListMedia[]> {
  const query = `
    query ($perPage: Int) {
      Page(page: 1, perPage: $perPage) {
        media(type: ANIME, sort: TRENDING_DESC) {
          ${MEDIA_FRAGMENT}
        }
      }
    }
  `;
  const data = await fetchAnilist<any>(query, { perPage });
  return data.Page.media;
}

export async function getPopularAnime(perPage: number = 20): Promise<AniListMedia[]> {
  const query = `
    query ($perPage: Int) {
      Page(page: 1, perPage: $perPage) {
        media(type: ANIME, sort: POPULARITY_DESC) {
          ${MEDIA_FRAGMENT}
        }
      }
    }
  `;
  const data = await fetchAnilist<any>(query, { perPage });
  return data.Page.media;
}

export async function getTopRatedAnime(perPage: number = 20): Promise<AniListMedia[]> {
  const query = `
    query ($perPage: Int) {
      Page(page: 1, perPage: $perPage) {
        media(type: ANIME, sort: SCORE_DESC, isAdult: false) {
          ${MEDIA_FRAGMENT}
        }
      }
    }
  `;
  const data = await fetchAnilist<any>(query, { perPage });
  return data.Page.media;
}

export async function getAnimeDetails(id: number): Promise<AniListMedia> {
  const query = `
    query ($id: Int) {
      Media(id: $id, type: ANIME) {
        ${MEDIA_FRAGMENT}
      }
    }
  `;
  const data = await fetchAnilist<any>(query, { id });
  return data.Media;
}

export async function searchAnime(searchQuery: string, page: number = 1, perPage: number = 20): Promise<{ media: AniListMedia[], pageInfo: { total: number, lastPage: number, hasNextPage: boolean } }> {
  const query = `
    query ($search: String, $page: Int, $perPage: Int) {
      Page(page: $page, perPage: $perPage) {
        pageInfo {
          total
          lastPage
          hasNextPage
        }
        media(type: ANIME, search: $search, sort: [SEARCH_MATCH, POPULARITY_DESC]) {
          ${MEDIA_FRAGMENT}
        }
      }
    }
  `;
  const data = await fetchAnilist<any>(query, { search: searchQuery, page, perPage });
  return {
    media: data.Page.media,
    pageInfo: data.Page.pageInfo
  };
}

export function mapAniListToMediaItem(anime: AniListMedia): MediaItem {
  return {
    id: anime.id,
    title: anime.title.english || anime.title.romaji,
    name: anime.title.english || anime.title.romaji,
    original_name: anime.title.native,
    overview: anime.description?.replace(/<[^>]*>?/gm, ''), // strip html
    poster_path: anime.coverImage.extraLarge || anime.coverImage.large,
    backdrop_path: anime.bannerImage || anime.coverImage.extraLarge,
    vote_average: anime.averageScore ? anime.averageScore / 10 : 0,
    media_type: 'anime',
    first_air_date: anime.seasonYear ? `${anime.seasonYear}-01-01` : undefined,
    genre_ids: [],
    popularity: 0,
    vote_count: 0
  };
}
