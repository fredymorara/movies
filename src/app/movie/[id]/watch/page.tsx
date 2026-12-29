import type { Metadata } from 'next';
import { getMovieDetails, getTitleLogo } from '@/lib/tmdb';
import { isMovieAvailableToStream } from '@/lib/tmdb-filter';
import { MovieWatchView } from '@/components/MovieWatchView';
import { NotFoundState } from '@/components/NotFoundState';

export const dynamic = 'force-dynamic';

export async function generateMetadata(props: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id: idParam } = await props.params;
  const id = Number(idParam);

  let title = 'Watch Movie';
  if (Number.isInteger(id) && id > 0) {
    try {
      const movie = await getMovieDetails(id);
      if (movie?.title) {
        title = `Watch ${movie.title}`;
      }
    } catch {
      // Fall back to generic title when TMDB is unavailable
    }
  }

  return {
    title,
    robots: {
      index: false,
      follow: true,
    },
  };
}

export default async function MovieWatchPage(props: {
  params: Promise<{ id: string }>;
}) {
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
  return <MovieWatchView movie={movie} isAvailable={isAvailable} logoPath={logoPath} />;
}
