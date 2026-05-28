'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { Menu, X, Search as SearchIcon } from 'lucide-react';
import { SearchBar } from './SearchBar';
import { Logo } from './Logo';

export const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const pathname = usePathname();
  const appName = process.env.NEXT_PUBLIC_APP_NAME || 'Flic Movies';

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setMobileSearchOpen(false);
  }, [pathname]);

  const navLinks = [
    { name: 'Home', href: '/' },
    { name: 'Movies', href: '/genre/movie/all' },
    { name: 'TV Shows', href: '/genre/tv/all' },
    { name: 'Genres', href: '/genres' },
  ];

  return (
    <>
      <div className="fixed top-0 w-full z-50 flex justify-center pt-6 px-4 transition-all duration-700 ease-[var(--ease-spring)] pointer-events-none">
        <nav 
          className={`pointer-events-auto transition-all duration-700 ease-[var(--ease-spring)] rounded-full ${
            isScrolled ? 'bg-black/60 backdrop-blur-2xl shadow-[0_8px_32px_rgba(0,0,0,0.4)] border border-white/10 py-3 px-6' : 'bg-transparent py-4 px-6 w-full max-w-7xl'
          }`}
          style={{ width: isScrolled ? 'max-content' : '100%' }}
        >
          <div className="flex items-center justify-between gap-8">
            {/* Logo */}
            <Link href="/" className="z-50 relative shrink-0 transition-transform hover:scale-105 duration-500 ease-[var(--ease-spring)]">
              <Logo showText={!isScrolled} />
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-1 lg:space-x-2">
              {navLinks.map((link) => (
                <Link 
                  key={link.name} 
                  href={link.href}
                  className={`px-4 py-2 text-sm font-medium rounded-full transition-all duration-300 ease-[var(--ease-spring)] ${
                    pathname === link.href ? 'bg-white/10 text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.1)]' : 'text-zinc-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {link.name}
                </Link>
              ))}
            </div>

            {/* Right Side: Search & Mobile Toggle */}
            <div className="flex items-center gap-2 md:gap-4 shrink-0">
              <div className={`hidden md:block transition-all duration-500 ease-[var(--ease-spring)] ${isScrolled ? 'w-48 lg:w-64' : 'w-64'}`}>
                <SearchBar variant="navbar" />
              </div>
              
              <button 
                className="md:hidden w-10 h-10 rounded-full flex items-center justify-center text-zinc-300 hover:text-white hover:bg-white/10 transition-colors"
                onClick={() => setMobileSearchOpen(!mobileSearchOpen)}
              >
                <SearchIcon className="w-5 h-5" strokeWidth={1.5} />
              </button>

              <button 
                className="md:hidden w-10 h-10 rounded-full flex items-center justify-center text-zinc-300 hover:text-white hover:bg-white/10 transition-colors z-50 relative"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                <div className="relative w-5 h-5">
                  <span className={`absolute left-0 w-full h-[1.5px] bg-current transition-all duration-500 ease-[var(--ease-spring)] ${mobileMenuOpen ? 'top-1/2 -translate-y-1/2 rotate-45' : 'top-1'}`} />
                  <span className={`absolute left-0 w-full h-[1.5px] bg-current transition-all duration-500 ease-[var(--ease-spring)] ${mobileMenuOpen ? 'top-1/2 -translate-y-1/2 -rotate-45' : 'bottom-1'}`} />
                </div>
              </button>
            </div>
          </div>
        </nav>
      </div>

      {/* Mobile Search Dropdown */}
      {mobileSearchOpen && !mobileMenuOpen && (
        <div className="fixed top-24 left-4 right-4 z-40 md:hidden animate-slide-up">
          <div className="bg-bg-secondary/90 backdrop-blur-xl border border-white/10 rounded-2xl p-2 shadow-2xl">
            <SearchBar variant="page" />
          </div>
        </div>
      )}

      {/* Mobile Menu Fullscreen Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-3xl z-40 flex flex-col pt-32 px-8 animate-fade-in">
          <div className="mb-12 animate-slide-up" style={{ animationDelay: '100ms', animationFillMode: 'both' }}>
            <SearchBar variant="page" onClose={() => setMobileMenuOpen(false)} />
          </div>
          <div className="flex flex-col space-y-6">
            {navLinks.map((link, index) => (
              <Link 
                key={link.name} 
                href={link.href}
                className="animate-slide-up"
                style={{ animationDelay: `${150 + index * 50}ms`, animationFillMode: 'both' }}
                onClick={() => setMobileMenuOpen(false)}
              >
                <span className={`text-3xl font-outfit font-bold tracking-tight transition-colors ${
                  pathname === link.href ? 'text-white' : 'text-zinc-500 hover:text-zinc-300'
                }`}>
                  {link.name}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;
