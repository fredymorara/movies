import { CalendarClock } from 'lucide-react';
import type { NextEpisode } from '@/lib/tmdb-types';

interface NextEpisodeNoticeProps {
  episode: NextEpisode | null | undefined;
  align?: 'left' | 'center';
}

export const NextEpisodeNotice = ({
  episode,
  align = 'center',
}: NextEpisodeNoticeProps) => {
  if (!episode?.air_date) return null;

  const airDate = new Date(`${episode.air_date}T00:00:00`);
  if (Number.isNaN(airDate.getTime()) || airDate <= new Date()) return null;

  const formattedDate = new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
  }).format(airDate);

  return (
    <div className={`${align === 'center' ? 'mx-auto' : ''} flex w-fit max-w-full items-center gap-3 rounded-full border border-accent-red/30 bg-accent-red/10 px-5 py-3 text-left text-sm text-zinc-300`}>
      <CalendarClock className="mt-0.5 shrink-0 text-accent-red" size={18} aria-hidden="true" />
      <p>
        <strong className="font-semibold text-white">Next episode:</strong>{' '}
        S{episode.season_number} E{episode.episode_number} · {episode.name} arrives on{' '}
        <time dateTime={episode.air_date} className="font-semibold text-white">
          {formattedDate}
        </time>
        .
      </p>
    </div>
  );
};
