'use client';

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import type { WatchProgress as ContinueWatchingItem } from './tmdb-types';

const STORAGE_KEY = 'streamvault_continue_watching';
const MAX_ITEMS = 20;

interface ContinueWatchingContextValue {
  items: ContinueWatchingItem[];
  addOrUpdate: (item: ContinueWatchingItem) => void;
  remove: (id: number, mediaType: 'movie' | 'tv') => void;
  clear: () => void;
}

const ContinueWatchingContext = createContext<ContinueWatchingContextValue | null>(null);

function loadItems(): ContinueWatchingItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveItems(items: ContinueWatchingItem[]) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // storage full or unavailable
  }
}

export function ContinueWatchingProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ContinueWatchingItem[]>([]);

  useEffect(() => {
    setItems(loadItems());
  }, []);

  const addOrUpdate = useCallback((item: ContinueWatchingItem) => {
    setItems((prev) => {
      const filtered = prev.filter(
        (i) => !(i.id === item.id && i.mediaType === item.mediaType)
      );
      const updated = [{ ...item, lastWatched: new Date().toISOString() }, ...filtered].slice(0, MAX_ITEMS);
      saveItems(updated);
      return updated;
    });
  }, []);

  const remove = useCallback((id: number, mediaType: 'movie' | 'tv') => {
    setItems((prev) => {
      const updated = prev.filter(
        (i) => !(i.id === id && i.mediaType === mediaType)
      );
      saveItems(updated);
      return updated;
    });
  }, []);

  const clear = useCallback(() => {
    setItems([]);
    saveItems([]);
  }, []);

  return (
    <ContinueWatchingContext.Provider value={{ items, addOrUpdate, remove, clear }}>
      {children}
    </ContinueWatchingContext.Provider>
  );
}

export function useContinueWatching(): ContinueWatchingContextValue {
  const ctx = useContext(ContinueWatchingContext);
  if (!ctx) {
    throw new Error('useContinueWatching must be used within ContinueWatchingProvider');
  }
  return ctx;
}
