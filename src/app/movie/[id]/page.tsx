import { getMovieDetails, getImageUrl, getTitleLogo } from '@/lib/tmdb';
import { SITE_URL, serializeJsonLd } from '@/lib/seo';
import { isMovieAvailableToStream } from '@/lib/tmdb-filter';
import { AmbientBackdrop } from '@/components/AmbientBackdrop';
import { DetailHero } from '@/components/DetailHero';
import { CastCarousel } from '@/components/CastCarousel';
import { ContentRow } from '@/components/ContentRow';
import { MediaCard } from '@/components/MediaCard';
import { NotFoundState } from '@/components/NotFoundState';
import type { MediaItem } from '@/lib/tmdb-types';

export const dynamic = 'force-static';
export const revalidate = 604800;

export async function generateStaticParams() {
  return [];
}

export default async function MoviePage(props: { params: Promise<{ id: string }> }) {
  const { id: idParam } = await props.params;
  const id = Number(idParam);

  let movie = null;
  let logoPath: string | null = null;
  if (Number.isInteger(id) && id > 0) {
    try {
      const [movieResult, logoResult] = await Promise.all([
        getMovieDetails(id),
        getTitleLogo('movie', id),
      ]);
      movie = movieResult;
      logoPath = logoResult;
    } catch {
      movie = null;
    }
  }

  if (!movie) {
    return (
      <NotFoundState
        title="Movie Not Found"
        description="We couldn't load the details for this movie. It may have been removed or the ID is invalid."
      />
    );
  }

  const isAvailable = isMovieAvailableToStream(movie.release_dates);

  const trailerKey =
    movie.videos?.results?.find(
      (video) => video.site === 'YouTube' && video.type === 'Trailer'
    )?.key ??
    movie.videos?.results?.find(
      (video) => video.site === 'YouTube' && video.type === 'Teaser'
    )?.key;

  const voteCount =
    'vote_count' in movie && typeof movie.vote_count === 'number' ? movie.vote_count : 0;
  const movieJsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Movie',
    name: movie.title,
    description: movie.overview || `Watch ${movie.title} on Flic Movies`,
    url: `${SITE_URL}/movie/${id}`,
    ...(movie.poster_path || movie.backdrop_path
      ? { image: getImageUrl(movie.backdrop_path || movie.poster_path, 'w1280') }
      : {}),
    ...(movie.release_date ? { datePublished: movie.release_date } : {}),
    ...(movie.genres?.length ? { genre: movie.genres.map((g) => g.name) } : {}),
    ...(movie.vote_average > 0 && voteCount > 0
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: Number(movie.vote_average.toFixed(1)),
            bestRating: 10,
            ratingCount: voteCount,
          },
        }
      : {}),
  };

  return (
    <div className="relative min-h-screen pb-12 overflow-x-clip bg-bg-primary animate-fade-in">
      <AmbientBackdrop
        backdropPath={movie.backdrop_path || movie.poster_path}
        heightClassName="h-[155svh]"
        intensity="hero"
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(movieJsonLd) }}
      />
      <DetailHero
        id={movie.id}
        title={movie.title}
        tagline={movie.tagline}
        backdropPath={movie.backdrop_path}
        posterPath={movie.poster_path}
        logoPath={logoPath}
        voteAverage={movie.vote_average}
        runtime={movie.runtime}
        releaseDate={movie.release_date}
        genres={movie.genres || []}
        overview={movie.overview}
        mediaType="movie"
        playUrl={`/movie/${id}/watch`}
        trailerKey={trailerKey}
        availabilityNotice={!isAvailable}
      />

      <div className="relative z-10 max-w-350 mx-auto mt-8 px-4 md:px-8 flex flex-col gap-12">
        {movie.credits?.cast && movie.credits.cast.length > 0 && (
          <CastCarousel
            cast={movie.credits.cast.slice(0, 20).map(({ id, name, character, profile_path }) => ({
              id,
              name,
              character,
              profile_path,
            }))}
          />
        )}

        {movie.recommendations?.results && movie.recommendations.results.length > 0 && (
          <ContentRow title="Recommended For You">
            {movie.recommendations.results.map((item: MediaItem) => (
              <MediaCard
                key={`rec-${item.id}`}
                id={item.id}
                title={item.title || ''}
                posterPath={item.poster_path}
                voteAverage={item.vote_average}
                releaseDate={item.release_date}
                mediaType="movie"
              />
            ))}
          </ContentRow>
        )}
      </div>
    </div>
  );
}
