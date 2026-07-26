'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { useTVDetails, useTVSeasonDetails } from '@/hooks/useTMDB';
import { useContinueWatching } from '@/contexts/ContinueWatchingContext';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';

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
  const { watchHistory } = useContinueWatching();
  
  // Find history item for this TV show to resume where left off
  const historyItem = watchHistory.find(item => item.id === id && item.mediaType === 'tv');

  const [selectedSeason, setSelectedSeason] = useState<number>(historyItem?.season || 1);
  const [activeEpisode, setActiveEpisode] = useState<number>(historyItem?.episode || 1);

  const { data: tvShow, isLoading: isLoadingTV, error: errorTV } = useTVDetails(id);
  const { data: seasonData, isLoading: isLoadingSeason } = useTVSeasonDetails(id, selectedSeason);

  // Set initial selected season when tv details load, only if no history exists
  useEffect(() => {
    if (tvShow?.seasons && !historyItem?.season) {
      // Find the first valid season (usually season 1, skip season 0 specials if possible)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const validSeason = tvShow.seasons.find((s: any) => s.season_number > 0) || tvShow.seasons[0];
      if (validSeason) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setSelectedSeason(validSeason.season_number);
      }
    }
  }, [tvShow, historyItem?.season]);

  const handlePlayEpisode = (episodeNumber: number) => {
    setActiveEpisode(episodeNumber);
    // Smooth scroll to top of player if on mobile
    if (window.innerWidth < 1280) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  if (isLoadingTV) {
    return <SkeletonDetail />;
  }

  if (errorTV || !tvShow) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center bg-bg-primary px-4 animate-fade-in">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mx-auto mb-6 border border-white/10 shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)]">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" className="text-zinc-500" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="12" y1="8" x2="12" y2="12"></line>
              <line x1="12" y1="16" x2="12.01" y2="16"></line>
            </svg>
          </div>
          <h1 className="text-3xl font-outfit font-bold text-white mb-3 tracking-tight">TV Show Not Found</h1>
          <p className="text-zinc-400 mb-8 font-medium">We couldn&apos;t load the details for this show. It may have been removed or the ID is invalid.</p>
          <button 
            onClick={() => globalThis.window.history.back()}
            className="px-6 py-3 bg-white text-black font-bold rounded-full hover:bg-zinc-200 transition-colors shadow-[0_0_20px_rgba(255,255,255,0.1)] hover:scale-105 active:scale-95"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-12 bg-black animate-fade-in">
      {/* Theater Mode Top Bar */}
      <div className="pt-24 pb-4 px-4 md:px-8 max-w-400 mx-auto w-full flex items-center">
        <Link 
          href={`/tv/${id}`}
          className="group flex items-center gap-2 text-zinc-400 hover:text-white transition-colors"
        >
          <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center border border-white/10 group-hover:bg-white/10 transition-colors">
            <ChevronLeft size={20} aria-hidden="true" />
          </div>
          <span className="text-sm font-medium tracking-wide">Back to Details</span>
        </Link>
      </div>

      <div className="max-w-400 mx-auto px-4 md:px-8 space-y-8">
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 items-start">
          
          {/* Left Column: Player & Comments */}
          <div className="xl:col-span-2 space-y-8">
            <div className="w-full bg-black">
              <VideoPlayer
                mediaType="tv"
                tmdbId={tvShow.id}
                season={selectedSeason}
                episode={activeEpisode}
                title={tvShow.name}
                posterPath={tvShow.poster_path}
              />
            </div>
            
            {/* Compact Metadata */}
            <div className="space-y-4 pt-2">
              <h1 className="text-3xl md:text-4xl font-outfit font-bold text-white tracking-tight">
                {tvShow.name}
              </h1>
              <p className="text-zinc-400 text-base leading-relaxed max-w-3xl">
                {tvShow.overview}
              </p>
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
            <div className="bg-bg-secondary border border-white/5 rounded-2xl flex flex-col overflow-hidden shadow-xl">
              {/* Season Selector Header */}
              <div className="p-4 border-b border-white/5 bg-bg-tertiary">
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
              <div className="p-4 max-h-175 overflow-y-auto custom-scrollbar">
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

        <div className="pt-8">
          {tvShow.credits?.cast && tvShow.credits.cast.length > 0 && (
            <div className="-mx-4 md:-mx-8">
              <CastCarousel cast={tvShow.credits.cast} />
            </div>
          )}

          {tvShow.recommendations?.results && tvShow.recommendations.results.length > 0 && (
            <div className="mt-12 -mx-4 md:-mx-8">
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
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
