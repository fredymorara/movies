import type { Metadata } from 'next';
import { getTVDetails, getTitleLogo } from '@/lib/tmdb';
import { TVWatchView } from '@/components/TVWatchView';
import { NotFoundState } from '@/components/NotFoundState';

export const dynamic = 'force-dynamic';

export async function generateMetadata(props: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id: idParam } = await props.params;
  const id = Number(idParam);

  let title = 'Watch TV Show';
  if (Number.isInteger(id) && id > 0) {
    try {
      const tvShow = await getTVDetails(id);
      if (tvShow?.name) {
        title = `Watch ${tvShow.name}`;
      }
    } catch {
      // Fall back to generic title when TMDB is unavailable
    }
  }

  return {
    title,
    robots: {
      index: false,
      follow: true,
    },
  };
}

export default async function TVWatchPage(props: {
  params: Promise<{ id: string }>;
}) {
  const { id: idParam } = await props.params;
  const id = Number(idParam);

  let tvShow = null;
  let logoPath: string | null = null;
  if (Number.isInteger(id) && id > 0) {
    try {
      const [tvResult, logoResult] = await Promise.all([
        getTVDetails(id),
        getTitleLogo('tv', id),
      ]);
      tvShow = tvResult;
      logoPath = logoResult;
    } catch {
      tvShow = null;
    }
  }

  if (!tvShow) {
    return (
      <NotFoundState
        title="TV Show Not Found"
        description="We couldn't load the details for this show. It may have been removed or the ID is invalid."
      />
    );
  }

  return <TVWatchView tvShow={tvShow} logoPath={logoPath} />;
}
