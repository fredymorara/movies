import { getMovieDetails } from '@/lib/tmdb';
import { isMovieAvailableToStream } from '@/lib/tmdb-filter';
import { MovieWatchView } from '@/components/MovieWatchView';
import { NotFoundState } from '@/components/NotFoundState';

export const revalidate = 21600;

export default async function MovieWatchPage(props: {
  params: Promise<{ id: string }>;
}) {
  const { id: idParam } = await props.params;
  const id = Number(idParam);

  let movie = null;
  if (Number.isInteger(id) && id > 0) {
    try {
      movie = await getMovieDetails(id);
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
  return <MovieWatchView movie={movie} isAvailable={isAvailable} />;
}
