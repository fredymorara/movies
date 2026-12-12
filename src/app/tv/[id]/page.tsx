import { getTVDetails } from '@/lib/tmdb';
import { DetailHero } from '@/components/DetailHero';
import { CastCarousel } from '@/components/CastCarousel';
import { ContentRow } from '@/components/ContentRow';
import { MediaCard } from '@/components/MediaCard';
import { NotFoundState } from '@/components/NotFoundState';
import type { MediaItem } from '@/lib/tmdb-types';

export const revalidate = 21600;

export default async function TVPage(props: { params: Promise<{ id: string }> }) {
  const { id: idParam } = await props.params;
  const id = Number(idParam);

  let tvShow = null;
  if (Number.isInteger(id) && id > 0) {
    try {
      tvShow = await getTVDetails(id);
    } catch {
      tvShow = null;
    }
  }

  if (!tvShow) {
    return (
      <NotFoundState
        title="TV Show Not Found"
        description="We couldn't load the details for this show. It may have been removed or the ID is invalid."
      />
    );
  }

  const trailerKey =
    tvShow.videos?.results?.find(
      (video) => video.site === 'YouTube' && video.type === 'Trailer'
    )?.key ??
    tvShow.videos?.results?.find(
      (video) => video.site === 'YouTube' && video.type === 'Teaser'
    )?.key;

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
        playUrl={`/tv/${id}/watch`}
        trailerKey={trailerKey}
        nextEpisode={tvShow.next_episode_to_air}
      />

      <div className="max-w-350 mx-auto mt-8 px-4 md:px-8 flex flex-col gap-12">
        {tvShow.credits?.cast && tvShow.credits.cast.length > 0 && (
          <CastCarousel cast={tvShow.credits.cast} />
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
