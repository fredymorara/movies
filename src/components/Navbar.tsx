/* eslint-disable @next/next/no-img-element */
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

import { usePathname } from 'next/navigation';
import { Search as SearchIcon, Settings, Bookmark, LogOut } from 'lucide-react';
import { SearchBar } from './SearchBar';
import { Logo } from './Logo';
import { useAuth } from '@/contexts/AuthContext';
import { AuthModal } from './AuthModal';
import { motion, AnimatePresence } from 'framer-motion';

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const pathname = usePathname();
  const { user, logout } = useAuth();


  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const scrolled = window.scrollY > 20;
          setIsScrolled((prev) => (prev !== scrolled ? scrolled : prev));
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close menus on route change
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMobileMenuOpen(false);
    setMobileSearchOpen(false);
    setUserMenuOpen(false);
  }, [pathname]);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  const navLinks = [
    { name: 'Home', href: '/' },
    { name: 'Movies', href: '/genre/movie/all' },
    { name: 'TV Shows', href: '/genre/tv/all' },
    { name: 'Calendar', href: '/calendar' },
    { name: 'Genres', href: '/genres' },
    { name: 'Anime', href: 'https://anime.flicmovies.me' },
    { name: 'Sports', href: 'https://mpira.vercel.app' },
  ];

  return (
    <>
      <div className={`fixed top-0 w-full flex justify-center transition-all duration-300 pointer-events-none ${isScrolled ? 'pt-2 md:pt-6 px-2 md:px-4' : 'pt-4 md:pt-6 px-4'}`} style={{ zIndex: 9999 }}>
        <nav 
          className={`pointer-events-auto transition-all duration-300 w-full ${
            isScrolled ? 'glass-navbar py-2.5 md:py-3 px-4 md:px-6 lg:w-max rounded-full' : 'bg-transparent border border-transparent py-3 md:py-4 px-4 md:px-6 max-w-7xl rounded-full'
          }`}
        >
          <div className="flex items-center justify-between gap-4 lg:gap-8">
            {/* Logo */}
            <Link href="/" className="z-50 relative shrink-0 transition-transform hover:scale-105 duration-500 ease-spring">
              <Logo showText={true} />
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center space-x-1 lg:space-x-2">
              {navLinks.map((link) => {
                const isExternal = link.href.startsWith('http');
                return (
                  <Link 
                    key={link.name} 
                    href={link.href}
                    target={isExternal ? "_blank" : undefined}
                    rel={isExternal ? "noopener noreferrer" : undefined}
                    className={`px-4 py-2 text-sm font-medium rounded-full transition-all duration-300 ease-spring ${
                      !isExternal && pathname === link.href ? 'bg-white/10 text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.1)]' : 'text-zinc-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    {link.name}
                  </Link>
                );
              })}
            </div>

            {/* Right Side: Search, User Menu & Mobile Toggle */}
            <div className="flex items-center gap-2 md:gap-4 shrink-0">
              <div className={`hidden lg:block transition-all duration-500 ease-spring ${isScrolled ? 'w-48 lg:w-64' : 'w-64'}`}>
                <SearchBar variant="navbar" />
              </div>
              
              {/* User Menu Desktop */}
              <div className="hidden lg:block relative">
                {user ? (
                  <motion.button 
                    aria-expanded={userMenuOpen}
                    aria-haspopup="menu"
                    aria-label="User menu"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="w-10 h-10 rounded-full bg-zinc-800 border border-white/10 flex items-center justify-center overflow-hidden hover:border-white/30 transition-colors shadow-inner"
                  >
                    {user.avatarUrl ? (
                      <img src={user.avatarUrl} alt={user.name} className="w-full h-full object-cover" />
                    ) : (
                      <span className="font-bold text-white text-sm">{user.name.charAt(0).toUpperCase()}</span>
                    )}
                  </motion.button>
                ) : (
                  <motion.button 
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setIsAuthModalOpen(true)}
                    className="px-5 py-2 bg-accent-red hover:bg-accent-red/80 text-white text-sm font-bold rounded-full transition-colors shadow-[0_0_15px_rgba(239,68,68,0.3)] whitespace-nowrap"
                  >
                    Sign In
                  </motion.button>
                )}
                
                {/* Dropdown Menu */}
                {user && userMenuOpen && (
                  <>
                    <button type="button" aria-label="Close menu" className="fixed inset-0 z-40 w-full h-full cursor-default bg-transparent border-none p-0 m-0" onClick={() => setUserMenuOpen(false)}></button>
                    <div role="menu" aria-label="User account menu" className="absolute right-0 mt-4 w-56 glass-navbar rounded-2xl py-2 z-50 animate-fade-in origin-top-right">
                      <div className="px-4 py-3 border-b border-white/5 mb-2">
                        <p className="text-white font-bold truncate">{user.name}</p>
                        <p className="text-zinc-500 text-xs truncate">{user.email}</p>
                      </div>
                      <Link href="/profile" className="flex items-center gap-3 px-4 py-2.5 text-zinc-300 hover:text-white hover:bg-white/5 transition-colors" onClick={() => setUserMenuOpen(false)}>
                        <Settings size={16} /> Account Settings
                      </Link>
                      <Link href="/profile?tab=watchlist" className="flex items-center gap-3 px-4 py-2.5 text-zinc-300 hover:text-white hover:bg-white/5 transition-colors" onClick={() => setUserMenuOpen(false)}>
                        <Bookmark size={16} /> My Watchlist
                      </Link>
                      <button onClick={() => { logout(); setUserMenuOpen(false); }} className="w-full flex items-center gap-3 px-4 py-2.5 text-accent-red hover:bg-accent-red/10 transition-colors mt-2 border-t border-white/5 pt-3">
                        <LogOut size={16} /> Sign Out
                      </button>
                    </div>
                  </>
                )}
              </div>

              <button 
                aria-label="Toggle Search"
                className="lg:hidden w-10 h-10 rounded-full flex items-center justify-center text-zinc-300 hover:text-white hover:bg-white/10 transition-colors"
                onClick={() => setMobileSearchOpen(!mobileSearchOpen)}
              >
                <SearchIcon className="w-5 h-5" strokeWidth={1.5} />
              </button>

              <button 
                aria-label="Toggle Mobile Menu"
                className="lg:hidden w-10 h-10 rounded-full flex items-center justify-center text-zinc-300 hover:text-white hover:bg-white/10 transition-colors z-50 relative"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                <div className="relative w-5 h-5">
                  <span className={`absolute left-0 w-full h-[1.5px] bg-current transition-all duration-500 ease-spring ${mobileMenuOpen ? 'top-1/2 -translate-y-1/2 rotate-45' : 'top-1'}`} />
                  <span className={`absolute left-0 w-full h-[1.5px] bg-current transition-all duration-500 ease-spring ${mobileMenuOpen ? 'top-1/2 -translate-y-1/2 -rotate-45' : 'bottom-1'}`} />
                </div>
              </button>
            </div>
          </div>
        </nav>
      </div>

      {/* Mobile Search Dropdown */}
      <AnimatePresence>
        {mobileSearchOpen && !mobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className={`fixed left-4 right-4 z-40 lg:hidden ${isScrolled ? 'top-19' : 'top-25'}`}
          >
            <SearchBar variant="page" onClose={() => setMobileSearchOpen(false)} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Menu Fullscreen Overlay */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15, ease: "easeInOut" }}
            className="fixed inset-0 bg-bg-primary z-40 flex flex-col pt-28 px-8 overflow-y-auto pb-12"
          >
            <motion.div 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.05 }}
              className="mb-8"
            >
              <SearchBar variant="page" onClose={() => setMobileMenuOpen(false)} />
            </motion.div>
            
            <div className="flex flex-col items-center space-y-6 flex-1 text-center">
              {navLinks.map((link, index) => {
                const isExternal = link.href.startsWith('http');
                return (
                  <motion.div
                    key={link.name}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, delay: 0.08 + index * 0.04 }}
                  >
                    <Link 
                      href={link.href}
                      target={isExternal ? "_blank" : undefined}
                      rel={isExternal ? "noopener noreferrer" : undefined}
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <span className={`text-3xl font-outfit font-bold tracking-tight transition-colors ${
                        !isExternal && pathname === link.href ? 'text-white' : 'text-zinc-500 hover:text-zinc-300'
                      }`}>
                        {link.name}
                      </span>
                    </Link>
                  </motion.div>
                );
              })}
            </div>

            {/* Mobile User Section */}
            <motion.div 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.25 }}
              className="mt-8 pt-8 border-t border-white/10"
            >
              {user ? (
                <div className="flex flex-col items-center space-y-6 text-center">
                  <div className="flex flex-col items-center gap-4 mb-2">
                    <div className="w-14 h-14 rounded-full bg-zinc-800 flex items-center justify-center overflow-hidden border border-white/10 shrink-0">
                      {user.avatarUrl ? (
                        <img src={user.avatarUrl} alt={user.name} className="w-full h-full object-cover" />
                      ) : (
                        <span className="font-bold text-white text-xl">{user.name.charAt(0).toUpperCase()}</span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-white font-bold text-lg truncate">{user.name}</p>
                      <p className="text-zinc-500 text-sm truncate">{user.email}</p>
                    </div>
                  </div>
                  <Link href="/profile" className="text-2xl font-outfit font-bold text-zinc-400 hover:text-white transition-colors" onClick={() => setMobileMenuOpen(false)}>Account Settings</Link>
                  <Link href="/profile?tab=watchlist" className="text-2xl font-outfit font-bold text-zinc-400 hover:text-white transition-colors" onClick={() => setMobileMenuOpen(false)}>My Watchlist</Link>
                  <button onClick={() => { logout(); setMobileMenuOpen(false); }} className="text-2xl font-outfit font-bold text-accent-red mt-4">Sign Out</button>
                </div>
              ) : (
                <button 
                  onClick={() => { setMobileMenuOpen(false); setIsAuthModalOpen(true); }} 
                  className="w-full py-4 bg-accent-red hover:bg-accent-red/80 text-white text-xl font-bold rounded-2xl transition-colors shadow-[0_0_20px_rgba(239,68,68,0.3)]"
                >
                  Sign In / Sign Up
                </button>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
    </>
  );
};

export default Navbar;
