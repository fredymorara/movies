'use client';
/* eslint-disable @next/next/no-img-element */

import Link from 'next/link';
import { useState } from 'react';
import { ChevronRight, Play, Tv } from 'lucide-react';
import { getImageUrl } from '@/lib/tmdb';
import type { TVCalendarEntry } from '@/lib/tv-calendar';

interface TVCalendarViewProps {
  entries: TVCalendarEntry[];
  dateKeys: string[];
  todayKey: string;
}

const DAY_IN_MS = 24 * 60 * 60 * 1000;

function parseUtcDate(dateKey: string) {
  return new Date(`${dateKey}T00:00:00Z`);
}

function getDayDiff(dateKey: string, todayKey: string) {
  if (!todayKey) return 0;
  return Math.round((parseUtcDate(dateKey).getTime() - parseUtcDate(todayKey).getTime()) / DAY_IN_MS);
}

function formatShortDate(dateKey: string) {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(parseUtcDate(dateKey));
}

function formatMonthDay(dateKey: string) {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(parseUtcDate(dateKey));
}

function formatShortWeekday(dateKey: string) {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    timeZone: 'UTC',
  }).format(parseUtcDate(dateKey));
}

function formatSectionHeading(dateKey: string, dayDiff: number) {
  if (dayDiff === 0) return 'TODAY';
  if (dayDiff === 1) return 'TOMORROW';
  if (dayDiff >= 2 && dayDiff <= 6) {
    return new Intl.DateTimeFormat('en-US', {
      weekday: 'long',
      timeZone: 'UTC',
    })
      .format(parseUtcDate(dateKey))
      .toUpperCase();
  }
  return formatShortDate(dateKey).toUpperCase();
}

function formatRelativeLabel(dayDiff: number) {
  if (dayDiff <= 0) return 'Airs Today';
  if (dayDiff === 1) return 'Tomorrow';
  return `In ${dayDiff}d`;
}

function formatFilterDayLabel(dateKey: string, dayDiff: number) {
  if (dayDiff === 0) return 'Today';
  if (dayDiff === 1) return 'Tmrw';
  return formatShortWeekday(dateKey);
}

function isGenericEpisodeName(episodeName: string, episodeNumber: number) {
  const trimmed = episodeName.trim();
  if (!trimmed) return true;
  return trimmed.toLowerCase() === `episode ${episodeNumber}`;
}

export function TVCalendarView({ entries, dateKeys, todayKey }: TVCalendarViewProps) {
  const [selectedDate, setSelectedDate] = useState<string>('all');

  const grouped = dateKeys.map((dateKey) => ({
    dateKey,
    dayDiff: getDayDiff(dateKey, todayKey),
    entries: entries.filter((entry) => entry.airDate === dateKey),
  }));

  const visibleDays =
    selectedDate === 'all'
      ? grouped.filter(({ entries: dayEntries }) => dayEntries.length > 0)
      : grouped.filter(({ dateKey }) => dateKey === selectedDate);

  const selectedDayHasEntries = visibleDays.some(({ entries: dayEntries }) => dayEntries.length > 0);

  return (
    <div className="space-y-6 md:space-y-9">
      {/* Interactive Day Filter Strip */}
      <div
        className="flex snap-x snap-mandatory items-center gap-2 overflow-x-auto pb-2 no-scrollbar"
        aria-label="Filter schedule by date"
      >
        <button
          type="button"
          aria-pressed={selectedDate === 'all'}
          onClick={() => setSelectedDate('all')}
          className={`inline-flex shrink-0 snap-start touch-manipulation items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-[background-color,border-color,color,transform,box-shadow] duration-200 active:scale-95 ${
            selectedDate === 'all'
              ? 'border-accent-red/60 bg-accent-red text-white shadow-[0_0_20px_rgba(225,29,72,0.22)]'
              : 'border-white/[0.08] bg-surface-1 text-zinc-300 hover:border-white/20 hover:bg-surface-2 hover:text-white'
          }`}
        >
          <span>All</span>
          <span
            className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
              selectedDate === 'all' ? 'bg-white/20 text-white' : 'bg-white/7 text-zinc-400'
            }`}
          >
            {entries.length}
          </span>
        </button>

        {grouped.map(({ dateKey, dayDiff, entries: dayEntries }) => {
          const isActive = selectedDate === dateKey;
          const isEmpty = dayEntries.length === 0;
          return (
            <button
              key={dateKey}
              type="button"
              aria-pressed={isActive}
              onClick={() => setSelectedDate(dateKey)}
              className={`inline-flex shrink-0 snap-start touch-manipulation items-center gap-2 rounded-full border px-3.5 py-2 text-xs transition-[background-color,border-color,color,transform,box-shadow,opacity] duration-200 active:scale-95 ${
                isActive
                  ? 'border-accent-red/60 bg-accent-red text-white shadow-[0_0_20px_rgba(225,29,72,0.22)]'
                  : 'border-white/8 bg-surface-1 text-zinc-300 hover:border-white/20 hover:bg-surface-2 hover:text-white'
              } ${isEmpty && !isActive ? 'opacity-45 hover:opacity-80' : ''}`}
            >
              <span className="font-semibold">{formatFilterDayLabel(dateKey, dayDiff)}</span>
              <span className={isActive ? 'text-white/80' : 'text-zinc-500'}>
                {formatMonthDay(dateKey)}
              </span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
                  isActive ? 'bg-white/20 text-white' : 'bg-white/7 text-zinc-400'
                }`}
              >
                {dayEntries.length}
              </span>
            </button>
          );
        })}
      </div>

      {/* Stacked Chronological Day Sections */}
      {selectedDayHasEntries ? (
        <div className="space-y-6 md:space-y-9">
          {visibleDays.map(({ dateKey, dayDiff, entries: dayEntries }) => {
            if (dayEntries.length === 0) return null;

            const barColor =
              dayDiff === 0
                ? 'bg-accent-red'
                : dayDiff === 1
                  ? 'bg-accent-red-light'
                  : 'bg-white/30';
            const headingColor =
              dayDiff === 0
                ? 'text-white'
                : dayDiff === 1
                  ? 'text-zinc-100'
                  : 'text-zinc-200';
            const badgeStyle =
              dayDiff === 0
                ? 'border border-accent-red/25 bg-accent-red/15 text-accent-red-light'
                : dayDiff === 1
                  ? 'border border-accent-red/20 bg-accent-red/10 text-rose-300'
                  : 'border border-white/8 bg-white/6 text-zinc-200';
            const showDateSuffix = dayDiff < 7;

            return (
              <section key={dateKey} id={dateKey} className="space-y-4 [content-visibility:auto] [contain-intrinsic-size:auto_220px]">
                <div className="flex items-center justify-between gap-4 border-b border-white/6 pb-2.5">
                  <div className="flex items-center gap-2.5">
                    <span className={`h-4 w-0.75 rounded-full ${barColor}`} aria-hidden="true" />
                    <h2 className={`text-xs font-bold uppercase tracking-[0.14em] ${headingColor}`}>
                      {formatSectionHeading(dateKey, dayDiff)}
                    </h2>
                    {showDateSuffix ? (
                      <span className="text-xs font-normal text-zinc-500">
                        {formatMonthDay(dateKey)}
                      </span>
                    ) : null}
                  </div>
                  <span className="text-xs text-zinc-500 tabular-nums">
                    {dayEntries.length} {dayEntries.length === 1 ? 'episode' : 'episodes'}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {dayEntries.map((entry) => {
                    const showEpisodeName = !isGenericEpisodeName(
                      entry.episodeName,
                      entry.episodeNumber,
                    );
                    const episodeCode = `S${String(entry.seasonNumber).padStart(2, '0')} · EP ${String(entry.episodeNumber).padStart(2, '0')}`;

                    return (
                      <Link
                        key={`${entry.id}-${entry.seasonNumber}-${entry.episodeNumber}`}
                        href={`/tv/${entry.id}/watch?season=${entry.seasonNumber}&episode=${entry.episodeNumber}`}
                        prefetch={false}
                        aria-label={`Watch ${entry.name} season ${entry.seasonNumber} episode ${entry.episodeNumber}`}
                        className="group relative flex items-stretch gap-3.5 rounded-xl border border-white/6 bg-surface-1 p-2.5 transition-[background-color,border-color,transform] duration-200 hover:border-white/15 hover:bg-surface-2 active:scale-[0.985]"
                      >
                        <div className="relative h-24 w-[66px] shrink-0 overflow-hidden rounded-lg bg-bg-tertiary">
                          {entry.posterPath ? (
                            <img
                              src={getImageUrl(entry.posterPath, 'w185')}
                              alt=""
                              loading="lazy"
                              className="h-full w-full object-cover transform-gpu transition-transform duration-300 group-hover:scale-105"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center">
                              <Tv className="h-5 w-5 text-zinc-600" aria-hidden="true" />
                            </div>
                          )}
                          <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                            <Play className="h-5 w-5 fill-white text-white" aria-hidden="true" />
                          </div>
                        </div>

                        <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
                          <div className="min-w-0">
                            <h3 className="line-clamp-2 text-[14px] font-semibold leading-snug text-white">
                              {entry.name}
                            </h3>
                            {showEpisodeName ? (
                              <p className="mt-0.5 truncate text-xs text-zinc-400">
                                {entry.episodeName}
                              </p>
                            ) : null}
                          </div>

                          <div className="mt-2 space-y-1.5">
                            <span
                              className={`inline-flex items-center rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.06em] tabular-nums ${badgeStyle}`}
                            >
                              {episodeCode}
                            </span>
                            <p className="truncate text-[11px] text-zinc-500 tabular-nums">
                              {formatRelativeLabel(dayDiff)} &middot; {formatShortDate(dateKey)}
                            </p>
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        <div className="flex items-center gap-3 rounded-xl border border-dashed border-white/10 bg-surface-1/50 px-5 py-8 text-sm text-zinc-400">
          <Tv className="h-5 w-5 text-zinc-500" aria-hidden="true" />
          Nothing scheduled for this date.
        </div>
      )}

      <p className="flex items-center gap-2 text-xs leading-5 text-zinc-500">
        <ChevronRight className="h-3.5 w-3.5 shrink-0 text-accent-red" aria-hidden="true" />
        Release dates may vary by region. Times are not shown because schedules provide dates rather than local release hours.
      </p>
    </div>
  );
}
