import { 
  getTrending, 
  getPopular, 
  getTopRated
} from '@/lib/tmdb';
import { HeroSection } from '@/components/HeroSection';
import { ContentRow } from '@/components/ContentRow';
import { MediaCard } from '@/components/MediaCard';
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

const isStrictlySafeForMainPage = (
  item: Partial<MediaItem> & {
    adult?: boolean;
    genre_ids?: number[];
    genres?: { id: number }[];
    original_language?: string;
    original_name?: string;
  },
  defaultMediaType?: 'movie' | 'tv',
) => {
  if (!item) return false;
  if (item.adult) return false;

  const mediaType = item.media_type || defaultMediaType;
  const releaseDate = mediaType === 'tv'
    ? item.first_air_date
    : item.release_date;
  if (!releaseDate || Number.isNaN(Date.parse(`${releaseDate}T00:00:00Z`))) {
    return false;
  }
  if (Date.parse(`${releaseDate}T00:00:00Z`) > Date.now()) {
    return false;
  }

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

export default async function Home() {
  // Fetch data directly on the server in parallel
  const [
    , // unused trendingDay
    trendingWeek,
    , // unused popularMovies
    popularTv,
    topRatedMovies,
    topRatedTv,
  ] = await Promise.all([
    getTrending('all', 'day'),
    getTrending('all', 'week'),
    getPopular('movie'),
    getPopular('tv'),
    getTopRated('movie'),
    getTopRated('tv'),
  ]);

  // Apply the strict filter to TMDB arrays
  const safeTrendingWeek = trendingWeek?.results?.filter((item) => isStrictlySafeForMainPage(item)) || [];
  const safePopularTv = popularTv?.results?.filter((item) => isStrictlySafeForMainPage(item, 'tv')) || [];
  const safeTopRatedMovies = topRatedMovies?.results?.filter((item) => isStrictlySafeForMainPage(item, 'movie')) || [];
  const safeTopRatedTv = topRatedTv?.results?.filter((item) => isStrictlySafeForMainPage(item, 'tv')) || [];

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
    <div className="w-full">
      {/* Hero Section Carousel */}
      {heroCandidates.length > 0 ? (
        <HeroSection items={heroCandidates} />
      ) : null}

      <div className="relative z-20 space-y-8 md:space-y-10">
        {/* --- SWIMLANES --- */}

        {/* TMDB Trending This Week */}
        {safeTrendingWeek.length > 0 && (
          <div className="animate-slide-up" style={{ animationDelay: '320ms', animationFillMode: 'both' }}>
            <ContentRow title="Trending This Week">
              {renderMediaCards(safeTrendingWeek)}
            </ContentRow>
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

        {/* TMDB Top Rated Movies */}
        {safeTopRatedMovies.length > 0 && (
          <div className="animate-slide-up" style={{ animationDelay: '360ms', animationFillMode: 'both' }}>
            <ContentRow title="Top Rated Movies">
              {renderMediaCards(safeTopRatedMovies, 'movie')}
            </ContentRow>
          </div>
        )}

        {/* TMDB Top Rated TV Shows */}
        {safeTopRatedTv.length > 0 && (
          <div className="animate-slide-up" style={{ animationDelay: '380ms', animationFillMode: 'both' }}>
            <ContentRow title="Top Rated TV Shows">
              {renderMediaCards(safeTopRatedTv, 'tv')}
            </ContentRow>
          </div>
        )}

        {/* --- STAGGERED GRIDS --- */}

      </div>
    </div>
  );
}
