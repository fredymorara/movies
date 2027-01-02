import type { Metadata } from 'next';
import { getGenres, getPopular, getTopRated, getTrending } from '@/lib/tmdb';
import { CategoryTile } from '@/components/CategoryTile';
import type { Genre, MediaItem } from '@/lib/tmdb-types';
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
    images: ['/og-image.png'],
  },
};

export const revalidate = 86400;

const FALLBACK_GRADIENTS = [
  'from-rose-900/80 via-red-950/60 to-surface-1',
  'from-emerald-900/80 via-teal-950/60 to-surface-1',
  'from-indigo-900/80 via-slate-900/60 to-surface-1',
  'from-amber-900/75 via-orange-950/60 to-surface-1',
  'from-cyan-900/80 via-sky-950/60 to-surface-1',
  'from-violet-900/80 via-purple-950/60 to-surface-1',
];

function getFallbackGradient(id: number) {
  return FALLBACK_GRADIENTS[Math.abs(id * 13) % FALLBACK_GRADIENTS.length];
}

function fulfilled<T>(result: PromiseSettledResult<T>, fallback: T): T {
  return result.status === 'fulfilled' ? result.value : fallback;
}

function buildGenreTiles(genres: Genre[], pool: MediaItem[]) {
  const usedBackdrops = new Set<string>();

  const leadItem = pool.find((item) => Boolean(item.backdrop_path));
  const leadBackdrop = leadItem?.backdrop_path ?? null;
  if (leadBackdrop) {
    usedBackdrops.add(leadBackdrop);
  }

  const tiles = genres.map((genre) => {
    const match = pool.find(
      (item) =>
        item.backdrop_path &&
        item.genre_ids?.includes(genre.id) &&
        !usedBackdrops.has(item.backdrop_path)
    );
    if (match?.backdrop_path) {
      usedBackdrops.add(match.backdrop_path);
    }
    return {
      genre,
      backdropPath: match?.backdrop_path ?? null,
      fallbackGradient: getFallbackGradient(genre.id),
    };
  });

  return { leadBackdrop, tiles };
}

function GenreGrid({
  genres,
  type,
  pool,
}: {
  genres: Genre[];
  type: 'movie' | 'tv';
  pool: MediaItem[];
}) {
  const accent = type === 'movie' ? 'red' : 'green';
  const { leadBackdrop, tiles } = buildGenreTiles(genres, pool);

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-5 gap-2.5 sm:gap-3.5 md:gap-5 animate-fade-in">
      <CategoryTile
        title={`All ${type === 'movie' ? 'Movies' : 'TV Shows'}`}
        href={`/genre/${type}/all`}
        backdropPath={leadBackdrop}
        accent={accent}
        fallbackGradient={
          accent === 'red'
            ? 'from-accent-red/50 via-red-950/60 to-surface-1'
            : 'from-accent-green/50 via-emerald-950/60 to-surface-1'
        }
      />
      {tiles.map(({ genre, backdropPath, fallbackGradient }) => (
        <CategoryTile
          key={genre.id}
          title={genre.name}
          href={`/genre/${type}/${genre.id}`}
          backdropPath={backdropPath}
          accent={accent}
          fallbackGradient={fallbackGradient}
        />
      ))}
    </div>
  );
}

export default async function GenresPage() {
  const emptyList = { page: 1, results: [] as MediaItem[], total_pages: 0, total_results: 0 };

  const [
    movieGenresRes,
    tvGenresRes,
    trendingMovieRes,
    popularMovieRes,
    topRatedMovieRes,
    trendingTvRes,
    popularTvRes,
    topRatedTvRes,
  ] = await Promise.allSettled([
    getGenres('movie'),
    getGenres('tv'),
    getTrending('movie', 'week'),
    getPopular('movie'),
    getTopRated('movie'),
    getTrending('tv', 'week'),
    getPopular('tv'),
    getTopRated('tv'),
  ]);

  const movieGenres = fulfilled(movieGenresRes, { genres: [] }).genres;
  const tvGenres = fulfilled(tvGenresRes, { genres: [] }).genres;

  const moviePool: MediaItem[] = [
    ...fulfilled(trendingMovieRes, emptyList).results,
    ...fulfilled(popularMovieRes, emptyList).results,
    ...fulfilled(topRatedMovieRes, emptyList).results,
  ];
  const tvPool: MediaItem[] = [
    ...fulfilled(trendingTvRes, emptyList).results,
    ...fulfilled(popularTvRes, emptyList).results,
    ...fulfilled(topRatedTvRes, emptyList).results,
  ];

  return (
    <div className="relative min-h-screen overflow-x-clip">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-[radial-gradient(ellipse_at_top,rgba(225,29,72,0.14),transparent_68%)] z-0"
      />
      <div className="relative z-10 pt-20 md:pt-24 pb-12 md:pb-16 max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12">
        <h1 className="text-2xl sm:text-3xl md:text-5xl font-outfit font-bold text-left md:text-center mb-6 md:mb-12 tracking-tight">
          Browse by Genre
        </h1>

        <section className="mb-10 md:mb-14">
          <h2 className="inline-flex items-center gap-2.5 text-xl md:text-2xl font-outfit font-bold text-white mb-6 tracking-tight">
            <span className="h-5 w-1 rounded-full bg-accent-red shadow-[0_0_12px_rgba(225,29,72,0.65)]" aria-hidden="true" />
            Movie Genres
          </h2>
          <GenreGrid genres={movieGenres} type="movie" pool={moviePool} />
        </section>

        <section>
          <h2 className="inline-flex items-center gap-2.5 text-xl md:text-2xl font-outfit font-bold text-white mb-6 tracking-tight">
            <span className="h-5 w-1 rounded-full bg-accent-green shadow-[0_0_12px_rgba(16,185,129,0.65)]" aria-hidden="true" />
            TV Show Genres
          </h2>
          <GenreGrid genres={tvGenres} type="tv" pool={tvPool} />
        </section>
      </div>
    </div>
  );
}
