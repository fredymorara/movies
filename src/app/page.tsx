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
import { PremiumBackdropCarousel } from '@/components/PremiumBackdropCarousel';
import { MediaCard } from '@/components/MediaCard';
import { ContinueWatchingRow } from '@/components/ContinueWatchingRow';
import { MediaItem } from '@/lib/tmdb-types';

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

  // Select hero items (top 5 movies and top 5 tv from vidsrc)
  const topMovies = ruMovies?.results?.slice(0, 5) || [];
  const topTv = ruTvShows?.results?.slice(0, 5) || [];
  const heroCandidates = [...topMovies, ...topTv];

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

  const renderMediaCardsGrid = (items?: MediaItem[], defaultMediaType?: 'movie' | 'tv') => {
    if (!items) return null;
    return items.slice(0, 10).map((item, index) => {
      const type = item.media_type || defaultMediaType;
      if (!type || type === 'person') return null;
      
      // Determine visibility to guarantee EXACTLY 2 full rows across all screen sizes
      // Based on perfectly fixed widths (140->200px) and a max-w-[1400px] container:
      // Mobile: 2 cols (4 items)
      // sm & md: 3 cols (6 items)
      // lg: 4 cols (8 items)
      // xl+: 5 cols (10 items max)
      let displayClass = "w-[140px] sm:w-[160px] md:w-[180px] lg:w-[200px] shrink-0";
      
      if (index >= 4 && index < 6) displayClass += " hidden sm:block";
      if (index >= 6 && index < 8) displayClass += " hidden lg:block";
      if (index >= 8 && index < 10) displayClass += " hidden xl:block";
      
      return (
        <div key={`grid-${type}-${item.id}-${index}`} className={displayClass}>
          <MediaCard
            id={item.id}
            title={type === 'movie' ? (item.title || '') : (item.name || '')}
            posterPath={item.poster_path}
            voteAverage={item.vote_average}
            releaseDate={type === 'movie' ? item.release_date : item.first_air_date}
            mediaType={type}
          />
        </div>
      );
    });
  };

  return (
    <div className="w-full pb-4">
      {/* Hero Section Carousel */}
      {heroCandidates.length > 0 ? (
        <HeroSection items={heroCandidates} />
      ) : null}

      <div className="relative z-20 pb-8 space-y-8 md:space-y-12">
        {/* Continue Watching */}
        <div className="animate-slide-up" style={{ animationDelay: '300ms', animationFillMode: 'both' }}>
          <ContinueWatchingRow />
        </div>

        {/* TMDB Trending This Week */}
        {safeTrendingWeek.length > 0 && (
          <div className="animate-slide-up" style={{ animationDelay: '320ms', animationFillMode: 'both' }}>
            <PremiumBackdropCarousel title="Trending This Week" items={safeTrendingWeek} />
          </div>
        )}

        {/* TMDB Popular TV Shows */}
        {safePopularTv.length > 0 && (
          <div className="animate-slide-up" style={{ animationDelay: '340ms', animationFillMode: 'both' }}>
            <ContentRow title="Popular TV Shows">
              {renderMediaCards(safePopularTv, 'tv')}
            </ContentRow>
          </div>
        )}

        {/* Vidsrc.ru Content Grids */}
        {ruMovies?.results && ruMovies.results.length > 0 && (
          <div className="animate-slide-up pt-4 pb-8 group relative w-full max-w-[1400px] mx-auto" style={{ animationDelay: '360ms', animationFillMode: 'both' }}>
            <div className="flex items-center gap-3 mb-6 pl-6 md:pl-12">
              <div className="w-1.5 h-8 bg-brand-primary rounded-full shadow-[0_0_15px_rgba(255,0,0,0.6)]" />
              <h2 className="text-2xl md:text-3xl font-outfit font-black text-white tracking-tight">Trending Movies</h2>
            </div>
            <div className="px-6 md:px-12 flex flex-wrap justify-center gap-4 md:gap-6">
              {renderMediaCardsGrid(ruMovies.results, 'movie')}
            </div>
          </div>
        )}

        {ruTvShows?.results && ruTvShows.results.length > 0 && (
          <div className="animate-slide-up pt-4 pb-8 group relative w-full max-w-[1400px] mx-auto" style={{ animationDelay: '380ms', animationFillMode: 'both' }}>
            <div className="flex items-center gap-3 mb-6 pl-6 md:pl-12">
              <div className="w-1.5 h-8 bg-brand-primary rounded-full shadow-[0_0_15px_rgba(255,0,0,0.6)]" />
              <h2 className="text-2xl md:text-3xl font-outfit font-black text-white tracking-tight">Trending TV Shows</h2>
            </div>
            <div className="px-6 md:px-12 flex flex-wrap justify-center gap-4 md:gap-6">
              {renderMediaCardsGrid(ruTvShows.results, 'tv')}
            </div>
          </div>
        )}

        {ruEpisodes?.results && ruEpisodes.results.length > 0 && (
          <div className="animate-slide-up pt-4 pb-8 group relative w-full max-w-[1400px] mx-auto" style={{ animationDelay: '400ms', animationFillMode: 'both' }}>
            <div className="flex items-center gap-3 mb-6 pl-6 md:pl-12">
              <div className="w-1.5 h-8 bg-brand-primary rounded-full shadow-[0_0_15px_rgba(255,0,0,0.6)]" />
              <h2 className="text-2xl md:text-3xl font-outfit font-black text-white tracking-tight">Trending Episodes</h2>
            </div>
            <div className="px-6 md:px-12 flex flex-wrap justify-center gap-4 md:gap-6">
              {renderMediaCardsGrid(ruEpisodes.results, 'tv')}
            </div>
          </div>
        )}

        {/* Top Rated Rows */}
        {safeTopRatedMovies.length > 0 && (
          <div className="animate-slide-up" style={{ animationDelay: '420ms', animationFillMode: 'both' }}>
            <ContentRow title="Top Rated Movies">
              {renderMediaCards(safeTopRatedMovies, 'movie')}
            </ContentRow>
          </div>
        )}

        {safeTopRatedTv.length > 0 && (
          <div className="animate-slide-up" style={{ animationDelay: '440ms', animationFillMode: 'both' }}>
            <ContentRow title="Top Rated TV Shows">
              {renderMediaCards(safeTopRatedTv, 'tv')}
            </ContentRow>
          </div>
        )}
      </div>
    </div>
  );
}
