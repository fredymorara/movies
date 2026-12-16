import type { Metadata } from 'next';
import { getGenres } from '@/lib/tmdb';
import { CategoryTile } from '@/components/CategoryTile';
import type { Genre } from '@/lib/tmdb-types';
import { APP_NAME, DEFAULT_OG_IMAGE } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Browse by Genre',
  description: 'Explore movies and TV shows by genre on Flic Movies.',
  alternates: {
    canonical: '/genres',
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    siteName: APP_NAME,
    title: 'Browse by Genre',
    description: 'Explore movies and TV shows by genre on Flic Movies.',
    url: '/genres',
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Browse by Genre',
    description: 'Explore movies and TV shows by genre on Flic Movies.',
    images: ['/twitter-image'],
  },
};

export const revalidate = 86400;

function GenreGrid({ genres, type }: { genres: Genre[]; type: 'movie' | 'tv' }) {
  const accent = type === 'movie' ? 'red' : 'green';
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5 gap-3.5 md:gap-5 animate-fade-in">
      <CategoryTile
        title={`All ${type === 'movie' ? 'Movies' : 'TV Shows'}`}
        href={`/genre/${type}/all`}
        accent={accent}
      />
      {genres.map((genre) => (
        <CategoryTile
          key={genre.id}
          title={genre.name}
          href={`/genre/${type}/${genre.id}`}
          accent={accent}
        />
      ))}
    </div>
  );
}

export default async function GenresPage() {
  const [movieData, tvData] = await Promise.all([
    getGenres('movie').catch(() => ({ genres: [] })),
    getGenres('tv').catch(() => ({ genres: [] })),
  ]);

  return (
    <div className="relative min-h-screen overflow-x-clip">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-[radial-gradient(ellipse_at_top,rgba(225,29,72,0.14),transparent_68%)] z-0"
      />
      <div className="relative z-10 pt-24 pb-16 max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12">
        <h1 className="text-3xl md:text-5xl font-outfit font-bold text-center mb-12 tracking-tight">
          Browse by Genre
        </h1>

        <section className="mb-14">
          <h2 className="inline-flex items-center gap-2.5 text-xl md:text-2xl font-outfit font-bold text-white mb-6 tracking-tight">
            <span className="h-5 w-1 rounded-full bg-accent-red shadow-[0_0_12px_rgba(225,29,72,0.65)]" aria-hidden="true" />
            Movie Genres
          </h2>
          <GenreGrid genres={movieData.genres} type="movie" />
        </section>

        <section>
          <h2 className="inline-flex items-center gap-2.5 text-xl md:text-2xl font-outfit font-bold text-white mb-6 tracking-tight">
            <span className="h-5 w-1 rounded-full bg-accent-green shadow-[0_0_12px_rgba(16,185,129,0.65)]" aria-hidden="true" />
            TV Show Genres
          </h2>
          <GenreGrid genres={tvData.genres} type="tv" />
        </section>
      </div>
    </div>
  );
}
