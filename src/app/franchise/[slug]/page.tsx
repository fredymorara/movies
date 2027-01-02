import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { MediaCard } from '@/components/MediaCard';
import { getFranchiseBySlug, FRANCHISES } from '@/lib/franchises';
import {
  getCollection,
  getTVShowBasic,
  getTMDBListItems,
  getBackdropUrl,
} from '@/lib/tmdb';
import { APP_NAME, DEFAULT_OG_IMAGE, SITE_URL, serializeJsonLd } from '@/lib/seo';
import type { MediaItem } from '@/lib/tmdb-types';

export const revalidate = 86400;
export const dynamic = 'force-static';

type FranchisePageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return FRANCHISES.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: FranchisePageProps): Promise<Metadata> {
  const { slug } = await params;
  const franchise = getFranchiseBySlug(slug);

  if (!franchise) {
    return {
      title: 'Franchise Not Found',
      robots: { index: false, follow: false },
    };
  }

  return {
    title: franchise.name,
    description: franchise.description,
    alternates: { canonical: `/franchise/${franchise.slug}` },
    robots: { index: true, follow: true },
    openGraph: {
      type: 'website',
      title: franchise.name,
      description: franchise.description,
      url: `/franchise/${franchise.slug}`,
      siteName: APP_NAME,
      images: [DEFAULT_OG_IMAGE],
    },
    twitter: {
      card: 'summary_large_image',
      title: franchise.name,
      description: franchise.description,
      images: ['/og-image.png'],
    },
  };
}

function getYear(date?: string) {
  return date ? Number(date.slice(0, 4)) : Number.MAX_SAFE_INTEGER;
}

export default async function FranchisePage({ params }: FranchisePageProps) {
  const { slug } = await params;
  const franchise = getFranchiseBySlug(slug);
  if (!franchise) notFound();

  const [collectionResults, listResults, showResults] = await Promise.all([
    Promise.allSettled(
      franchise.collectionIds.map((id) => getCollection(id))
    ),
    Promise.allSettled(
      franchise.tmdbListId
        ? [getTMDBListItems(franchise.tmdbListId)]
        : [Promise.resolve([] as MediaItem[])]
    ),
    Promise.allSettled(franchise.tvShowIds.map((id) => getTVShowBasic(id))),
  ]);
  const collections = collectionResults.flatMap((result) =>
    result.status === 'fulfilled' ? [result.value] : []
  );
  const listResult = listResults[0];
  const list =
    listResult?.status === 'fulfilled' ? listResult.value : undefined;
  const moviesById = new Map<number, MediaItem>();
  const showsById = new Map<number, MediaItem>();

  for (const collection of collections) {
    for (const movie of collection.parts ?? []) {
      moviesById.set(movie.id, movie);
    }
  }
  for (const item of list ?? []) {
    if (item.media_type === 'movie') moviesById.set(item.id, item);
    if (item.media_type === 'tv') showsById.set(item.id, item);
  }
  for (const result of showResults) {
    if (result.status === 'fulfilled') {
      showsById.set(result.value.id, { ...result.value, media_type: 'tv' });
    }
  }

  const movies = [...moviesById.values()].sort((a, b) =>
    (a.release_date || '').localeCompare(b.release_date || '')
  );
  const shows = [...showsById.values()];
  const failedShowCount = showResults.filter(
    (result) => result.status === 'rejected'
  ).length;
  const hasLoadError =
    collectionResults.some((result) => result.status === 'rejected') ||
    listResult?.status === 'rejected' ||
    failedShowCount > 0;
  const backdropPath =
    collections.find((collection) => collection.backdrop_path)?.backdrop_path ??
    null;

  const items = [
    ...movies.map((movie) => ({
      name: movie.title || 'Untitled movie',
      url: `${SITE_URL}/movie/${movie.id}`,
    })),
    ...shows.map((show) => ({
      name: show.name || 'Untitled series',
      url: `${SITE_URL}/tv/${show.id}`,
    })),
  ];
  const franchiseJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: franchise.name,
    description: franchise.description,
    url: `${SITE_URL}/franchise/${franchise.slug}`,
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: items.map((item, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: item.name,
        url: item.url,
      })),
    },
  };

  return (
    <div className="min-h-screen overflow-x-clip bg-bg-primary pb-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(franchiseJsonLd) }}
      />

      <header
        className="relative flex min-h-[25rem] items-end overflow-hidden border-b border-white/10 bg-surface-1 pt-24 md:min-h-[32rem]"
        style={
          backdropPath
            ? {
                backgroundImage: `linear-gradient(90deg, rgba(3,3,5,.96) 0%, rgba(3,3,5,.78) 48%, rgba(3,3,5,.3) 100%), linear-gradient(0deg, rgba(3,3,5,.92), transparent 70%), url("${getBackdropUrl(backdropPath, 'w1280')}")`,
                backgroundPosition: 'center',
                backgroundSize: 'cover',
              }
            : undefined
        }
      >
        <div className="mx-auto w-full max-w-[1680px] px-4 pb-10 sm:px-6 md:pb-14 lg:px-10 xl:px-12">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-accent-red-light">
            Franchise guide
          </p>
          <h1 className="mb-4 max-w-4xl font-outfit text-4xl font-bold tracking-tight text-white sm:text-5xl md:text-7xl">
            {franchise.name}
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-zinc-300 sm:text-base md:text-lg">
            {franchise.intro}
          </p>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-zinc-400">
            {franchise.description}
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-[1680px] px-4 pt-8 sm:px-6 md:pt-10 lg:px-10 xl:px-12">
        {hasLoadError && (
          <p role="status" className="mb-8 text-sm text-zinc-400">
            Some titles could not be loaded right now
            {failedShowCount > 0
              ? ` (${failedShowCount} series unavailable)`
              : ''}
            . Please try again later.
          </p>
        )}

        {movies.length > 0 && (
          <section aria-labelledby="franchise-films" className="mb-10 md:mb-14">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-2 border-b border-white/10 pb-4">
              <div>
                <p className="mb-1 text-xs font-semibold uppercase tracking-[0.16em] text-zinc-500">
                  In release order
                </p>
                <h2
                  id="franchise-films"
                  className="font-outfit text-2xl font-bold text-white md:text-3xl"
                >
                  The films
                </h2>
              </div>
              <span className="text-sm text-zinc-500">
                {movies.length} {movies.length === 1 ? 'film' : 'films'}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3.5 md:grid-cols-4 md:gap-5 lg:grid-cols-6 2xl:grid-cols-7">
              {movies.map((movie) => (
                <MediaCard
                  key={movie.id}
                  id={movie.id}
                  title={movie.title || ''}
                  posterPath={movie.poster_path}
                  voteAverage={movie.vote_average}
                  releaseDate={movie.release_date}
                  mediaType="movie"
                />
              ))}
            </div>
          </section>
        )}

        {shows.length > 0 && (
          <section aria-labelledby="franchise-series" className="mb-10 md:mb-14">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-2 border-b border-white/10 pb-4">
              <div>
                <p className="mb-1 text-xs font-semibold uppercase tracking-[0.16em] text-zinc-500">
                  Stories beyond the films
                </p>
                <h2
                  id="franchise-series"
                  className="font-outfit text-2xl font-bold text-white md:text-3xl"
                >
                  The series
                </h2>
              </div>
              <span className="text-sm text-zinc-500">
                {shows.length} {shows.length === 1 ? 'series' : 'series'}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3.5 md:grid-cols-4 md:gap-5 lg:grid-cols-6 2xl:grid-cols-7">
              {shows
                .sort((a, b) => getYear(a.first_air_date) - getYear(b.first_air_date))
                .map((show) => (
                  <MediaCard
                    key={show.id}
                    id={show.id}
                    title={show.name || ''}
                    posterPath={show.poster_path}
                    voteAverage={show.vote_average}
                    releaseDate={show.first_air_date}
                    mediaType="tv"
                  />
                ))}
            </div>
          </section>
        )}

        {movies.length === 0 && shows.length === 0 && !hasLoadError && (
          <p className="py-12 text-center text-zinc-400">
            No titles are available in this franchise yet.
          </p>
        )}
      </main>
    </div>
  );
}
