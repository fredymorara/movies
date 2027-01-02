import type { Metadata } from 'next';
import { CalendarDays } from 'lucide-react';
import { TVCalendarView } from '@/components/TVCalendarView';
import { getCalendarDateKeys, getTVCalendar } from '@/lib/tv-calendar';
import { APP_NAME, DEFAULT_OG_IMAGE } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Airing Schedule',
  description: 'Track current and upcoming TV episodes on Flic Movies.',
  alternates: {
    canonical: '/calendar',
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    siteName: APP_NAME,
    title: 'Airing Schedule',
    description: 'Track current and upcoming TV episodes on Flic Movies.',
    url: '/calendar',
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Airing Schedule',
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
    <div className="min-h-screen bg-bg-primary px-4 pb-16 pt-20 sm:px-6 md:px-10 md:pb-20 md:pt-28 lg:px-14">
      <div className="mx-auto max-w-360">
        <header className="mb-8">
          <div className="flex items-center gap-3">
            <CalendarDays className="h-6 w-6 text-accent-red md:h-7 md:w-7" aria-hidden="true" />
            <h1 className="text-2xl font-extrabold tracking-tight text-white md:text-3xl">
              Airing <span className="text-accent-red">Schedule</span>
            </h1>
          </div>
          <p className="mt-1.5 text-sm text-zinc-400">
            Currently airing TV episodes &middot; Next 14 days
          </p>
        </header>

        <TVCalendarView entries={entries} dateKeys={dateKeys} todayKey={dateKeys[0] ?? ''} />
      </div>
    </div>
  );
}
