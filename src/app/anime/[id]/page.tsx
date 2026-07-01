import React from 'react';
import Link from 'next/link';
import { getAnimeDetails, mapAniListToMediaItem } from '@/lib/anilist';
import { AnimeDetailHero } from '@/components/AnimeDetailHero';
import { ContentRow } from '@/components/ContentRow';
import { MediaCard } from '@/components/MediaCard';

export default async function AnimeDetailPage({
  params
}: {
  params: Promise<{ id: string }>
}) {
  const resolvedParams = await params;
  const id = Number(resolvedParams.id);

  try {
    const anime = await getAnimeDetails(id);

    return (
      <div className="theme-anime min-h-screen bg-bg-primary pb-12 animate-fade-in">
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
          playUrl={`/anime/${id}/watch`}
        />

        <div className="max-w-[1400px] mx-auto mt-8 px-4 md:px-8 space-y-12">
          {anime.recommendations?.nodes && anime.recommendations.nodes.length > 0 && (
            <ContentRow title="Recommended Anime">
              {anime.recommendations.nodes.map((node) => {
                const item = mapAniListToMediaItem(node.mediaRecommendation);
                return (
                  <MediaCard
                    key={`rec-${item.id}`}
                    id={item.id}
                    title={item.title || item.name || ''}
                    posterPath={item.poster_path}
                    voteAverage={item.vote_average}
                    releaseDate={item.first_air_date}
                    mediaType="anime"
                  />
                );
              })}
            </ContentRow>
          )}
        </div>
      </div>
    );
  } catch (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-accent-red mb-4">Error Loading Anime</h1>
          <Link 
            href="/anime"
            className="inline-block px-6 py-2 bg-bg-secondary hover:bg-bg-hover text-white rounded transition-colors"
          >
            Go Back
          </Link>
        </div>
      </div>
    );
  }
}
