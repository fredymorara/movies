import type { Metadata } from 'next';
import { getGenres } from '@/lib/tmdb';
import { APP_NAME, DEFAULT_OG_IMAGE } from '@/lib/seo';

export async function generateMetadata(props: {
  params: Promise<{ type: string; id: string }>;
}): Promise<Metadata> {
  const { type, id } = await props.params;
  const mediaType = type === 'tv' ? 'tv' : 'movie';
  const categoryLabel = mediaType === 'tv' ? 'TV Shows' : 'Movies';

  let title = `All ${categoryLabel}`;
  if (id !== 'all') {
    const genreId = Number(id);
    if (Number.isInteger(genreId) && genreId > 0) {
      const data = await getGenres(mediaType).catch(() => ({ genres: [] }));
      const genre = data.genres.find((g) => g.id === genreId);
      if (genre) {
        title = `${genre.name} ${categoryLabel}`;
      } else {
        title = `${categoryLabel} Genre`;
      }
    }
  }

  const description = `Browse and stream ${title.toLowerCase()} in HD on Flic Movies.`;
  const canonicalPath = `/genre/${mediaType}/${id}`;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      type: 'website',
      locale: 'en_US',
      siteName: APP_NAME,
      title,
      description,
      url: canonicalPath,
      images: [DEFAULT_OG_IMAGE],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ['/twitter-image'],
    },
  };
}

export default function GenreCategoryLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
