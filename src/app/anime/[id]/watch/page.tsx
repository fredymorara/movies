'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { AnimeDetailHero } from '@/components/AnimeDetailHero';
import dynamic from 'next/dynamic';

const VideoPlayer = dynamic(() => import('@/components/VideoPlayer').then(mod => mod.VideoPlayer), { ssr: false });
import { EpisodeList } from '@/components/EpisodeList';
import { SkeletonDetail } from '@/components/SkeletonLoader';
import { getAnimeDetails, AniListMedia } from '@/lib/anilist';

export default function AnimeWatchPage() {
  const params = useParams();
  const id = Number(params.id);
  const [activeEpisode, setActiveEpisode] = useState<number>(1);
  const playerRef = useRef<HTMLDivElement>(null);
  
  const [anime, setAnime] = useState<AniListMedia | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    getAnimeDetails(id)
      .then((data) => {
        setAnime(data);
        setIsLoading(false);
      })
      .catch(() => {
        setError(true);
        setIsLoading(false);
      });
  }, [id]);

  const handlePlayEpisode = (episodeNumber: number) => {
    setActiveEpisode(episodeNumber);
    if (playerRef.current) {
      playerRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const handleMainPlay = () => {
    if (playerRef.current) {
      playerRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  if (isLoading) {
    return <SkeletonDetail />;
  }

  if (error || !anime) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-accent-red mb-4">Error Loading Anime</h1>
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

  // Generate episodes array based on total episodes
  const isMovie = anime.format === 'MOVIE' || anime.format === 'MUSIC';
  
  // Calculate max released episodes
  let availableEpisodes = 0;
  
  if (anime.status === 'NOT_YET_RELEASED') {
    availableEpisodes = 0;
  } else if (anime.nextAiringEpisode) {
    // If we have a schedule, cap it to exactly the episodes that have aired
    availableEpisodes = Math.max(1, anime.nextAiringEpisode.episode - 1);
  } else {
    // If we don't have a schedule, SHOW ALL EPISODES. 
    // The user prefers seeing all episodes rather than being capped at 1.
    // If the anime has no episodes count listed, fallback to 24.
    availableEpisodes = anime.episodes || 24;
  }
  
  const totalEpisodes = isMovie ? 1 : availableEpisodes;
  const generatedEpisodes = Array.from({ length: totalEpisodes }).map((_, i) => ({
    id: i,
    name: `Episode ${i + 1}`,
    overview: '',
    still_path: anime.coverImage.extraLarge || anime.coverImage.large,
    episode_number: i + 1,
    air_date: '',
    runtime: null
  }));

  return (
    <div className="theme-anime min-h-screen pb-12 animate-fade-in">
      <AnimeDetailHero
        id={anime.id}
        title={anime.title.english || anime.title.romaji}
        tagline={anime.status === 'RELEASING' ? 'Currently Airing' : 'Completed'}
        backdropPath={anime.bannerImage || anime.coverImage.extraLarge}
        posterPath={anime.coverImage.extraLarge || anime.coverImage.large}
        voteAverage={anime.averageScore ? anime.averageScore / 10 : 0}
        releaseDate={anime.seasonYear ? `${anime.seasonYear}-01-01` : undefined}
        genres={anime.genres.map((g, i) => ({ id: i, name: g }))}
        overview={anime.description?.replace(/<[^>]*>?/gm, '')}
        mediaType="anime"
        playUrl=""
      />

      <div className="max-w-[1400px] mx-auto mt-8 px-4 md:px-8 space-y-12">
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 items-start">
          
          {/* Left Column: Player */}
          <div className={isMovie ? "xl:col-span-3 space-y-8" : "xl:col-span-2 space-y-8"}>
            <div ref={playerRef}>
              <VideoPlayer
                mediaType="anime"
                tmdbId={anime.id}
                episode={isMovie ? undefined : activeEpisode}
                title={isMovie ? (anime.title.english || anime.title.romaji) : `${anime.title.english || anime.title.romaji} - Episode ${activeEpisode}`}
                posterPath={anime.coverImage.extraLarge || anime.coverImage.large}
                animeStatus={anime.status}
                latestSubEpisode={availableEpisodes}
              />
            </div>
          </div>

          {/* Right Column: Playlist UI */}
          {!isMovie && (
            <div className="xl:col-span-1">
              <div className="bg-[#111] border border-white/5 rounded-2xl flex flex-col overflow-hidden shadow-xl">
                <div className="p-4 border-b border-white/5 bg-[#0a0a0a]">
                  <h2 className="text-xl font-outfit font-bold text-white">Episodes ({totalEpisodes})</h2>
                </div>
                <div className="p-4 max-h-[700px] overflow-y-auto custom-scrollbar">
                  <EpisodeList 
                    episodes={generatedEpisodes} 
                    onPlayEpisode={handlePlayEpisode}
                    activeEpisode={activeEpisode}
                    variant="grid"
                  />
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
