'use client';

import { createContext, useContext, useState, useEffect, useCallback, useMemo, type ReactNode } from 'react';
import type { WatchProgress as ContinueWatchingItem } from './tmdb-types';

const STORAGE_KEY = 'flic_movies_continue_watching';
const MAX_ITEMS = 20;

interface ContinueWatchingContextValue {
  items: ContinueWatchingItem[];
  addOrUpdate: (item: ContinueWatchingItem) => void;
  remove: (id: number, mediaType: 'movie' | 'tv') => void;
  clear: () => void;
}

const ContinueWatchingContext = createContext<ContinueWatchingContextValue | null>(null);

function loadItems(): ContinueWatchingItem[] {
  if (globalThis.window === undefined) return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveItems(items: ContinueWatchingItem[]) {
  if (globalThis.window === undefined) return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // storage full or unavailable
  }
}

export function ContinueWatchingProvider({ children }: { readonly children: ReactNode }) {
  const [items, setItems] = useState<ContinueWatchingItem[]>([]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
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

  const value = useMemo(() => ({ items, addOrUpdate, remove, clear }), [items, addOrUpdate, remove, clear]);

  return (
    <ContinueWatchingContext.Provider value={value}>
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
