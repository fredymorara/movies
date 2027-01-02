'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Film, Tv, LayoutGrid, Compass, CalendarDays, ArrowUpRight, Sparkles } from 'lucide-react';

const TABS = [
  { name: 'Home', href: '/', icon: Home, match: (p: string) => p === '/' },
  {
    name: 'Movies',
    href: '/genre/movie/all',
    icon: Film,
    match: (p: string) => p.startsWith('/genre/movie') || p.startsWith('/movie/'),
  },
  {
    name: 'TV',
    href: '/genre/tv/all',
    icon: Tv,
    match: (p: string) => p.startsWith('/genre/tv') || p.startsWith('/tv/'),
  },
  {
    name: 'Genres',
    href: '/genres',
    icon: LayoutGrid,
    match: (p: string) => p === '/genres',
  },
];

export default function MobileBottomNav() {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMoreOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!moreOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMoreOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [moreOpen]);

  const isMoreActive = moreOpen || pathname === '/calendar';

  return (
    <>
      {moreOpen && (
        <>
          <button
            type="button"
            aria-label="Close more links"
            onClick={() => setMoreOpen(false)}
            className="fixed inset-0 z-48 bg-black/45 lg:hidden cursor-default border-none p-0 m-0"
          />
          <div
            role="menu"
            aria-label="More destinations"
            className="fixed bottom-[calc(4rem+env(safe-area-inset-bottom))] inset-x-0 z-49 lg:hidden bg-[#07070c]/98 border-t border-white/10 animate-fade-in"
            style={{ animationDuration: '140ms' }}
          >
            <div className="grid grid-cols-2 divide-x divide-white/8 sm:grid-cols-4">
              <Link
                href="/franchises"
                role="menuitem"
                prefetch={false}
                onClick={() => setMoreOpen(false)}
                className={`flex flex-col items-center justify-center gap-1.5 py-4 px-2 touch-manipulation active:scale-95 transition-[color,background-color,transform] duration-150 ${
                  pathname.startsWith('/franchise')
                    ? 'text-accent-red-light bg-accent-red/8'
                    : 'text-zinc-200 hover:bg-white/5'
                }`}
              >
                <Sparkles size={19} aria-hidden="true" />
                <span className="text-xs font-semibold">Franchises</span>
              </Link>

              <Link
                href="/calendar"
                role="menuitem"
                prefetch={false}
                onClick={() => setMoreOpen(false)}
                className={`flex flex-col items-center justify-center gap-1.5 py-4 px-2 touch-manipulation active:scale-95 transition-[color,background-color,transform] duration-150 ${
                  pathname === '/calendar'
                    ? 'text-accent-red-light bg-accent-red/8'
                    : 'text-zinc-200 hover:bg-white/5'
                }`}
              >
                <CalendarDays size={19} aria-hidden="true" />
                <span className="text-xs font-semibold">Schedule</span>
              </Link>

              <Link
                href="https://anime.flicmovies.me"
                role="menuitem"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMoreOpen(false)}
                className="flex flex-col items-center justify-center gap-1.5 py-4 px-2 text-accent-green-light touch-manipulation active:scale-95 hover:bg-accent-green/8 transition-[color,background-color,transform] duration-150"
              >
                <span className="inline-flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-accent-green" aria-hidden="true" />
                  <ArrowUpRight size={17} aria-hidden="true" />
                </span>
                <span className="text-xs font-semibold">Anime</span>
              </Link>

              <Link
                href="https://sports.flicmovies.me"
                role="menuitem"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMoreOpen(false)}
                className="flex flex-col items-center justify-center gap-1.5 py-4 px-2 text-accent-red-light touch-manipulation active:scale-95 hover:bg-accent-red/8 transition-[color,background-color,transform] duration-150"
              >
                <span className="inline-flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-accent-red" aria-hidden="true" />
                  <ArrowUpRight size={17} aria-hidden="true" />
                </span>
                <span className="text-xs font-semibold">Sports</span>
              </Link>
            </div>
          </div>
        </>
      )}

      <nav
        aria-label="Mobile bottom navigation"
        className="fixed bottom-0 inset-x-0 z-50 lg:hidden bg-[#07070c]/96 border-t border-white/8 pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-5 h-16">
          {TABS.map(({ name, href, icon: Icon, match }) => {
            const isActive = match(pathname) && !moreOpen;
            return (
              <Link
                key={name}
                href={href}
                prefetch={href === '/' ? undefined : false}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => setMoreOpen(false)}
                className={`relative flex flex-col items-center justify-center gap-1 touch-manipulation active:scale-90 transition-[color,transform] duration-150 ${
                  isActive ? 'text-accent-red-light' : 'text-zinc-400 hover:text-white'
                }`}
              >
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute top-0 h-0.5 w-6 rounded-full bg-accent-red"
                  />
                )}
                <Icon size={20} strokeWidth={isActive ? 2.2 : 1.75} aria-hidden="true" />
                <span className="text-[10px] font-semibold tracking-tight leading-none">
                  {name}
                </span>
              </Link>
            );
          })}

          <button
            type="button"
            aria-expanded={moreOpen}
            aria-haspopup="menu"
            aria-label="More sites and schedule"
            onClick={() => setMoreOpen((open) => !open)}
            className={`relative flex flex-col items-center justify-center gap-1 touch-manipulation active:scale-90 transition-[color,transform] duration-150 ${
              isMoreActive ? 'text-accent-red-light' : 'text-zinc-400 hover:text-white'
            }`}
          >
            {isMoreActive && (
              <span
                aria-hidden="true"
                className="absolute top-0 h-0.5 w-6 rounded-full bg-accent-red"
              />
            )}
            <Compass size={20} strokeWidth={isMoreActive ? 2.2 : 1.75} aria-hidden="true" />
            <span className="text-[10px] font-semibold tracking-tight leading-none">
              More
            </span>
          </button>
        </div>
      </nav>
    </>
  );
}
