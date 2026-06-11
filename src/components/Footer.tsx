import React from 'react';
import Link from 'next/link';
import { Logo } from './Logo';

const Footer = () => {
  const appName = process.env.NEXT_PUBLIC_APP_NAME || 'Flic Movies';

  const footerLinks = [
    { name: 'Home', href: '/' },
    { name: 'Movies', href: '/genre/movie/all' },
    { name: 'TV Shows', href: '/genre/tv/all' },
    { name: 'Genres', href: '/genres' },
    { name: 'Anime', href: 'https://kumoanime.vercel.app' },
    { name: 'Sports', href: 'https://mpira.vercel.app' },
  ];

  return (
    <footer className="w-full bg-bg-primary border-t border-border mt-auto">
      <div className="max-w-7xl mx-auto px-4 py-8 md:py-12 flex flex-col items-center gap-8 text-center">
        <Link href="/" className="transition-transform hover:scale-105 duration-500 ease-[var(--ease-spring)]">
          <Logo showText={true} />
        </Link>
        
        <div className="flex flex-wrap items-center justify-center gap-6">
          {footerLinks.map((link) => {
            const isExternal = link.href.startsWith('http');
            return (
              <Link 
                key={link.name} 
                href={link.href}
                target={isExternal ? "_blank" : undefined}
                rel={isExternal ? "noopener noreferrer" : undefined}
                className="text-sm font-medium text-zinc-400 hover:text-white transition-colors duration-300"
              >
                {link.name}
              </Link>
            );
          })}
        </div>

        <div className="max-w-3xl space-y-4 border-t border-white/5 pt-8">
          <p className="text-text-muted text-sm leading-relaxed">
            Free movies online, here you can watch movies online in high quality for free without annoying of advertising, just come and enjoy your movies online.
          </p>
          <p className="text-zinc-500 text-xs leading-relaxed">
            Disclaimer: This site does not store any files on its server. All contents are provided by non-affiliated third parties.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
