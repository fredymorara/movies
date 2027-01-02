import Link from 'next/link';
import { Logo } from './Logo';

const Footer = () => {


  const footerLinks = [
    { name: 'Home', href: '/' },
    { name: 'Movies', href: '/genre/movie/all' },
    { name: 'TV Shows', href: '/genre/tv/all' },
    { name: 'Schedule', href: '/calendar' },
    { name: 'Genres', href: '/genres' },
    { name: 'Anime', href: 'https://anime.flicmovies.me' },
    { name: 'Sports', href: 'https://sports.flicmovies.me' },
  ];

  return (
    <footer aria-label="Site Footer" className="w-full bg-surface-1 border-t border-white/8 mt-auto pt-10 pb-24 lg:py-12">
      <div className="w-full max-w-420 mx-auto px-5 sm:px-8 md:px-12 lg:px-16 flex flex-col md:flex-row justify-between items-center gap-8">
        
        {/* Logo Section */}
        <div className="flex flex-col items-center md:items-start gap-4 mb-4 md:mb-0">
          <Link href="/" className="transition-transform hover:scale-105 duration-500 ease-spring opacity-90 hover:opacity-100">
            <Logo showText={true} />
          </Link>
          <div className="text-zinc-500 text-xs text-center md:text-left max-w-xs">
            © {new Date().getFullYear()} Flic Movies. All rights reserved.
          </div>
        </div>
        
        {/* Links Section */}
        <div className="grid grid-cols-3 sm:flex sm:flex-wrap items-center justify-items-center sm:justify-center md:justify-end gap-x-4 gap-y-3 sm:gap-x-8 sm:gap-y-4 w-full md:w-auto">
          {footerLinks.map((link) => {
            const isExternal = link.href.startsWith('http');
            return (
              <Link 
                key={link.name} 
                href={link.href}
                target={isExternal ? "_blank" : undefined}
                rel={isExternal ? "noopener noreferrer" : undefined}
                className="text-sm font-medium text-zinc-400 hover:text-white transition-colors duration-200 relative group"
              >
                {link.name}
                <span className="absolute -bottom-1 left-0 w-full h-0.5 bg-accent-red origin-left scale-x-0 group-hover:scale-x-100 transition-[transform,opacity] duration-300 ease-out rounded-full opacity-0 group-hover:opacity-100" />
              </Link>
            );
          })}
        </div>
      </div>
      
      {/* Disclaimer Section */}
      <div className="w-full px-6 md:px-10 lg:px-16 mt-12 pt-6 border-t border-white/5">
        <p className="text-zinc-400 text-[11px] leading-relaxed text-center">
          Disclaimer: This site does not store any files on its server. All contents are provided by non-affiliated third parties.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
