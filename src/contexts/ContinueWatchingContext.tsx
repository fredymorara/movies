'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import type { WatchProgress } from '@/lib/tmdb-types';
import {
  getWatchHistory,
  addToWatchHistory,
  updateWatchProgress,
  removeFromWatchHistory,
  isInWatchHistory,
} from '@/lib/continue-watching';

// ---------------------------------------------------------------------------
// Context shape
// ---------------------------------------------------------------------------
interface ContinueWatchingContextValue {
  watchHistory: WatchProgress[];
  addToHistory: (item: WatchProgress) => void;
  updateProgress: (id: number, mediaType: string, progress: number) => void;
  removeFromHistory: (id: number, mediaType: string) => void;
  isInHistory: (id: number, mediaType: string) => boolean;
}

const ContinueWatchingContext = createContext<ContinueWatchingContextValue | null>(null);

// ---------------------------------------------------------------------------
// Provider
// ---------------------------------------------------------------------------
export function ContinueWatchingProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [watchHistory, setWatchHistory] = useState<WatchProgress[]>([]);

  // Hydrate from localStorage on mount
  useEffect(() => {
    setWatchHistory(getWatchHistory());
  }, []);

  const addToHistory = useCallback((item: WatchProgress) => {
    addToWatchHistory(item);
    setWatchHistory(getWatchHistory());
  }, []);

  const updateProgress = useCallback(
    (id: number, mediaType: string, progress: number) => {
      updateWatchProgress(id, mediaType, progress);
      setWatchHistory(getWatchHistory());
    },
    []
  );

  const removeFromHistory = useCallback(
    (id: number, mediaType: string) => {
      removeFromWatchHistory(id, mediaType);
      setWatchHistory(getWatchHistory());
    },
    []
  );

  const isInHistory = useCallback(
    (id: number, mediaType: string) => isInWatchHistory(id, mediaType),
    []
  );

  return (
    <ContinueWatchingContext.Provider
      value={{
        watchHistory,
        addToHistory,
        updateProgress,
        removeFromHistory,
        isInHistory,
      }}
    >
      {children}
    </ContinueWatchingContext.Provider>
  );
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------
export function useContinueWatching() {
  const context = useContext(ContinueWatchingContext);
  if (!context) {
    throw new Error(
      'useContinueWatching must be used within a ContinueWatchingProvider'
    );
  }
  return context;
}
