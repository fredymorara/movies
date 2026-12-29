import { getTVDetails, getImageUrl, getTitleLogo } from '@/lib/tmdb';
import { SITE_URL, serializeJsonLd } from '@/lib/seo';
import { AmbientBackdrop } from '@/components/AmbientBackdrop';
import { DetailHero } from '@/components/DetailHero';
import { CastCarousel } from '@/components/CastCarousel';
import { ContentRow } from '@/components/ContentRow';
import { MediaCard } from '@/components/MediaCard';
import { NotFoundState } from '@/components/NotFoundState';
import type { MediaItem } from '@/lib/tmdb-types';

export const dynamic = 'force-static';
export const revalidate = 86400;

export async function generateStaticParams() {
  return [];
}

export default async function TVPage(props: { params: Promise<{ id: string }> }) {
  const { id: idParam } = await props.params;
  const id = Number(idParam);

  let tvShow = null;
  let logoPath: string | null = null;
  if (Number.isInteger(id) && id > 0) {
    try {
      const [tvResult, logoResult] = await Promise.all([
        getTVDetails(id),
        getTitleLogo('tv', id),
      ]);
      tvShow = tvResult;
      logoPath = logoResult;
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

  const voteCount =
    'vote_count' in tvShow && typeof tvShow.vote_count === 'number' ? tvShow.vote_count : 0;
  const tvJsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'TVSeries',
    name: tvShow.name,
    description: tvShow.overview || `Watch ${tvShow.name} on Flic Movies`,
    url: `${SITE_URL}/tv/${id}`,
    ...(tvShow.poster_path || tvShow.backdrop_path
      ? { image: getImageUrl(tvShow.backdrop_path || tvShow.poster_path, 'w1280') }
      : {}),
    ...(tvShow.first_air_date ? { datePublished: tvShow.first_air_date } : {}),
    ...(tvShow.genres?.length ? { genre: tvShow.genres.map((g) => g.name) } : {}),
    ...(tvShow.vote_average > 0 && voteCount > 0
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: Number(tvShow.vote_average.toFixed(1)),
            bestRating: 10,
            ratingCount: voteCount,
          },
        }
      : {}),
  };

  return (
    <div className="relative min-h-screen pb-12 overflow-x-clip bg-bg-primary animate-fade-in">
      <AmbientBackdrop
        backdropPath={tvShow.backdrop_path || tvShow.poster_path}
        heightClassName="h-[155svh]"
        intensity="hero"
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(tvJsonLd) }}
      />
      <DetailHero
        id={tvShow.id}
        title={tvShow.name}
        tagline={tvShow.tagline}
        backdropPath={tvShow.backdrop_path}
        posterPath={tvShow.poster_path}
        logoPath={logoPath}
        voteAverage={tvShow.vote_average}
        releaseDate={tvShow.first_air_date}
        genres={tvShow.genres || []}
        overview={tvShow.overview}
        mediaType="tv"
        playUrl={`/tv/${id}/watch`}
        trailerKey={trailerKey}
        nextEpisode={tvShow.next_episode_to_air}
      />

      <div className="relative z-10 max-w-350 mx-auto mt-8 px-4 md:px-8 flex flex-col gap-12">
        {tvShow.credits?.cast && tvShow.credits.cast.length > 0 && (
          <CastCarousel
            cast={tvShow.credits.cast.slice(0, 20).map(({ id, name, character, profile_path }) => ({
              id,
              name,
              character,
              profile_path,
            }))}
          />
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
