'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { useTVDetails, useTVSeasonDetails } from '@/hooks/useTMDB';
import { DetailHero } from '@/components/DetailHero';
import dynamic from 'next/dynamic';

const VideoPlayer = dynamic(() => import('@/components/VideoPlayer').then(mod => mod.VideoPlayer), { ssr: false });
const CommentsSection = dynamic(() => import('@/components/CommentsSection').then(mod => mod.CommentsSection));
import { SeasonSelector } from '@/components/SeasonSelector';
import { EpisodeList } from '@/components/EpisodeList';
import { CastCarousel } from '@/components/CastCarousel';
import { ContentRow } from '@/components/ContentRow';
import { MediaCard } from '@/components/MediaCard';
import { SkeletonDetail, SkeletonEpisode } from '@/components/SkeletonLoader';
import { MediaItem } from '@/lib/tmdb-types';

export default function TVPage() {
  const params = useParams();
  const id = Number(params.id);
  const [selectedSeason, setSelectedSeason] = useState<number>(1);
  const [activeEpisode, setActiveEpisode] = useState<number>(1);
  const playerRef = useRef<HTMLDivElement>(null);

  const { data: tvShow, isLoading: isLoadingTV, error: errorTV } = useTVDetails(id);
  const { data: seasonData, isLoading: isLoadingSeason } = useTVSeasonDetails(id, selectedSeason);

  // Set initial selected season when tv details load
  useEffect(() => {
    if (tvShow?.seasons) {
      // Find the first valid season (usually season 1, skip season 0 specials if possible)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const validSeason = tvShow.seasons.find((s: any) => s.season_number > 0) || tvShow.seasons[0];
      if (validSeason) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setSelectedSeason(validSeason.season_number);
      }
    }
  }, [tvShow]);

  const handlePlayEpisode = (episodeNumber: number) => {
    setActiveEpisode(episodeNumber);
    if (playerRef.current) {
      playerRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const handleMainPlay = () => {
    // If no episode is active, default to episode 1 of the currently selected season
    if (!activeEpisode && seasonData?.episodes && seasonData.episodes.length > 0) {
      setActiveEpisode(seasonData.episodes[0].episode_number);
    }
    if (playerRef.current) {
      playerRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  if (isLoadingTV) {
    return <SkeletonDetail />;
  }

  if (errorTV || !tvShow) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-accent-red mb-4">Error Loading TV Show</h1>
          <button 
            onClick={() => globalThis.window.history.back()}
            className="px-6 py-2 bg-bg-secondary hover:bg-bg-hover text-white rounded transition-colors"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-12 animate-fade-in">
      <DetailHero
        id={tvShow.id}
        title={tvShow.name}
        tagline={tvShow.tagline}
        backdropPath={tvShow.backdrop_path}
        posterPath={tvShow.poster_path}
        voteAverage={tvShow.vote_average}
        releaseDate={tvShow.first_air_date}
        genres={tvShow.genres || []}
        overview={tvShow.overview}
        mediaType="tv"
        onPlay={handleMainPlay}
      />

      <div className="max-w-[1400px] mx-auto mt-8 px-4 md:px-8 space-y-12">
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 items-start">
          
          {/* Left Column: Player & Comments */}
          <div className="xl:col-span-2 space-y-8">
            <div ref={playerRef}>
              <VideoPlayer
                mediaType="tv"
                tmdbId={tvShow.id}
                season={selectedSeason}
                episode={activeEpisode}
                title={`${tvShow.name} - S${selectedSeason} E${activeEpisode}`}
                posterPath={tvShow.poster_path}
              />
            </div>

            {/* Comments on Desktop */}
            <div className="hidden xl:block">
              <CommentsSection
                tmdbId={tvShow.id}
                mediaType="tv"
                season={selectedSeason}
                episode={activeEpisode}
              />
            </div>
          </div>

          {/* Right Column (Desktop) / Middle Column (Mobile): Playlist UI */}
          <div className="xl:col-span-1">
            <div className="bg-[#111] border border-white/5 rounded-2xl flex flex-col overflow-hidden shadow-xl">
              {/* Season Selector Header */}
              <div className="p-4 border-b border-white/5 bg-[#0a0a0a]">
                {tvShow.seasons && (
                  <SeasonSelector 
                    seasons={tvShow.seasons} 
                    selectedSeason={selectedSeason} 
                    onSelectSeason={(num) => {
                      setSelectedSeason(num);
                      setActiveEpisode(1);
                    }} 
                  />
                )}
              </div>

              {/* Episode List Body */}
              <div className="p-4 max-h-[700px] overflow-y-auto custom-scrollbar">
                {(() => {
                  if (isLoadingSeason) {
                    return (
                      <div className="space-y-4">
                        <h2 className="text-xl font-outfit font-bold text-white mb-6 pl-4 border-l-4 border-accent-red">
                          Episodes
                        </h2>
                        <SkeletonEpisode />
                        <SkeletonEpisode />
                        <SkeletonEpisode />
                      </div>
                    );
                  }
                  if (seasonData?.episodes) {
                    return (
                      <EpisodeList 
                        episodes={seasonData.episodes} 
                        tvId={tvShow.id} 
                        seasonNumber={selectedSeason}
                        onPlayEpisode={handlePlayEpisode}
                        activeEpisode={activeEpisode}
                      />
                    );
                  }
                  return <div className="text-center text-zinc-500 py-8">No episodes found.</div>;
                })()}
              </div>
            </div>
          </div>

          {/* Comments on Mobile/Tablet (Rendered below Episodes) */}
          <div className="xl:hidden">
            <CommentsSection
              tmdbId={tvShow.id}
              mediaType="tv"
              season={selectedSeason}
              episode={activeEpisode}
            />
          </div>

        </div>

        {tvShow.credits?.cast && tvShow.credits.cast.length > 0 && (
          <CastCarousel cast={tvShow.credits.cast} />
        )}

        {tvShow.similar?.results && tvShow.similar.results.length > 0 && (
          <ContentRow title="Similar TV Shows">
            {tvShow.similar.results.map((item: MediaItem) => (
              <MediaCard
                key={`similar-${item.id}`}
                id={item.id}
                title={item.name || ''}
                posterPath={item.poster_path}
                voteAverage={item.vote_average}
                releaseDate={item.first_air_date}
                mediaType="tv"
              />
            ))}
          </ContentRow>
        )}

        {tvShow.recommendations?.results && tvShow.recommendations.results.length > 0 && (
          <ContentRow title="Recommended For You">
            {tvShow.recommendations.results.map((item: MediaItem) => (
              <MediaCard
                key={`rec-${item.id}`}
                id={item.id}
                title={item.name || ''}
                posterPath={item.poster_path}
                voteAverage={item.vote_average}
                releaseDate={item.first_air_date}
                mediaType="tv"
              />
            ))}
          </ContentRow>
        )}
      </div>
    </div>
  );
}
