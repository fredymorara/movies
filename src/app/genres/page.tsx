import type { Metadata } from 'next';
import Link from 'next/link';
import { getGenres } from '@/lib/tmdb';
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

function getGradientForId(id: number) {
  const colors = [
    'from-red-900/40 to-red-600/40',
    'from-green-900/40 to-green-600/40',
    'from-blue-900/40 to-blue-600/40',
    'from-purple-900/40 to-purple-600/40',
    'from-orange-900/40 to-orange-600/40',
    'from-teal-900/40 to-teal-600/40',
  ];
  const index = (id * 13) % colors.length;
  return colors[index];
}

function GenreGrid({ genres, type }: { genres: Genre[]; type: 'movie' | 'tv' }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6 animate-fade-in">
      <Link
        href={`/genre/${type}/all`}
        className="group relative h-32 md:h-40 rounded-xl overflow-hidden bg-bg-secondary border border-border hover:border-white/40 hover:scale-105 transition-all duration-300 flex items-center justify-center shadow-lg"
      >
        <div className="absolute inset-0 bg-linear-to-br from-zinc-800/50 to-zinc-600/50 group-hover:opacity-80 transition-opacity" />
        <h3 className="relative z-10 text-xl md:text-2xl font-bold text-white tracking-wide">
          All {type === 'movie' ? 'Movies' : 'TV Shows'}
        </h3>
      </Link>

      {genres.map((genre) => (
        <Link
          key={genre.id}
          href={`/genre/${type}/${genre.id}`}
          className="group relative h-32 md:h-40 rounded-xl overflow-hidden bg-bg-secondary border border-border hover:border-white/40 hover:scale-105 transition-all duration-300 flex items-center justify-center shadow-lg"
        >
          <div
            className={`absolute inset-0 bg-linear-to-br ${getGradientForId(genre.id)} group-hover:opacity-100 opacity-70 transition-opacity`}
          />
          <h3 className="relative z-10 text-xl md:text-2xl font-bold text-white tracking-wide group-hover:scale-110 transition-transform text-center px-4">
            {genre.name}
          </h3>
        </Link>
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
    <div className="min-h-screen pt-24 pb-16 max-w-7xl mx-auto px-4 md:px-8">
      <h1 className="text-3xl md:text-5xl font-outfit font-bold text-center mb-12">
        Browse by Genre
      </h1>

      <div className="mb-16">
        <h2 className="text-2xl md:text-3xl font-outfit font-bold text-white mb-8 pl-4 border-l-4 border-accent-red">
          Movie Genres
        </h2>
        <GenreGrid genres={movieData.genres} type="movie" />
      </div>

      <div>
        <h2 className="text-2xl md:text-3xl font-outfit font-bold text-white mb-8 pl-4 border-l-4 border-accent-green">
          TV Show Genres
        </h2>
        <GenreGrid genres={tvData.genres} type="tv" />
      </div>
    </div>
  );
}
