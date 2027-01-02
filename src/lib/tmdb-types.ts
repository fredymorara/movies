export interface MediaItem {
  id: number;
  title?: string;
  name?: string;
  original_name?: string;
  original_title?: string;
  poster_path: string | null;
  backdrop_path: string | null;
  overview: string;
  vote_average: number;
  vote_count?: number;
  popularity?: number;
  release_date?: string;
  first_air_date?: string;
  genre_ids?: number[];
  media_type?: 'movie' | 'tv' | 'person';
  original_language?: string;
}

export interface Genre {
  id: number;
  name: string;
}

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

interface MovieDetail {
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
  release_dates?: { results: ReleaseDatesResult[] };
}

interface TVDetail {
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
  next_episode_to_air: NextEpisode | null;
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
  release_dates?: { results: ReleaseDatesResult[] };
}

export interface NextEpisode {
  id: number;
  name: string;
  air_date: string | null;
  episode_number: number;
  season_number: number;
  overview: string;
}

interface CastMember {
  id: number;
  name: string;
  character: string;
  profile_path: string | null;
  order: number;
}

interface CrewMember {
  id: number;
  name: string;
  job: string;
  department: string;
  profile_path: string | null;
}

interface Video {
  id: string;
  key: string;
  name: string;
  site: string;
  type: string;
}

interface Season {
  id: number;
  name: string;
  season_number: number;
  episode_count: number;
  air_date: string | null;
  poster_path: string | null;
  overview: string;
}

interface Episode {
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

interface SeasonDetail {
  id: number;
  name: string;
  season_number: number;
  episodes: Episode[];
  air_date: string | null;
  poster_path: string | null;
  overview: string;
}

export interface TMDBCollection {
  id: number;
  name: string;
  overview?: string;
  poster_path: string | null;
  backdrop_path: string | null;
  parts?: Movie[];
}

export interface TMDBListResponse {
  id: number | string;
  name: string;
  items?: MediaItem[];
  results?: MediaItem[];
  item_count?: number;
  page?: number;
  total_pages?: number;
  total_results?: number;
}

export interface TMDBLogo {
  file_path: string;
  iso_639_1: string | null;
  vote_average: number;
  vote_count?: number;
  width: number;
  height: number;
}

export interface TMDBImagesResponse {
  id: number;
  logos: TMDBLogo[];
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
