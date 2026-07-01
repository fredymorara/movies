import React from 'react';
import { AnimeHeroSection } from '@/components/AnimeHeroSection';
import { ContentRow } from '@/components/ContentRow';
import { MediaCard } from '@/components/MediaCard';
import { ContinueWatchingRow } from '@/components/ContinueWatchingRow';
import { WatchlistRow } from '@/components/WatchlistRow';
import { MediaItem } from '@/lib/tmdb-types';
import {
  getTrendingAnime,
  getPopularAnime,
  getTopRatedAnime,
  mapAniListToMediaItem
} from '@/lib/anilist';

export const revalidate = 3600;

export default async function AnimeLandingPage() {
  const [trendingRaw, popularRaw, topRatedRaw] = await Promise.all([
    getTrendingAnime(20).catch(() => []),
    getPopularAnime(20).catch(() => []),
    getTopRatedAnime(20).catch(() => []),
  ]);

  const trending = trendingRaw.map(mapAniListToMediaItem);
  const popular = popularRaw.map(mapAniListToMediaItem);
  const topRated = topRatedRaw.map(mapAniListToMediaItem);

  const heroCandidates = trending.slice(0, 10);

  const renderMediaCards = (items?: MediaItem[]) => {
    if (!items || items.length === 0) return null;
    return items.map((item, index) => (
      <MediaCard
        key={`anime-${item.id}-${index}`}
        id={item.id}
        title={item.name || item.title || ''}
        posterPath={item.poster_path}
        voteAverage={item.vote_average}
        releaseDate={item.first_air_date}
        mediaType="anime"
      />
    ));
  };

  return (
    <div className="theme-anime w-full pb-4 bg-bg-primary min-h-screen">
      {/* Hero Section Carousel */}
      {heroCandidates.length > 0 ? (
        <AnimeHeroSection items={heroCandidates} />
      ) : null}

      <div className="relative z-20 space-y-12 md:space-y-16">
        {/* Continue Watching */}
        <div className="animate-slide-up mt-8 md:mt-12" style={{ animationDelay: '300ms', animationFillMode: 'both' }}>
          <ContinueWatchingRow filterMediaType="anime" />
        </div>

        {/* My List (Watchlist) */}
        <div className="animate-slide-up" style={{ animationDelay: '310ms', animationFillMode: 'both' }}>
          <WatchlistRow filterMediaType="anime" />
        </div>

        {/* Trending This Week */}
        {trending.length > 0 && (
          <div className="animate-slide-up" style={{ animationDelay: '320ms', animationFillMode: 'both' }}>
            <ContentRow title="Trending Anime">
              {renderMediaCards(trending)}
            </ContentRow>
          </div>
        )}

        {/* Popular Anime */}
        {popular.length > 0 && (
          <div className="animate-slide-up" style={{ animationDelay: '340ms', animationFillMode: 'both' }}>
            <ContentRow title="All-Time Popular">
              {renderMediaCards(popular)}
            </ContentRow>
          </div>
        )}

        {/* Top Rated Anime */}
        {topRated.length > 0 && (
          <div className="animate-slide-up pb-16" style={{ animationDelay: '420ms', animationFillMode: 'both' }}>
            <ContentRow title="Highest Rated Masterpieces">
              {renderMediaCards(topRated)}
            </ContentRow>
          </div>
        )}
      </div>
    </div>
  );
}
