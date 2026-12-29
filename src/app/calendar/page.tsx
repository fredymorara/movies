import type { Metadata } from 'next';
import { Radio } from 'lucide-react';
import { TVCalendarView } from '@/components/TVCalendarView';
import { getCalendarDateKeys, getTVCalendar } from '@/lib/tv-calendar';
import { APP_NAME, DEFAULT_OG_IMAGE } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'TV Calendar',
  description: 'Track current and upcoming TV episodes on Flic Movies.',
  alternates: {
    canonical: '/calendar',
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    siteName: APP_NAME,
    title: 'TV Calendar',
    description: 'Track current and upcoming TV episodes on Flic Movies.',
    url: '/calendar',
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'TV Calendar',
    description: 'Track current and upcoming TV episodes on Flic Movies.',
    images: ['/og-image.png'],
  },
};

export const dynamic = 'force-static';
export const revalidate = 43200;

export default async function CalendarPage() {
  const [entries, dateKeys] = await Promise.all([
    getTVCalendar(14),
    Promise.resolve(getCalendarDateKeys(14)),
  ]);

  return (
    <div className="min-h-screen bg-bg-primary px-4 pb-20 pt-28 md:px-8 md:pt-36">
      <div className="w-full">
        <header className="mb-10 max-w-3xl">
          <div className="mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-accent-red">
            <Radio className="h-4 w-4" aria-hidden="true" />
            Live schedule
          </div>
          <h1 className="text-4xl font-black tracking-[-0.04em] text-white md:text-6xl">
            Your TV calendar.
          </h1>
        </header>

        <TVCalendarView entries={entries} dateKeys={dateKeys} />
      </div>
    </div>
  );
}
