'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { useTVDetails, useTVSeasonDetails } from '@/hooks/useTMDB';
import { DetailHero } from '@/components/DetailHero';
import { VideoPlayer } from '@/components/VideoPlayer';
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
  const [activeEpisode, setActiveEpisode] = useState<number | undefined>(undefined);
  const playerRef = useRef<HTMLDivElement>(null);

  const { data: tvShow, isLoading: isLoadingTV, error: errorTV } = useTVDetails(id);
  const { data: seasonData, isLoading: isLoadingSeason } = useTVSeasonDetails(id, selectedSeason);

  // Set initial selected season when tv details load
  useEffect(() => {
    if (tvShow?.seasons) {
      // Find the first valid season (usually season 1, skip season 0 specials if possible)
      const validSeason = tvShow.seasons.find((s: any) => s.season_number > 0) || tvShow.seasons[0];
      if (validSeason) {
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
            onClick={() => window.history.back()}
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

      <div className="w-full bg-bg-secondary sticky top-[72px] md:top-[88px] z-30 shadow-md">
        {tvShow.seasons && (
          <SeasonSelector 
            seasons={tvShow.seasons} 
            selectedSeason={selectedSeason} 
            onSelectSeason={(num) => {
              setSelectedSeason(num);
              setActiveEpisode(undefined); // Reset active episode when changing seasons
            }} 
          />
        )}
      </div>

      <div className="max-w-7xl mx-auto mt-8 space-y-12">
        <div ref={playerRef} className={activeEpisode ? "block" : "hidden md:block opacity-50 pointer-events-none"}>
          <VideoPlayer
            mediaType="tv"
            tmdbId={tvShow.id}
            season={selectedSeason}
            episode={activeEpisode || 1}
            title={`${tvShow.name} - S${selectedSeason} E${activeEpisode || 1}`}
            posterPath={tvShow.poster_path}
          />
        </div>
        
        {!activeEpisode && (
          <div className="md:hidden text-center text-zinc-400 py-4 italic">
            Select an episode below to start watching
          </div>
        )}

        {isLoadingSeason ? (
          <div className="max-w-7xl mx-auto px-4 md:px-8 py-8 space-y-4">
            <h2 className="text-xl md:text-2xl font-outfit font-bold text-white mb-6 pl-4 border-l-4 border-accent-red">
              Episodes
            </h2>
            <SkeletonEpisode />
            <SkeletonEpisode />
            <SkeletonEpisode />
          </div>
        ) : seasonData?.episodes ? (
          <EpisodeList 
            episodes={seasonData.episodes} 
            tvId={tvShow.id} 
            seasonNumber={selectedSeason}
            onPlayEpisode={handlePlayEpisode}
            activeEpisode={activeEpisode}
          />
        ) : null}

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
