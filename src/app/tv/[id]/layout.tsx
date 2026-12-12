import { Metadata } from 'next';
import { getTVDetails, getImageUrl } from '@/lib/tmdb';
import { APP_NAME } from '@/lib/seo';

export const revalidate = 21600;



export async function generateMetadata(props: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const params = await props.params;
  const id = Number(params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return {
      title: 'TV Show Not Found',
      robots: { index: false, follow: false },
    };
  }

  try {
    const tvShow = await getTVDetails(id);

    if (!tvShow) {
      return {
        title: 'TV Show Not Found',
        robots: { index: false, follow: false },
      };
    }

    const imageUrl = getImageUrl(tvShow.backdrop_path || tvShow.poster_path, 'w1280');
    const title = tvShow.name || 'TV Show';
    const description = tvShow.overview || `Watch ${title} on Flic Movies`;
    const canonicalPath = `/tv/${id}`;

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
        type: 'video.tv_show',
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
      title: 'TV Show Details',
      alternates: { canonical: `/tv/${id}` },
    };
  }
}

export default function TVLayout({ children }: { children: React.ReactNode }) {
  return children;
}
