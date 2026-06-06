'use client';

import React from 'react';
import { 
  useTrending, 
  usePopular, 
  useTopRated 
} from '@/hooks/useTMDB';
import { HeroSection } from '@/components/HeroSection';
import { ContentRow } from '@/components/ContentRow';
import { MediaCard } from '@/components/MediaCard';
import { ContinueWatchingRow } from '@/components/ContinueWatchingRow';
import { SkeletonHero, SkeletonRow } from '@/components/SkeletonLoader';
import { MediaItem } from '@/lib/tmdb-types';

export default function Home() {
  // Fetch data
  const { data: trendingDay, isLoading: isLoadingHero } = useTrending('all', 'day');
  const { data: trendingWeek, isLoading: isLoadingTrending } = useTrending('all', 'week');
  const { data: popularMovies, isLoading: isLoadingPopMovies } = usePopular('movie');
  const { data: popularTv, isLoading: isLoadingPopTv } = usePopular('tv');
  const { data: topRatedMovies, isLoading: isLoadingTopMovies } = useTopRated('movie');
  const { data: topRatedTv, isLoading: isLoadingTopTv } = useTopRated('tv');

  // Select hero item (random from top 5 trending)
  const heroItem = React.useMemo(() => {
    if (!trendingDay?.results?.length) return null;
    const top5 = trendingDay.results.slice(0, 5);
    return top5[Math.floor(Math.random() * top5.length)] as MediaItem;
  }, [trendingDay]);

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
      {isLoadingHero ? (
        <SkeletonHero />
      ) : heroItem ? (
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
        {isLoadingTrending ? (
          <div className="py-2 animate-slide-up" style={{ animationDelay: '400ms', animationFillMode: 'both' }}><h2 className="text-2xl font-outfit font-bold mb-4 pl-6 md:pl-12">Trending This Week</h2><SkeletonRow /></div>
        ) : trendingWeek?.results && (
          <div className="animate-slide-up" style={{ animationDelay: '400ms', animationFillMode: 'both' }}>
            <ContentRow title="Trending This Week">
              {renderMediaCards(trendingWeek.results)}
            </ContentRow>
          </div>
        )}

        {isLoadingPopMovies ? (
          <div className="py-2 animate-slide-up" style={{ animationDelay: '500ms', animationFillMode: 'both' }}><h2 className="text-2xl font-outfit font-bold mb-4 pl-6 md:pl-12">Popular Movies</h2><SkeletonRow /></div>
        ) : popularMovies?.results && (
          <div className="animate-slide-up" style={{ animationDelay: '500ms', animationFillMode: 'both' }}>
            <ContentRow title="Popular Movies">
              {renderMediaCards(popularMovies.results, 'movie')}
            </ContentRow>
          </div>
        )}

        {isLoadingPopTv ? (
          <div className="py-2 animate-slide-up" style={{ animationDelay: '600ms', animationFillMode: 'both' }}><h2 className="text-2xl font-outfit font-bold mb-4 pl-6 md:pl-12">Popular TV Shows</h2><SkeletonRow /></div>
        ) : popularTv?.results && (
          <div className="animate-slide-up" style={{ animationDelay: '600ms', animationFillMode: 'both' }}>
            <ContentRow title="Popular TV Shows">
              {renderMediaCards(popularTv.results, 'tv')}
            </ContentRow>
          </div>
        )}

        {isLoadingTopMovies ? (
          <div className="py-2 animate-slide-up" style={{ animationDelay: '700ms', animationFillMode: 'both' }}><h2 className="text-2xl font-outfit font-bold mb-4 pl-6 md:pl-12">Top Rated Movies</h2><SkeletonRow /></div>
        ) : topRatedMovies?.results && (
          <div className="animate-slide-up" style={{ animationDelay: '700ms', animationFillMode: 'both' }}>
            <ContentRow title="Top Rated Movies">
              {renderMediaCards(topRatedMovies.results, 'movie')}
            </ContentRow>
          </div>
        )}

        {isLoadingTopTv ? (
          <div className="py-2 animate-slide-up" style={{ animationDelay: '800ms', animationFillMode: 'both' }}><h2 className="text-2xl font-outfit font-bold mb-4 pl-6 md:pl-12">Top Rated TV Shows</h2><SkeletonRow /></div>
        ) : topRatedTv?.results && (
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
