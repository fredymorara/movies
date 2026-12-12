import { Metadata } from 'next';
import { getMovieDetails, getImageUrl } from '@/lib/tmdb';

export const revalidate = 21600;


export async function generateMetadata(props: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const params = await props.params;
  const id = Number(params.id);

  try {
    const movie = await getMovieDetails(id);
    
    if (!movie) {
      return { title: 'Movie Not Found' };
    }

    const imageUrl = getImageUrl(movie.backdrop_path || movie.poster_path, 'w1280');
    const title = movie.title || 'Movie';
    const description = movie.overview || `Watch ${title} on Flic Movies`;

    return {
      title,
      description,
      openGraph: {
        title,
        description,
        type: 'video.movie',
        images: [
          {
            url: imageUrl,
            width: 1280,
            height: 720,
            alt: title,
          },
        ],
      },
      twitter: {
        card: 'summary_large_image',
        title,
        description,
        images: [imageUrl],
      },
    };
  } catch {
    return { title: 'Movie Details' };
  }
}

export default function MovieLayout({ children }: { children: React.ReactNode }) {
  return children;
}
