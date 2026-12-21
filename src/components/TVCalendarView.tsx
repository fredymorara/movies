'use client';
/* eslint-disable @next/next/no-img-element */

import Link from 'next/link';
import { useState } from 'react';
import { CalendarDays, ChevronRight, Clock3, Play, Tv } from 'lucide-react';
import { getImageUrl } from '@/lib/tmdb';
import type { TVCalendarEntry } from '@/lib/tv-calendar';

interface TVCalendarViewProps {
  entries: TVCalendarEntry[];
  dateKeys: string[];
}

function formatDay(dateKey: string) {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${dateKey}T00:00:00Z`));
}

function formatLongDate(dateKey: string) {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${dateKey}T00:00:00Z`));
}

function isToday(dateKey: string) {
  return dateKey === new Date().toISOString().slice(0, 10);
}

export function TVCalendarView({ entries, dateKeys }: TVCalendarViewProps) {
  const grouped = dateKeys.map((dateKey) => ({
    dateKey,
    entries: entries.filter((entry) => entry.airDate === dateKey),
  }));
  const [selectedDate, setSelectedDate] = useState(
    dateKeys.find((dateKey) => isToday(dateKey)) || dateKeys[0] || '',
  );
  const selectedDay = grouped.find(({ dateKey }) => dateKey === selectedDate);

  return (
    <div className="space-y-8">
      <div className="flex snap-x snap-mandatory items-center gap-3 overflow-x-auto pb-2 no-scrollbar" aria-label="Calendar dates">
        {grouped.map(({ dateKey, entries: dayEntries }) => (
          <button
            key={dateKey}
            type="button"
            aria-pressed={selectedDate === dateKey}
            onClick={() => setSelectedDate(dateKey)}
            className={`min-w-24 snap-start touch-manipulation rounded-2xl border px-4 py-3 text-left transition-colors ${
              selectedDate === dateKey
                ? 'border-accent-red bg-accent-red text-white'
                : 'border-white/10 bg-white/[0.03] text-zinc-300 hover:border-white/25 hover:bg-white/[0.07]'
            }`}
          >
            <span className="block text-xs font-semibold uppercase tracking-[0.16em] opacity-70">
              {isToday(dateKey) ? 'Today' : formatDay(dateKey).split(',')[0]}
            </span>
            <span className="mt-1 block text-sm font-bold">{formatDay(dateKey).split(',').slice(1).join(',')}</span>
            <span className="mt-2 block text-xs opacity-70">
              {dayEntries.length} {dayEntries.length === 1 ? 'episode' : 'episodes'}
            </span>
          </button>
        ))}
      </div>

      <div className="grid items-start gap-5 md:grid-cols-2 2xl:grid-cols-3">
        {selectedDay && selectedDay.entries.length > 0 ? (
          <section key={selectedDay.dateKey} id={selectedDay.dateKey} className="overflow-hidden rounded-2xl border border-white/8 bg-white/[0.025] md:col-span-2 2xl:col-span-3">
            {(() => {
              const { dateKey, entries: dayEntries } = selectedDay;
              return (
                <>
                  <div className="flex items-center justify-between border-b border-white/8 px-4 py-3">
                    <div>
                      <h2 className="text-base font-bold tracking-tight text-white md:text-lg">
                        {isToday(dateKey) ? 'Airing today' : formatLongDate(dateKey)}
                      </h2>
                      <p className="mt-0.5 text-xs text-zinc-500">{dayEntries.length} {dayEntries.length === 1 ? 'episode' : 'episodes'}</p>
                    </div>
                    <CalendarDays className="h-4 w-4 text-accent-red" aria-hidden="true" />
                  </div>

                  <div className="grid divide-y divide-white/8 md:grid-cols-2 md:divide-x md:divide-y-0 2xl:grid-cols-3">
                    {dayEntries.map((entry) => (
                      <Link
                        key={`${entry.id}-${entry.seasonNumber}-${entry.episodeNumber}`}
                        href={`/tv/${entry.id}/watch?season=${entry.seasonNumber}&episode=${entry.episodeNumber}`}
                        prefetch={false}
                        aria-label={`Watch ${entry.name} season ${entry.seasonNumber} episode ${entry.episodeNumber}`}
                        className="group flex min-h-20 items-center gap-3 px-3 py-3 transition-colors hover:bg-white/[0.05] focus-visible:bg-white/[0.06] md:px-4"
                      >
                        <div className="relative h-14 w-10 shrink-0 overflow-hidden rounded-md bg-bg-tertiary">
                          <img src={getImageUrl(entry.posterPath, 'w92')} alt="" className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" loading="lazy" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.12em] text-accent-red">
                            <span>S{String(entry.seasonNumber).padStart(2, '0')} E{String(entry.episodeNumber).padStart(2, '0')}</span>
                            <span className="text-zinc-400">·</span>
                            <span className="inline-flex items-center gap-1 text-zinc-500"><Clock3 className="h-3 w-3" /> New</span>
                          </div>
                          <h3 className="mt-1 truncate text-sm font-bold text-white">{entry.name}</h3>
                          <p className="truncate text-xs text-zinc-500">{entry.episodeName}</p>
                        </div>
                        <span className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full bg-accent-red px-3 py-2 text-xs font-bold text-white transition-transform group-hover:scale-[1.03]">
                          <Play className="h-3 w-3 fill-current" aria-hidden="true" />
                          <span className="hidden sm:inline">Watch</span>
                        </span>
                      </Link>
                    ))}
                  </div>
                </>
              );
            })()}
          </section>
        ) : null}
      </div>

      {(!selectedDay || selectedDay.entries.length === 0) && (
        <div className="flex items-center gap-3 rounded-2xl border border-dashed border-white/10 px-5 py-8 text-sm text-zinc-500">
          <Tv className="h-5 w-5 text-zinc-400" aria-hidden="true" />
          Nothing scheduled for this date.
        </div>
      )}

      <p className="flex items-center gap-2 text-xs leading-5 text-zinc-400">
        <ChevronRight className="h-3.5 w-3.5 text-accent-red" aria-hidden="true" />
        Release dates may vary by region. Times are not shown because schedules provide dates rather than local release hours.
      </p>
    </div>
  );
}
