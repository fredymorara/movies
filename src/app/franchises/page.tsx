import type { Metadata } from 'next';
import { CategoryTile } from '@/components/CategoryTile';
import { FRANCHISES } from '@/lib/franchises';
import { getCollection } from '@/lib/tmdb';
import { APP_NAME, DEFAULT_OG_IMAGE } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Movie & TV Franchises',
  description:
    'Explore dedicated guides to major movie and TV franchises, with their films, series, and stories in one place.',
  alternates: { canonical: '/franchises' },
  robots: { index: true, follow: true },
  openGraph: {
    type: 'website',
    siteName: APP_NAME,
    title: 'Movie & TV Franchises',
    description:
      'Explore dedicated guides to major movie and TV franchises, with their films, series, and stories in one place.',
    url: '/franchises',
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Movie & TV Franchises',
    description:
      'Explore dedicated guides to major movie and TV franchises, with their films, series, and stories in one place.',
    images: ['/og-image.png'],
  },
};

export const revalidate = 86400;

export default async function FranchisesPage() {
  const collectionResults = await Promise.allSettled(
    FRANCHISES.map(({ collectionIds }) => getCollection(collectionIds[0]))
  );
  const hasCollectionError = collectionResults.some(
    (result) => result.status === 'rejected'
  );

  return (
    <div className="min-h-screen overflow-x-clip bg-bg-primary">
      <div className="mx-auto max-w-[1680px] px-4 pb-14 pt-24 sm:px-6 lg:px-10 xl:px-12">
        <header className="mb-8 max-w-3xl border-b border-white/10 pb-6 md:mb-10">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-accent-red-light">
            The worlds you love
          </p>
          <h1 className="mb-3 font-outfit text-3xl font-bold tracking-tight text-white sm:text-4xl md:text-5xl">
            Movie &amp; TV Franchises
          </h1>
          <p className="text-sm leading-relaxed text-zinc-400 sm:text-base">
            Find the films, series, and essential details for each universe in one
            dedicated guide. We&apos;re starting with a few fan-favorite worlds and
            will keep adding more.
          </p>
        </header>

        {hasCollectionError && (
          <p role="status" className="mb-6 text-sm text-zinc-400">
            Some franchise artwork could not be loaded. The guides are still
            available below.
          </p>
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
          {FRANCHISES.map((franchise, index) => {
            const result = collectionResults[index];
            const collection =
              result?.status === 'fulfilled' ? result.value : undefined;

            return (
              <CategoryTile
                key={franchise.slug}
                title={franchise.name}
                href={`/franchise/${franchise.slug}`}
                backdropPath={
                  collection?.backdrop_path ?? collection?.poster_path ?? null
                }
                fallbackGradient="from-accent-red/30 via-surface-1/70 to-surface-1"
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
