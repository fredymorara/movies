import { getTVOnTheAir, getTVSeasonDetails, getTVShowBasic } from './tmdb';
import type { TVShowDetails } from './tmdb-types';

export interface TVCalendarEntry {
  id: number;
  name: string;
  posterPath: string | null;
  overview: string;
  seasonNumber: number;
  episodeNumber: number;
  episodeName: string;
  airDate: string;
}

const DAY_IN_MS = 24 * 60 * 60 * 1000;

function toDateKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

function isWithinWindow(date: string | null, start: Date, end: Date) {
  if (!date) return false;
  const parsed = new Date(`${date}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed >= start && parsed <= end;
}

function latestSeason(show: TVShowDetails) {
  return show.seasons
    .filter((season) => season.season_number > 0)
    .sort((a, b) => b.season_number - a.season_number)[0];
}

export async function getTVCalendar(days = 14): Promise<TVCalendarEntry[]> {
  const start = new Date();
  start.setUTCHours(0, 0, 0, 0);
  const end = new Date(start.getTime() + (days - 1) * DAY_IN_MS);
  let onTheAir;
  try {
    onTheAir = await getTVOnTheAir();
  } catch (error) {
    console.error('TV calendar: failed to load on_the_air', error);
    return [];
  }

  const shows = onTheAir.results.slice(0, 16);
  const entries = await Promise.all(
    shows.map(async (candidate) => {
      try {
        const show = await getTVShowBasic(candidate.id);
        const season = latestSeason(show);
        if (!season) return [];

        const seasonDetails = await getTVSeasonDetails(show.id, season.season_number);
        return seasonDetails.episodes
          .filter((episode) => isWithinWindow(episode.air_date, start, end))
          .map((episode) => ({
            id: show.id,
            name: show.name,
            posterPath: show.poster_path,
            overview: show.overview,
            seasonNumber: episode.season_number,
            episodeNumber: episode.episode_number,
            episodeName: episode.name,
            airDate: episode.air_date as string,
          }));
      } catch (error) {
        console.error(`TV calendar: failed to load ${candidate.id}`, error);
        return [];
      }
    }),
  );

  return entries
    .flat()
    .sort((a, b) => {
      const dateOrder = a.airDate.localeCompare(b.airDate);
      return dateOrder || a.name.localeCompare(b.name);
    })
    .filter((entry, index, all) =>
      all.findIndex((candidate) =>
        candidate.id === entry.id &&
        candidate.seasonNumber === entry.seasonNumber &&
        candidate.episodeNumber === entry.episodeNumber
      ) === index,
    )
    .slice(0, 80);
}

export function getCalendarDateKeys(days = 14) {
  const start = new Date();
  start.setUTCHours(0, 0, 0, 0);
  return Array.from({ length: days }, (_, index) =>
    toDateKey(new Date(start.getTime() + index * DAY_IN_MS)),
  );
}
