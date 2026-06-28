'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  useMemo,
} from 'react';
import type { WatchProgress } from '@/lib/tmdb-types';
import {
  getWatchHistory as getLocalWatchHistory,
  addToWatchHistory as addToLocalWatchHistory,
  updateWatchProgress as updateLocalWatchProgress,
  removeFromWatchHistory as removeFromLocalWatchHistory,

} from '@/lib/continue-watching';
import { useAuth } from './AuthContext';
import { config } from '@/lib/config';

interface ContinueWatchingContextValue {
  watchHistory: WatchProgress[];
  loading: boolean;
  addToHistory: (item: Omit<WatchProgress, 'lastWatched'> & { lastWatched?: string }) => void;
  updateProgress: (id: number, mediaType: string, progress: number, timestamp?: number, duration?: number) => void;
  removeFromHistory: (id: number, mediaType: string) => void;
  isInHistory: (id: number, mediaType: string) => boolean;
}

const ContinueWatchingContext = createContext<ContinueWatchingContextValue | undefined>(undefined);

const API_URL = config.apiUrl;

export function ContinueWatchingProvider({ children }: Readonly<{ children: React.ReactNode }>) {
  const [watchHistory, setWatchHistory] = useState<WatchProgress[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const fetchBackendHistory = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/progress`, {
        credentials: 'include',
      });
      if (res.ok) {
        const data = await res.json();
        const historyData = data.items || data;
        // Map backend schema to frontend WatchProgress
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const mappedHistory = historyData.map((item: any) => ({
          id: item.tmdbId,
          title: item.title,
          posterPath: item.posterPath,
          mediaType: item.mediaType,
          progress: item.progress,
          timestamp: item.timestamp,
          duration: item.duration,
          season: item.season,
          episode: item.episode,
          episodeTitle: item.episodeTitle,
          lastWatched: item.lastWatched,
        }));
        setWatchHistory(mappedHistory);
      }
    } catch (e) {
      console.error('Failed to fetch backend watch history', e);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      fetchBackendHistory();
    } else {
      setWatchHistory(getLocalWatchHistory());
      setLoading(false);
    }
  }, [user, fetchBackendHistory]);

  const syncToBackend = useCallback(async (item: WatchProgress) => {
    if (!user) return;
    try {
      await fetch(`${API_URL}/progress`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          tmdbId: item.id,
          mediaType: item.mediaType,
          title: item.title,
          posterPath: item.posterPath,
          progress: item.progress,
          timestamp: item.timestamp || 0,
          duration: item.duration || 0,
          season: item.season,
          episode: item.episode,
          episodeTitle: item.episodeTitle,
        }),
      });
    } catch (e) {
      console.error('Failed to sync progress to backend', e);
    }
  }, [user]);

  const addToHistory = useCallback(
    (item: Omit<WatchProgress, 'lastWatched'> & { lastWatched?: string }) => {
      // Ensure lastWatched is always a string when stored
      const fullItem: WatchProgress = {
        ...item,
        lastWatched: item.lastWatched || new Date().toISOString(),
      };
      
      // Optimistic state update
      setWatchHistory((prev) => {
        if (prev.some((i) => i.id === fullItem.id && i.mediaType === fullItem.mediaType)) {
          return prev;
        }
        return [fullItem, ...prev];
      });

      if (user) {
        syncToBackend(fullItem);
      } else {
        addToLocalWatchHistory(fullItem);
      }
    },
    [user, syncToBackend]
  );

  const updateProgress = useCallback(
    (id: number, mediaType: string, progress: number, timestamp?: number, duration?: number) => {
      setWatchHistory((prev) => {
        const existing = prev.find((i) => i.id === id && i.mediaType === mediaType);
        if (!existing) return prev;

        const updatedItem = { ...existing, progress, timestamp, duration };
        
        // Fire side-effects outside of render
        setTimeout(() => {
          if (user) {
            syncToBackend(updatedItem);
          } else {
            updateLocalWatchProgress(id, mediaType, progress, timestamp, duration);
          }
        }, 0);

        return prev.map((i) => (i.id === id && i.mediaType === mediaType ? updatedItem : i));
      });
    },
    [user, syncToBackend]
  );

  const removeFromHistory = useCallback(
    async (id: number, mediaType: string) => {
      // Optimistic UI update
      setWatchHistory((prev) => prev.filter((i) => !(i.id === id && i.mediaType === mediaType)));

      if (user) {
        try {
          await fetch(`${API_URL}/progress/${id}`, {
            method: 'DELETE',
            credentials: 'include',
          });
        } catch (e) {
          console.error('Failed to delete progress from backend', e);
        }
      } else {
        removeFromLocalWatchHistory(id, mediaType);
      }
    },
    [user]
  );

  const isInHistory = useCallback(
    (id: number, mediaType: string) => {
      return watchHistory.some((item) => item.id === id && item.mediaType === mediaType);
    },
    [watchHistory]
  );

  const contextValue = useMemo(
    () => ({
      watchHistory,
      loading,
      addToHistory,
      updateProgress,
      removeFromHistory,
      isInHistory,
    }),
    [watchHistory, loading, addToHistory, updateProgress, removeFromHistory, isInHistory]
  );

  return (
    <ContinueWatchingContext.Provider value={contextValue}>
      {children}
    </ContinueWatchingContext.Provider>
  );
}

export function useContinueWatching() {
  const context = useContext(ContinueWatchingContext);
  if (!context) {
    throw new Error('useContinueWatching must be used within a ContinueWatchingProvider');
  }
  return context;
}
