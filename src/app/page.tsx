import React from 'react';
import { 
  getTrending, 
  getPopular, 
  getTopRated 
} from '@/lib/tmdb';
import { HeroSection } from '@/components/HeroSection';
import { ContentRow } from '@/components/ContentRow';
import { MediaCard } from '@/components/MediaCard';
import { ContinueWatchingRow } from '@/components/ContinueWatchingRow';
import { MediaItem } from '@/lib/tmdb-types';

export const revalidate = 3600;

export default async function Home() {
  // Fetch data directly on the server in parallel
  const [
    trendingDay,
    trendingWeek,
    popularMovies,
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

  // Select hero item (random from top 5 trending)
  const top5 = trendingDay?.results?.slice(0, 5) || [];
  // eslint-disable-next-line react-hooks/purity
  const heroItem = top5.length > 0 ? top5[Math.floor(Math.random() * top5.length)] : null;

  const renderMediaCards = (items?: MediaItem[], defaultMediaType?: 'movie' | 'tv') => {
    if (!items) return null;
    return items.map((item) => {
      const type = item.media_type || defaultMediaType;
      if (!type || type === 'person') return null;
      
      return (
        <MediaCard
          key={`${type}-${item.id}`}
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
    <div className="w-full pb-16">
      {/* Hero Section */}
      {heroItem ? (
        <HeroSection
          id={heroItem.id}
          title={heroItem.media_type === 'movie' ? (heroItem.title || '') : (heroItem.name || '')}
          overview={heroItem.overview}
          backdropPath={heroItem.backdrop_path}
          voteAverage={heroItem.vote_average}
          mediaType={heroItem.media_type as 'movie' | 'tv'}
        />
      ) : null}

      <div className="mt-2 space-y-4 md:space-y-6">
        <div className="animate-slide-up" style={{ animationDelay: '300ms', animationFillMode: 'both' }}>
          <ContinueWatchingRow />
        </div>

        {/* Content Rows */}
        {trendingWeek?.results && (
          <div className="animate-slide-up" style={{ animationDelay: '400ms', animationFillMode: 'both' }}>
            <ContentRow title="Trending This Week">
              {renderMediaCards(trendingWeek.results)}
            </ContentRow>
          </div>
        )}

        {popularMovies?.results && (
          <div className="animate-slide-up" style={{ animationDelay: '500ms', animationFillMode: 'both' }}>
            <ContentRow title="Popular Movies">
              {renderMediaCards(popularMovies.results, 'movie')}
            </ContentRow>
          </div>
        )}

        {popularTv?.results && (
          <div className="animate-slide-up" style={{ animationDelay: '600ms', animationFillMode: 'both' }}>
            <ContentRow title="Popular TV Shows">
              {renderMediaCards(popularTv.results, 'tv')}
            </ContentRow>
          </div>
        )}

        {topRatedMovies?.results && (
          <div className="animate-slide-up" style={{ animationDelay: '700ms', animationFillMode: 'both' }}>
            <ContentRow title="Top Rated Movies">
              {renderMediaCards(topRatedMovies.results, 'movie')}
            </ContentRow>
          </div>
        )}

        {topRatedTv?.results && (
          <div className="animate-slide-up" style={{ animationDelay: '800ms', animationFillMode: 'both' }}>
            <ContentRow title="Top Rated TV Shows">
              {renderMediaCards(topRatedTv.results, 'tv')}
            </ContentRow>
          </div>
        )}
      </div>
    </div>
  );
}
