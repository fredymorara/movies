import { Metadata } from 'next';
import { getTVDetails, getImageUrl } from '@/lib/tmdb';

export const revalidate = 21600;



export async function generateMetadata(props: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const params = await props.params;
  const id = Number(params.id);

  try {
    const tvShow = await getTVDetails(id);
    
    if (!tvShow) {
      return { title: 'TV Show Not Found' };
    }

    const imageUrl = getImageUrl(tvShow.backdrop_path || tvShow.poster_path, 'w1280');
    const title = tvShow.name || 'TV Show';
    const description = tvShow.overview || `Watch ${title} on Flic Movies`;

    return {
      title,
      description,
      openGraph: {
        title,
        description,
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
    return { title: 'TV Show Details' };
  }
}

export default function TVLayout({ children }: { children: React.ReactNode }) {
  return children;
}
