import { getTVDetails } from '@/lib/tmdb';
import { TVWatchView } from '@/components/TVWatchView';
import { NotFoundState } from '@/components/NotFoundState';

export const revalidate = 21600;

export default async function TVWatchPage(props: {
  params: Promise<{ id: string }>;
}) {
  const { id: idParam } = await props.params;
  const id = Number(idParam);

  let tvShow = null;
  if (Number.isInteger(id) && id > 0) {
    try {
      tvShow = await getTVDetails(id);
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

  return <TVWatchView tvShow={tvShow} />;
}
