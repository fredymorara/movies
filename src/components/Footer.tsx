import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { Logo } from './Logo';

const BROWSE_LINKS = [
  { name: 'Home', href: '/' },
  { name: 'Movies', href: '/genre/movie/all' },
  { name: 'TV Shows', href: '/genre/tv/all' },
  { name: 'Genres', href: '/genres' },
  { name: 'Schedule', href: '/calendar' },
];

const NETWORK_LINKS = [
  {
    name: 'Flic Anime',
    href: 'https://anime.flicmovies.me',
    description: 'Subbed & dubbed series',
    hoverClass: 'hover:text-accent-green-light',
    dotClass: 'bg-accent-green',
  },
  {
    name: 'Flic Sports',
    href: 'https://sports.flicmovies.me',
    description: 'Live matches & replays',
    hoverClass: 'hover:text-accent-red-light',
    dotClass: 'bg-accent-red',
  },
];

const Footer = () => {
  return (
    <footer
      aria-label="Site Footer"
      className="relative w-full bg-bg-primary mt-auto overflow-hidden"
    >
      {/* Seamless top fade hairline */}
      <div
        aria-hidden="true"
        className="h-px w-full bg-linear-to-r from-transparent via-white/12 to-transparent"
      />
      {/* Subtle crimson glow anchored at the top edge */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-[radial-gradient(ellipse_at_top,rgba(225,29,72,0.07),transparent_70%)]"
      />

      <div className="relative z-10 w-full max-w-[1680px] 2xl:max-w-[1960px] min-[2200px]:max-w-[2240px] mx-auto px-4 sm:px-6 md:px-10 lg:px-12 2xl:px-20 pt-12 pb-24 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-8">
          {/* Brand */}
          <div className="md:col-span-5 space-y-4">
            <Link
              href="/"
              className="inline-flex opacity-90 hover:opacity-100 active:scale-[0.98] transition-[opacity,transform] duration-200"
            >
              <Logo showText={true} />
            </Link>
            <p className="text-sm text-zinc-400 leading-relaxed max-w-sm">
              Stream movies and series effortlessly, without the clutter.
            </p>
            <p className="text-xs text-zinc-500">
              &copy; {new Date().getFullYear()} Flic Movies. All rights reserved.
            </p>
          </div>

          {/* Browse */}
          <div className="md:col-span-4">
            <h2 className="text-[11px] font-bold uppercase tracking-[0.18em] text-zinc-500 mb-3.5">
              Browse
            </h2>
            <ul className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-2 gap-x-6 gap-y-2.5">
              {BROWSE_LINKS.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    prefetch={link.href === '/' ? undefined : false}
                    className="inline-flex items-center text-sm font-medium text-zinc-300 hover:text-white transition-colors duration-150"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Network */}
          <div className="md:col-span-3">
            <h2 className="text-[11px] font-bold uppercase tracking-[0.18em] text-zinc-500 mb-3.5">
              Network
            </h2>
            <ul className="space-y-3">
              {NETWORK_LINKS.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`group inline-flex flex-col gap-0.5 text-zinc-200 transition-colors duration-150 ${link.hoverClass}`}
                  >
                    <span className="inline-flex items-center gap-2 text-sm font-semibold">
                      <span
                        aria-hidden="true"
                        className={`h-1.5 w-1.5 rounded-full ${link.dotClass}`}
                      />
                      <span>{link.name}</span>
                      <ArrowUpRight
                        size={14}
                        className="text-zinc-500 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-current"
                        aria-hidden="true"
                      />
                    </span>
                    <span className="pl-3.5 text-xs text-zinc-500">
                      {link.description}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Legal Row */}
        <div className="mt-10 pt-6 border-t border-white/6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <p className="text-[11px] leading-relaxed text-zinc-500 max-w-2xl">
            Disclaimer: This site does not store any files on its server. All contents are provided by non-affiliated third parties.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
