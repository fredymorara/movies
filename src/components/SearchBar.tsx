'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Search } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useSearchMulti } from '@/hooks/useTMDB';
import { useSearchAnime } from '@/hooks/useAnilist';
import { getImageUrl } from '@/lib/tmdb';
import { MediaItem } from '@/lib/tmdb-types';

interface SearchBarProps {
  variant?: 'navbar' | 'page';
  defaultValue?: string;
  onClose?: () => void;
}

export const SearchBar: React.FC<SearchBarProps> = ({ variant = 'navbar', defaultValue = '', onClose }) => {
  const [query, setQuery] = useState(defaultValue);
  const [debouncedQuery, setDebouncedQuery] = useState(defaultValue);
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const pathname = usePathname();
  const isAnimeRoute = pathname?.startsWith('/anime');

  // Debounce query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query);
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  // Fetch suggestions conditionally
  const { data: tmdbData, isLoading: isTmdbLoading } = useSearchMulti(debouncedQuery, 1, !isAnimeRoute);
  const { data: animeData, isLoading: isAnimeLoading } = useSearchAnime(debouncedQuery, 1, isAnimeRoute);

  const suggestions = isAnimeRoute 
    ? (animeData?.results?.slice(0, 5) || []) 
    : (tmdbData?.results?.slice(0, 5) || []);
    
  const isLoading = isAnimeRoute ? isAnimeLoading : isTmdbLoading;

  // Click outside to close
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSubmit = (e: React.SyntheticEvent<HTMLFormElement> | React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    if (query.trim()) {
      setIsOpen(false);
      if (onClose) onClose();
      if (isAnimeRoute) {
        router.push(`/anime/search?q=${encodeURIComponent(query.trim())}`);
      } else {
        router.push(`/search?q=${encodeURIComponent(query.trim())}`);
      }
    }
  };

  const handleFocus = () => {
    if (query.trim()) setIsOpen(true);
  };

  const handleSuggestionClick = () => {
    setIsOpen(false);
    if (onClose) onClose();
    setQuery('');
  };

  return (
    <div ref={wrapperRef} className={`relative w-full ${variant === 'page' ? 'max-w-3xl mx-auto' : 'max-w-md'}`}>
      <form onSubmit={handleSubmit} className="relative w-full">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Search className="h-5 w-5 text-zinc-400" />
        </div>
        <input
          type="text"
          aria-label="Search movies and TV shows"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(e.target.value.trim().length > 0);
          }}
          onFocus={handleFocus}
          placeholder={isAnimeRoute ? "Search anime..." : "Search movies, TV shows..."}
          className={`block w-full pl-10 pr-3 rounded-full bg-bg-tertiary border border-border focus:border-accent-red focus-visible:ring-1 focus-visible:ring-accent-red text-white placeholder-zinc-500 sm:text-sm transition-colors
            ${variant === 'page' ? 'py-4 text-lg' : 'py-2'}`}
        />
        {isLoading && query && (
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
            <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-accent-red"></div>
          </div>
        )}
      </form>

      {/* Dropdown suggestions */}
      {isOpen && suggestions.length > 0 && (
        <div className="absolute z-50 mt-2 w-full bg-bg-secondary border border-border rounded-lg shadow-xl overflow-hidden animate-fade-in">
          <ul className="max-h-96 overflow-y-auto">
            {suggestions.map((item: MediaItem) => (
              <li key={item.id}>
                <Link
                  href={`/${item.media_type}/${item.id}`}
                  onClick={handleSuggestionClick}
                  className="flex items-center p-3 hover:bg-bg-hover transition-colors gap-3 border-b border-border last:border-0"
                >
                  <div className="shrink-0 w-12 h-18 bg-bg-tertiary rounded overflow-hidden">
                    {item.poster_path ? (
                      <img
                        src={getImageUrl(item.poster_path, 'w92')}
                        alt={(item.media_type === 'movie' ? item.title : item.name) || 'Media poster'}
                        className="object-cover w-full h-full"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs text-zinc-500">No Image</div>
                    )}
                  </div>
                  <div className="flex flex-col flex-1 min-w-0">
                    <span className="text-white font-medium truncate">
                      {item.media_type === 'movie' ? item.title : item.name}
                    </span>
                    <div className="flex items-center gap-2 text-xs text-zinc-400 mt-1">
                      <span className="capitalize px-1.5 py-0.5 bg-bg-tertiary rounded text-[10px]">
                        {item.media_type === 'movie' ? 'Movie' : item.media_type === 'tv' ? 'TV Show' : 'Anime'}
                      </span>
                      <span>
                        {item.media_type === 'movie' 
                          ? item.release_date?.substring(0, 4) 
                          : item.first_air_date?.substring(0, 4)}
                      </span>
                    </div>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
          <button 
            type="button"
            onClick={handleSubmit}
            className="w-full block p-3 text-center text-sm text-accent-red hover:bg-bg-hover cursor-pointer border-t border-border font-medium"
          >
            See all results for &quot;{query}&quot;
          </button>
        </div>
      )}
    </div>
  );
};
