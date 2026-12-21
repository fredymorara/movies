import { Metadata } from 'next';
import { getMovieDetails, getImageUrl } from '@/lib/tmdb';
import { APP_NAME } from '@/lib/seo';

export const revalidate = 604800;


export async function generateMetadata(props: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const params = await props.params;
  const id = Number(params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return {
      title: 'Movie Not Found',
      robots: { index: false, follow: false },
    };
  }

  try {
    const movie = await getMovieDetails(id);

    if (!movie) {
      return {
        title: 'Movie Not Found',
        robots: { index: false, follow: false },
      };
    }

    const imageUrl = getImageUrl(movie.backdrop_path || movie.poster_path, 'w1280');
    const title = movie.title || 'Movie';
    const description = movie.overview || `Watch ${title} on Flic Movies`;
    const canonicalPath = `/movie/${id}`;

    return {
      title,
      description,
      alternates: {
        canonical: canonicalPath,
      },
      openGraph: {
        title,
        description,
        url: canonicalPath,
        siteName: APP_NAME,
        locale: 'en_US',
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
    return {
      title: 'Movie Details',
      alternates: { canonical: `/movie/${id}` },
    };
  }
}

export default function MovieLayout({ children }: { children: React.ReactNode }) {
  return children;
}
