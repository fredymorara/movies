import React from 'react';
import { 
  getTrending, 
  getPopular, 
  getTopRated,
  getMovieDetails,
  getTVDetails
} from '@/lib/tmdb';
import { getVidsrcRuLatestMovies, getVidsrcRuLatestTvShows, getVidsrcRuLatestEpisodes, type VidsrcRuItem } from '@/lib/vidsrc-ru';
import { HeroSection } from '@/components/HeroSection';
import { ContentRow } from '@/components/ContentRow';
import { MediaCard } from '@/components/MediaCard';
import { StaggeredGrid } from '@/components/StaggeredGrid';
import { ContinueWatchingRow } from '@/components/ContinueWatchingRow';
import { MediaItem } from '@/lib/tmdb-types';

import type { Metadata } from 'next';

export const metadata: Metadata = {
  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
    },
  },
};

export const revalidate = 3600;

const isStrictlySafeForMainPage = (item: Partial<MediaItem> & { adult?: boolean; genre_ids?: number[]; genres?: { id: number }[]; original_language?: string; original_name?: string }) => {
  if (!item) return false;
  if (item.adult) return false;

  // Keyword filter for adult/ecchi content
  const textToCheck = `${item.title || ''} ${item.name || ''} ${item.original_name || ''} ${item.overview || ''}`.toLowerCase();
  const badWordsRegex = /\b(porn|erotic|xxx|kama sutra|ecchi|hentai|uncensored|softcore|nympho|incest|stepmom|stepbro|milf|sex|lingerie|panties|breasts|boobs|harem|succubus|lust|seduce|seduces|seduction|nudity|nude|latina|sister-in-law|affair)\b/i;
  
  // Extra check for "The Naked Gun" exception if we add naked/nude
  if (badWordsRegex.test(textToCheck)) {
    // Whitelist specific safe titles that might trigger the filter
    const safeTitles = ['sex education', 'the naked gun'];
    const title = (item.title || item.name || '').toLowerCase();
    if (!safeTitles.some(safe => title.includes(safe))) {
      return false;
    }
  }
  
  return true;
};

async function hydrateVidsrcRuItems(vidsrcItems: VidsrcRuItem[], mediaType: 'movie' | 'tv') {
  if (!vidsrcItems || !Array.isArray(vidsrcItems) || vidsrcItems.length === 0) return { results: [] };
  
  // Deduplicate items by tmdb_id to avoid React key collisions
  const uniqueItems = [];
  const seenIds = new Set();
  for (const item of vidsrcItems) {
    const tmdbIdRaw = item.tmdb_id;
    if (tmdbIdRaw && !seenIds.has(tmdbIdRaw)) {
      seenIds.add(tmdbIdRaw);
      uniqueItems.push(item);
    }
  }

  // Try to hydrate up to 35 unique items (to account for filtered adult/no-poster items)
  const hydrated = await Promise.all(
    uniqueItems.slice(0, 35).map(async (item) => {
      try {
        const tmdbIdRaw = item.tmdb_id;
        const tmdbId = Number(tmdbIdRaw);
        if (!tmdbId || isNaN(tmdbId)) return null;

        if (mediaType === 'movie') {
          const details = await getMovieDetails(tmdbId);
          if (!details.poster_path || !isStrictlySafeForMainPage(details)) return null;
          return { ...details, media_type: 'movie' };
        } else {
          const details = await getTVDetails(tmdbId);
          if (!details.poster_path || !isStrictlySafeForMainPage(details)) return null;
          return { ...details, media_type: 'tv' };
        }
      } catch {
        return null; // Ignore errors for individual items
      }
    })
  );
  
  // Return exactly 24 valid items to perfectly fill responsive grids
  return { results: hydrated.filter(Boolean).slice(0, 24) as MediaItem[] };
}

export default async function Home() {
  // Fetch data directly on the server in parallel
  const [
    , // unused trendingDay
    trendingWeek,
    , // unused popularMovies
    popularTv,
    topRatedMovies,
    topRatedTv,
    rawRuMovies,
    rawRuTvShows,
    rawRuEpisodes,
  ] = await Promise.all([
    getTrending('all', 'day'),
    getTrending('all', 'week'),
    getPopular('movie'),
    getPopular('tv'),
    getTopRated('movie'),
    getTopRated('tv'),
    getVidsrcRuLatestMovies().catch(() => []),
    getVidsrcRuLatestTvShows().catch(() => []),
    getVidsrcRuLatestEpisodes().catch(() => []),
  ]);

  // Hydrate Vidsrc.ru Items
  const [
    ruMovies,
    ruTvShows,
    ruEpisodes
  ] = await Promise.all([
    hydrateVidsrcRuItems(rawRuMovies, 'movie'),
    hydrateVidsrcRuItems(rawRuTvShows, 'tv'),
    hydrateVidsrcRuItems(rawRuEpisodes, 'tv'),
  ]);

  // Apply the strict filter to TMDB arrays
  const safeTrendingWeek = trendingWeek?.results?.filter(isStrictlySafeForMainPage) || [];
  const safePopularTv = popularTv?.results?.filter(isStrictlySafeForMainPage) || [];
  const safeTopRatedMovies = topRatedMovies?.results?.filter(isStrictlySafeForMainPage) || [];
  const safeTopRatedTv = topRatedTv?.results?.filter(isStrictlySafeForMainPage) || [];

  // Select hero items entirely from TMDB Trending data
  const heroCandidates = safeTrendingWeek.slice(0, 10);

  const renderMediaCards = (items?: MediaItem[], defaultMediaType?: 'movie' | 'tv') => {
    if (!items) return null;
    return items.map((item, index) => {
      const type = item.media_type || defaultMediaType;
      if (!type || type === 'person') return null;
      
      return (
        <MediaCard
          key={`${type}-${item.id}-${index}`}
          id={item.id}
          title={type === 'movie' ? (item.title || '') : (item.name || '')}
          posterPath={item.poster_path}
          voteAverage={item.vote_average}
          releaseDate={type === 'movie' ? item.release_date : item.first_air_date}
          mediaType={type}
        />
      );
    });
  };

  return (
    <div className="w-full pb-4">
      {/* Hero Section Carousel */}
      {heroCandidates.length > 0 ? (
        <HeroSection items={heroCandidates} />
      ) : null}

      <div className="relative z-20 space-y-8 md:space-y-10">
        {/* Continue Watching */}
        <div className="animate-slide-up mt-4 md:mt-6" style={{ animationDelay: '300ms', animationFillMode: 'both' }}>
          <ContinueWatchingRow />
        </div>

        {/* TMDB Trending This Week */}
        {safeTrendingWeek.length > 0 && (
          <div className="animate-slide-up" style={{ animationDelay: '320ms', animationFillMode: 'both' }}>
            <ContentRow title="Trending This Week">
              {renderMediaCards(safeTrendingWeek)}
            </ContentRow>
          </div>
        )}

        {/* Vidsrc.ru Trending Movies */}
        {ruMovies?.results && ruMovies.results.length > 0 && (
          <div className="animate-slide-up" style={{ animationDelay: '340ms', animationFillMode: 'both' }}>
            <StaggeredGrid items={ruMovies.results} title="Trending Movies" eyebrow="Top 10 Worldwide" />
          </div>
        )}

        {/* TMDB Popular TV Shows */}
        {safePopularTv.length > 0 && (
          <div className="animate-slide-up" style={{ animationDelay: '360ms', animationFillMode: 'both' }}>
            <ContentRow title="Popular TV Shows">
              {renderMediaCards(safePopularTv, 'tv')}
            </ContentRow>
          </div>
        )}

        {/* Vidsrc.ru Trending TV Shows */}
        {ruTvShows?.results && ruTvShows.results.length > 0 && (
          <div className="animate-slide-up" style={{ animationDelay: '380ms', animationFillMode: 'both' }}>
            <StaggeredGrid items={ruTvShows.results} title="Trending TV Shows" eyebrow="Most Binged" />
          </div>
        )}

        {/* TMDB Top Rated Movies */}
        {safeTopRatedMovies.length > 0 && (
          <div className="animate-slide-up" style={{ animationDelay: '400ms', animationFillMode: 'both' }}>
            <ContentRow title="Top Rated Movies">
              {renderMediaCards(safeTopRatedMovies, 'movie')}
            </ContentRow>
          </div>
        )}

        {/* Vidsrc.ru Latest Episodes */}
        {ruEpisodes?.results && ruEpisodes.results.length > 0 && (
          <div className="animate-slide-up" style={{ animationDelay: '420ms', animationFillMode: 'both' }}>
            <StaggeredGrid items={ruEpisodes.results} title="Latest Episodes" eyebrow="Fresh Drops" />
          </div>
        )}

        {/* TMDB Top Rated TV Shows */}
        {safeTopRatedTv.length > 0 && (
          <div className="animate-slide-up pb-16" style={{ animationDelay: '440ms', animationFillMode: 'both' }}>
            <ContentRow title="Top Rated TV Shows">
              {renderMediaCards(safeTopRatedTv, 'tv')}
            </ContentRow>
          </div>
        )}
      </div>
    </div>
  );
}
