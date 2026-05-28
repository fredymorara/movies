import React from 'react';
import Link from 'next/link';

const Footer = () => {
  const appName = process.env.NEXT_PUBLIC_APP_NAME || 'StreamVault';

  return (
    <footer className="w-full bg-bg-primary border-t border-border mt-auto">
      <div className="max-w-7xl mx-auto px-4 py-8 md:py-12 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex flex-col items-center md:items-start gap-2">
          <Link href="/" className="text-xl font-outfit font-bold text-accent-red flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="fill-accent-red">
              <polygon points="5 3 19 12 5 21 5 3" />
            </svg>
            {appName}
          </Link>
          <p className="text-text-muted text-sm text-center md:text-left max-w-md">
            This product uses the TMDB API but is not endorsed or certified by TMDB.
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <span className="text-text-muted text-sm">Powered by</span>
          <a href="https://www.themoviedb.org/" target="_blank" rel="noopener noreferrer" className="opacity-70 hover:opacity-100 transition-opacity">
            <img src="https://www.themoviedb.org/assets/2/v4/logos/v2/blue_short-8e7b30f73a4020692ccca9c88bafe5dcb6f8a62a4c6bc55cd9ba82bb2cd95f6c.svg" alt="TMDB Logo" className="h-4" />
          </a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
