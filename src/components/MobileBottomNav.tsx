'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Film, Tv, LayoutGrid, CalendarDays } from 'lucide-react';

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
  {
    name: 'Schedule',
    href: '/calendar',
    icon: CalendarDays,
    match: (p: string) => p === '/calendar',
  },
];

export default function MobileBottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="fixed bottom-0 inset-x-0 z-50 lg:hidden bg-[#07070c]/96 border-t border-white/8 pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-5 h-16">
        {TABS.map(({ name, href, icon: Icon, match }) => {
          const isActive = match(pathname);
          return (
            <Link
              key={name}
              href={href}
              prefetch={href === '/' ? undefined : false}
              aria-current={isActive ? 'page' : undefined}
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
      </div>
    </nav>
  );
}
