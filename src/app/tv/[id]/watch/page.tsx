'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useTVDetails, useTVSeasonDetails } from '@/hooks/useTMDB';
import { SkeletonDetail, SkeletonEpisode } from '@/components/SkeletonLoader';
import { ChevronLeft } from 'lucide-react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { SeasonSelector } from '@/components/SeasonSelector';
import { EpisodeList } from '@/components/EpisodeList';

const VideoPlayer = dynamic(() => import('@/components/VideoPlayer').then(mod => mod.VideoPlayer), { ssr: false });
const CommentsSection = dynamic(() => import('@/components/CommentsSection').then(mod => mod.CommentsSection));

export default function TVWatchPage() {
  const params = useParams();
  const router = useRouter();
  const id = Number(params.id);
  const [selectedSeason, setSelectedSeason] = useState<number>(1);
  const [activeEpisode, setActiveEpisode] = useState<number>(1);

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
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (isLoadingTV) {
    return (
      <div className="min-h-screen pt-24 pb-12 bg-bg-primary">
        <SkeletonDetail />
      </div>
    );
  }

  if (errorTV || !tvShow) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-accent-red mb-4">Error Loading TV Show</h1>
          <button 
            onClick={() => router.back()}
            className="px-6 py-2 bg-bg-secondary hover:bg-bg-hover text-white rounded transition-colors"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-12 animate-fade-in bg-[#050505] pt-24">
      <div className="max-w-[1400px] mx-auto px-4 md:px-8">
        {/* Header / Back Button */}
        <div className="mb-6 flex items-center justify-between">
          <Link href={`/tv/${id}`} className="group flex items-center gap-2 text-zinc-400 hover:text-white transition-colors">
            <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-white/10 transition-colors">
              <ChevronLeft size={20} />
            </div>
            <span className="font-medium tracking-wide">Back to Details</span>
          </Link>
          <h1 className="text-xl md:text-2xl font-black text-white truncate max-w-md hidden sm:block">
            {tvShow.name}
          </h1>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 items-start">
          {/* Left Column: Player & Comments */}
          <div className="xl:col-span-2 space-y-8">
            <div>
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
      </div>
    </div>
  );
}
