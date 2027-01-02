/* eslint-disable @next/next/no-img-element */
'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';

import { usePathname } from 'next/navigation';
import { Search as SearchIcon, Settings, Bookmark, LogOut, ArrowUpRight, Menu, X } from 'lucide-react';
import { SearchBar } from './SearchBar';
import { Logo } from './Logo';
import { useAuth } from '@/contexts/AuthContext';
import { AuthModal } from './AuthModal';

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [pendingHref, setPendingHref] = useState<string | null>(null);
  const pendingTimerRef = useRef<number | null>(null);
  const previousOverflow = useRef<string | null>(null);
  const toggleBtnRef = useRef<HTMLButtonElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const wasMobileMenuOpen = useRef(false);
  const pathname = usePathname();
  const { user, logout } = useAuth();

  const closeMenu = () => {
    setMobileMenuOpen(false);
  };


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
    setPendingHref(null);
    if (pendingTimerRef.current !== null) {
      window.clearTimeout(pendingTimerRef.current);
      pendingTimerRef.current = null;
    }
  }, [pathname]);

  const handleNavClick = (href: string, isExternal: boolean) => {
    if (isExternal || href === pathname) return;
    setPendingHref(href);
    if (pendingTimerRef.current !== null) {
      window.clearTimeout(pendingTimerRef.current);
    }
    pendingTimerRef.current = window.setTimeout(() => {
      setPendingHref(null);
      pendingTimerRef.current = null;
    }, 6000);
  };

  // Manage focus when opening/closing the full-screen mobile menu
  useEffect(() => {
    if (mobileMenuOpen) {
      closeBtnRef.current?.focus();
    } else if (wasMobileMenuOpen.current) {
      toggleBtnRef.current?.focus();
    }
    wasMobileMenuOpen.current = mobileMenuOpen;
  }, [mobileMenuOpen]);

  // Close menus on Escape key and trap focus inside mobile menu dialog
  useEffect(() => {
    if (!mobileMenuOpen && !mobileSearchOpen && !userMenuOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setMobileMenuOpen(false);
        setMobileSearchOpen(false);
        setUserMenuOpen(false);
        return;
      }

      if (event.key === 'Tab' && mobileMenuOpen && dialogRef.current) {
        const focusableElements = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusableElements.length === 0) return;

        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        if (!dialogRef.current.contains(document.activeElement)) {
          event.preventDefault();
          (event.shiftKey ? lastElement : firstElement).focus();
          return;
        }

        if (event.shiftKey && document.activeElement === firstElement) {
          event.preventDefault();
          lastElement.focus();
        } else if (!event.shiftKey && document.activeElement === lastElement) {
          event.preventDefault();
          firstElement.focus();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen, mobileSearchOpen, userMenuOpen]);

  // Lock body scroll when mobile menu is open (restoring previous value)
  useEffect(() => {
    if (mobileMenuOpen) {
      previousOverflow.current ??= document.body.style.overflow;
      document.body.style.overflow = 'hidden';
    } else if (previousOverflow.current !== null) {
      document.body.style.overflow = previousOverflow.current;
      previousOverflow.current = null;
    }

    return () => {
      if (previousOverflow.current !== null) {
        document.body.style.overflow = previousOverflow.current;
        previousOverflow.current = null;
      }
    };
  }, [mobileMenuOpen]);

  const navLinks = [
    { name: 'Home', href: '/' },
    { name: 'Movies', href: '/genre/movie/all' },
    { name: 'TV Shows', href: '/genre/tv/all' },
    { name: 'Schedule', href: '/calendar' },
    { name: 'Genres', href: '/genres' },
    { name: 'Anime', href: 'https://anime.flicmovies.me' },
    { name: 'Sports', href: 'https://sports.flicmovies.me' },
  ];

  return (
    <>
      <div className={`fixed top-0 w-full flex flex-col items-center transition-[background-color,border-color,box-shadow] duration-300 pointer-events-none ${isScrolled ? 'pt-2 md:pt-5 px-2 md:px-4' : 'pt-3 md:pt-5 px-4 bg-linear-to-b from-bg-primary/70 via-bg-primary/25 to-transparent'}`} style={{ zIndex: 9999 }}>
        <nav 
          className={`pointer-events-auto transition-[background-color,border-color,box-shadow] duration-300 w-full ${
            isScrolled || mobileSearchOpen
              ? 'glass-acrylic py-2 md:py-2.5 px-4 md:px-5 xl:px-6 lg:w-max rounded-full'
              : 'bg-transparent border border-transparent py-2.5 md:py-3 px-4 md:px-6 max-w-420 rounded-full'
          }`}
        >
          <div className="flex items-center justify-between gap-3 xl:gap-8">
            {/* Logo */}
            <Link href="/" className="z-50 relative shrink-0 transition-transform hover:scale-105 duration-500 ease-spring">
              <Logo showText={true} />
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center space-x-0.5 xl:space-x-2">
              {navLinks.map((link) => {
                const isExternal = link.href.startsWith('http');
                const isActive = !isExternal && pathname === link.href;
                const isPending = !isExternal && pendingHref === link.href;
                return (
                  <Link 
                    key={link.name} 
                    href={link.href}
                    prefetch={isExternal || link.href !== '/' ? false : undefined}
                    target={isExternal ? "_blank" : undefined}
                    rel={isExternal ? "noopener noreferrer" : undefined}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => handleNavClick(link.href, isExternal)}
                    className={`inline-flex items-center gap-1.5 px-2.5 xl:px-4 py-2 text-[13px] xl:text-sm font-medium whitespace-nowrap rounded-full transition-[background-color,color,transform] duration-300 ease-spring active:scale-95 ${
                      isActive || isPending ? 'bg-white/10 text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.1)]' : 'text-zinc-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <span>{link.name}</span>
                    {isPending && (
                      <span
                        aria-hidden="true"
                        className="h-3 w-3 rounded-full border-2 border-white/25 border-t-accent-red-light animate-spin"
                      />
                    )}
                  </Link>
                );
              })}
            </div>

            {/* Right Side: Search, User Menu & Mobile Toggle */}
            <div className="flex items-center gap-2 xl:gap-4 shrink-0">
              <div className={`hidden lg:block transition-all duration-500 ease-spring ${isScrolled ? 'w-44 xl:w-64' : 'w-48 xl:w-64'}`}>
                <SearchBar variant="navbar" />
              </div>
              
              {/* User Menu Desktop */}
              <div className="hidden lg:block relative">
                {user ? (
                  <button
                    aria-expanded={userMenuOpen}
                    aria-haspopup="menu"
                    aria-label="User menu"
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="w-10 h-10 rounded-full bg-zinc-800 border border-white/10 flex items-center justify-center overflow-hidden hover:border-white/30 hover:scale-105 active:scale-95 transition-[background-color,color,transform] shadow-inner"
                  >
                    {user.avatarUrl ? (
                      <img src={user.avatarUrl} alt={user.name} className="w-full h-full object-cover" />
                    ) : (
                      <span className="font-bold text-white text-sm">{user.name.charAt(0).toUpperCase()}</span>
                    )}
                  </button>
                ) : (
                  <button
                    onClick={() => setIsAuthModalOpen(true)}
                    className="px-5 py-2 bg-accent-red hover:bg-accent-red/80 text-white text-sm font-bold rounded-full hover:scale-105 active:scale-95 transition-[background-color,color,transform] shadow-[0_0_15px_rgba(225,29,72,0.3)] whitespace-nowrap"
                  >
                    Sign In
                  </button>
                )}
                
                {/* Dropdown Menu */}
                {user && userMenuOpen && (
                  <>
                    <button type="button" aria-label="Close menu" className="fixed inset-0 z-40 w-full h-full cursor-default bg-transparent border-none p-0 m-0" onClick={() => setUserMenuOpen(false)}></button>
                    <div
                      role="menu"
                      aria-label="User account menu"
                      className="absolute right-0 mt-3 w-64 rounded-2xl bg-[#0a0a10]/96 border border-white/12 shadow-[0_24px_64px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.08)] p-2 z-50 animate-fade-in origin-top-right"
                    >
                      <div className="flex items-center gap-3 px-2.5 pt-2 pb-3 mb-1.5 border-b border-white/10">
                        <div className="w-10 h-10 rounded-full bg-bg-tertiary border border-white/15 flex items-center justify-center overflow-hidden shrink-0">
                          {user.avatarUrl ? (
                            <img src={user.avatarUrl} alt={user.name} className="w-full h-full object-cover" />
                          ) : (
                            <span className="font-bold text-white text-sm">{user.name.charAt(0).toUpperCase()}</span>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-bold text-white truncate">{user.name}</p>
                          <p className="text-xs text-zinc-400 truncate">{user.email}</p>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <Link
                          href="/profile"
                          role="menuitem"
                          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-zinc-300 hover:text-white hover:bg-white/8 active:scale-[0.98] transition-[background-color,color,transform]"
                          onClick={() => setUserMenuOpen(false)}
                        >
                          <Settings size={16} className="text-zinc-400" />
                          <span>Account Settings</span>
                        </Link>
                        <Link
                          href="/profile?tab=watchlist"
                          role="menuitem"
                          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-zinc-300 hover:text-white hover:bg-white/8 active:scale-[0.98] transition-[background-color,color,transform]"
                          onClick={() => setUserMenuOpen(false)}
                        >
                          <Bookmark size={16} className="text-zinc-400" />
                          <span>My Watchlist</span>
                        </Link>
                      </div>

                      <div className="border-t border-white/10 mt-1.5 pt-1.5">
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => { logout(); setUserMenuOpen(false); }}
                          className="w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-accent-red-light hover:text-white hover:bg-accent-red/15 active:scale-[0.98] transition-[background-color,color,transform]"
                        >
                          <LogOut size={16} />
                          <span>Sign Out</span>
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>

              <button 
                type="button"
                aria-label="Toggle Search"
                aria-expanded={mobileSearchOpen}
                className="lg:hidden w-11 h-11 rounded-full flex items-center justify-center text-zinc-300 hover:text-white hover:bg-white/10 active:scale-95 transition-[background-color,color,transform]"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setMobileSearchOpen((open) => !open);
                }}
              >
                <SearchIcon className="w-5 h-5" strokeWidth={1.5} />
              </button>

              {!mobileMenuOpen && (
                <button
                  ref={toggleBtnRef}
                  type="button"
                  aria-label="Open mobile menu"
                  aria-expanded={false}
                  aria-controls="mobile-menu-dialog"
                  className="lg:hidden w-11 h-11 rounded-full flex items-center justify-center text-zinc-300 hover:text-white hover:bg-white/10 active:scale-95 transition-[background-color,color,transform] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-red-light"
                  onClick={() => {
                    setMobileSearchOpen(false);
                    setMobileMenuOpen(true);
                  }}
                >
                  <Menu size={22} aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </nav>

        {/* Mobile Search Dropdown anchored directly below navbar */}
        {mobileSearchOpen && !mobileMenuOpen && (
          <div className="pointer-events-auto w-full max-w-2xl mt-2 px-1 lg:hidden animate-fade-in relative z-9995">
            <SearchBar variant="page" onClose={() => setMobileSearchOpen(false)} />
          </div>
        )}
      </div>

      {/* Click-outside backdrop for mobile search */}
      {mobileSearchOpen && !mobileMenuOpen && (
        <button
          type="button"
          aria-label="Close search"
          onClick={() => setMobileSearchOpen(false)}
          className="fixed inset-0 z-9980 bg-black/50 lg:hidden cursor-default border-none p-0 m-0"
        />
      )}

      {/* Full-Screen Accessible Mobile Navigation Menu */}
      {mobileMenuOpen && (
        <div
          id="mobile-menu-dialog"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation Menu"
          ref={dialogRef}
          className="fixed inset-0 z-10000 flex flex-col items-center overflow-y-auto bg-bg-primary animate-fade-in lg:hidden"
          style={{ animationDuration: '200ms' }}
        >
          <div className="flex w-full items-center justify-between px-6 py-4">
            <Link
              href="/"
              onClick={closeMenu}
              className="shrink-0 transition-transform hover:scale-105 duration-300 ease-spring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-red-light rounded-full"
            >
              <Logo showText={true} />
            </Link>
            <button
              ref={closeBtnRef}
              type="button"
              onClick={closeMenu}
              aria-label="Close mobile menu"
              className="flex h-11 w-11 items-center justify-center rounded-full text-white/70 transition-[background-color,color,transform] hover:text-white hover:bg-white/10 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-red-light"
            >
              <X size={22} aria-hidden="true" />
            </button>
          </div>

          <div className="my-auto flex w-full max-w-sm flex-col items-center gap-8 px-6 py-8">
            <nav
              aria-label="Mobile navigation"
              className="flex flex-col items-center gap-4 text-center"
            >
              {navLinks.map((link) => {
                const isExternal = link.href.startsWith('http');
                const isActive = !isExternal && pathname === link.href;
                const isPending = !isExternal && pendingHref === link.href;
                return (
                  <Link
                    key={link.name}
                    href={link.href}
                    prefetch={isExternal || link.href !== '/' ? false : undefined}
                    target={isExternal ? '_blank' : undefined}
                    rel={isExternal ? 'noopener noreferrer' : undefined}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => {
                      handleNavClick(link.href, isExternal);
                      closeMenu();
                    }}
                    className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg px-4 text-2xl font-outfit font-semibold tracking-tight transition-[background-color,color,transform] duration-200 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-red-light ${
                      isActive || isPending ? 'text-white' : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    <span>{link.name}</span>
                    {isPending && (
                      <span
                        aria-hidden="true"
                        className="h-3.5 w-3.5 rounded-full border-2 border-white/25 border-t-accent-red-light animate-spin"
                      />
                    )}
                    {isExternal && (
                      <ArrowUpRight size={16} className="text-zinc-500 shrink-0" aria-hidden="true" />
                    )}
                  </Link>
                );
              })}
            </nav>

            <div className="h-px w-24 bg-linear-to-r from-transparent via-white/20 to-transparent" />

            {user ? (
              <div className="flex flex-col items-center gap-4 text-center w-full">
                <div className="flex flex-col items-center gap-2.5">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/15 bg-bg-tertiary">
                    {user.avatarUrl ? (
                      <img src={user.avatarUrl} alt={user.name} className="h-full w-full object-cover" />
                    ) : (
                      <span className="text-base font-bold text-white">{user.name.charAt(0).toUpperCase()}</span>
                    )}
                  </div>
                  <div className="min-w-0 max-w-full">
                    <p className="truncate text-base font-bold text-white">{user.name}</p>
                    <p className="truncate text-xs text-zinc-400">{user.email}</p>
                  </div>
                </div>
                <div className="flex flex-col items-center gap-2 w-full">
                  <Link
                    href="/profile"
                    onClick={closeMenu}
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-medium text-zinc-300 hover:text-white hover:bg-white/6 active:scale-95 transition-[background-color,color,transform]"
                  >
                    <Settings size={16} className="text-zinc-400" aria-hidden="true" />
                    <span>Account Settings</span>
                  </Link>
                  <Link
                    href="/profile?tab=watchlist"
                    onClick={closeMenu}
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-medium text-zinc-300 hover:text-white hover:bg-white/6 active:scale-95 transition-[background-color,color,transform]"
                  >
                    <Bookmark size={16} className="text-zinc-400" aria-hidden="true" />
                    <span>My Watchlist</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => { logout(); closeMenu(); }}
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-medium text-accent-red-light hover:text-white hover:bg-accent-red/15 active:scale-95 transition-[background-color,color,transform]"
                  >
                    <LogOut size={16} aria-hidden="true" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => { closeMenu(); setIsAuthModalOpen(true); }}
                className="min-h-11 rounded-full bg-accent-red hover:bg-accent-red-light px-8 py-3 text-sm font-bold text-white shadow-[0_8px_24px_rgba(225,29,72,0.35)] active:scale-95 transition-[background-color,color,transform] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-red-light"
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      )}

      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
    </>
  );
};

export default Navbar;
