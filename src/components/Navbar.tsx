'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, Search as SearchIcon } from 'lucide-react';
import { SearchBar } from './SearchBar';

export const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const pathname = usePathname();
  const appName = process.env.NEXT_PUBLIC_APP_NAME || 'StreamVault';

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
      <nav 
        className={`fixed top-0 w-full z-50 transition-all duration-300 ${
          isScrolled ? 'bg-bg-primary/95 backdrop-blur-md shadow-lg py-3' : 'bg-transparent py-5'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2 group z-50 relative">
              <div className="w-8 h-8 rounded-full bg-accent-red flex items-center justify-center group-hover:scale-110 transition-transform glow-red">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="white" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="5 3 19 12 5 21 5 3" />
                </svg>
              </div>
              <span className="font-outfit font-bold text-xl tracking-tight text-white hidden sm:block">
                {appName}
              </span>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-8">
              {navLinks.map((link) => (
                <Link 
                  key={link.name} 
                  href={link.href}
                  className={`text-sm font-medium transition-colors hover:text-accent-red ${
                    pathname === link.href ? 'text-white' : 'text-zinc-300'
                  }`}
                >
                  {link.name}
                </Link>
              ))}
            </div>

            {/* Right Side: Search & Mobile Toggle */}
            <div className="flex items-center gap-4">
              <div className="hidden md:block w-64">
                <SearchBar variant="navbar" />
              </div>
              
              <button 
                className="md:hidden text-zinc-300 hover:text-white"
                onClick={() => setMobileSearchOpen(!mobileSearchOpen)}
              >
                <SearchIcon className="w-6 h-6" />
              </button>

              <button 
                className="md:hidden text-zinc-300 hover:text-white z-50 relative"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>

          {/* Mobile Search Bar Dropdown */}
          {mobileSearchOpen && !mobileMenuOpen && (
            <div className="md:hidden pt-4 pb-2 animate-fade-in">
              <SearchBar variant="navbar" />
            </div>
          )}
        </div>
      </nav>

      {/* Mobile Menu Fullscreen Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 bg-bg-primary z-40 flex flex-col pt-24 px-6 animate-fade-in">
          <div className="mb-8">
            <SearchBar variant="page" onClose={() => setMobileMenuOpen(false)} />
          </div>
          <div className="flex flex-col space-y-6">
            {navLinks.map((link) => (
              <Link 
                key={link.name} 
                href={link.href}
                className={`text-2xl font-outfit font-bold transition-colors ${
                  pathname === link.href ? 'text-accent-red' : 'text-white'
                }`}
              >
                {link.name}
              </Link>
            ))}
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;
