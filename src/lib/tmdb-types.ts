export interface MediaItem {
  id: number;
  title?: string;
  name?: string;
  poster_path: string | null;
  backdrop_path: string | null;
  overview: string;
  vote_average: number;
  release_date?: string;
  first_air_date?: string;
  genre_ids?: number[];
  media_type?: 'movie' | 'tv' | 'person';
}

export interface Genre {
  id: number;
  name: string;
}

export interface MovieDetail {
  id: number;
  title: string;
  tagline: string | null;
  poster_path: string | null;
  backdrop_path: string | null;
  overview: string;
  vote_average: number;
  release_date: string;
  runtime: number | null;
  genres: Genre[];
  status: string;
  budget: number;
  revenue: number;
  imdb_id: string | null;
  credits?: { cast: CastMember[]; crew: CrewMember[] };
  videos?: { results: Video[] };
  similar?: { results: MediaItem[] };
  recommendations?: { results: MediaItem[] };
}

export interface TVDetail {
  id: number;
  name: string;
  tagline: string | null;
  poster_path: string | null;
  backdrop_path: string | null;
  overview: string;
  vote_average: number;
  first_air_date: string;
  genres: Genre[];
  status: string;
  number_of_seasons: number;
  number_of_episodes: number;
  episode_run_time: number[];
  seasons: Season[];
  created_by: { id: number; name: string }[];
  networks: { id: number; name: string; logo_path: string | null }[];
  credits?: { cast: CastMember[]; crew: CrewMember[] };
  videos?: { results: Video[] };
  similar?: { results: MediaItem[] };
  recommendations?: { results: MediaItem[] };
}

export interface CastMember {
  id: number;
  name: string;
  character: string;
  profile_path: string | null;
  order: number;
}

export interface CrewMember {
  id: number;
  name: string;
  job: string;
  department: string;
  profile_path: string | null;
}

export interface Video {
  id: string;
  key: string;
  name: string;
  site: string;
  type: string;
}

export interface Season {
  id: number;
  name: string;
  season_number: number;
  episode_count: number;
  air_date: string | null;
  poster_path: string | null;
  overview: string;
}

export interface Episode {
  id: number;
  name: string;
  overview: string;
  episode_number: number;
  still_path: string | null;
  air_date: string | null;
  runtime: number | null;
  vote_average: number;
  season_number: number;
}

export interface SeasonDetail {
  id: number;
  name: string;
  season_number: number;
  episodes: Episode[];
  air_date: string | null;
  poster_path: string | null;
  overview: string;
}

export interface TMDBPaginatedResponse<T> {
  page: number;
  total_pages: number;
  total_results: number;
  results: T[];
}

export type Movie = MediaItem;
export type TVShow = MediaItem;
export type MovieDetails = MovieDetail;
export type TVShowDetails = TVDetail;
export type SeasonDetails = SeasonDetail;
export type SearchResult = TMDBPaginatedResponse<MediaItem>;

export interface WatchProgress {
  id: number;
  title: string;
  posterPath: string | null;
  backdropPath?: string | null;
  mediaType: 'movie' | 'tv';
  progress: number; // 0-100
  timestamp?: number; // precise seconds
  duration?: number; // total seconds
  season?: number;
  episode?: number;
  episodeTitle?: string;
  lastWatched: string;
}
