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
  getWatchHistory as getLocalWatchHistory,
  addToWatchHistory as addToLocalWatchHistory,
  updateWatchProgress as updateLocalWatchProgress,
  removeFromWatchHistory as removeFromLocalWatchHistory,
  isInWatchHistory as isInLocalWatchHistory,
} from '@/lib/continue-watching';
import { useAuth } from './AuthContext';

interface ContinueWatchingContextValue {
  watchHistory: WatchProgress[];
  addToHistory: (item: WatchProgress) => void;
  updateProgress: (id: number, mediaType: string, progress: number, timestamp?: number, duration?: number) => void;
  removeFromHistory: (id: number, mediaType: string) => void;
  isInHistory: (id: number, mediaType: string) => boolean;
}

const ContinueWatchingContext = createContext<ContinueWatchingContextValue | null>(null);

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

export function ContinueWatchingProvider({ children }: { children: React.ReactNode }) {
  const [watchHistory, setWatchHistory] = useState<WatchProgress[]>([]);
  const { token, user } = useAuth();

  const fetchBackendHistory = useCallback(async () => {
    if (!token) return;
    try {
      const res = await fetch(`${API_URL}/progress`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        // Map backend schema to frontend WatchProgress
        const mappedHistory = data.map((item: any) => ({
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
    }
  }, [token]);

  useEffect(() => {
    if (token) {
      fetchBackendHistory();
    } else {
      setWatchHistory(getLocalWatchHistory());
    }
  }, [token, fetchBackendHistory]);

  const syncToBackend = async (item: WatchProgress) => {
    if (!token) return;
    try {
      await fetch(`${API_URL}/progress`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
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
  };

  const addToHistory = useCallback(
    (item: WatchProgress) => {
      if (token) {
        syncToBackend(item).then(fetchBackendHistory);
      } else {
        addToLocalWatchHistory(item);
        setWatchHistory(getLocalWatchHistory());
      }
    },
    [token, fetchBackendHistory]
  );

  const updateProgress = useCallback(
    (id: number, mediaType: string, progress: number, timestamp?: number, duration?: number) => {
      if (token) {
        // Backend update via saveProgress (requires building the full item or doing a targeted update)
        // Since we upsert, we need the existing item context
        const existing = watchHistory.find((i) => i.id === id && i.mediaType === mediaType);
        if (existing) {
          const updated = { ...existing, progress, timestamp, duration };
          syncToBackend(updated).then(fetchBackendHistory);
        }
      } else {
        updateLocalWatchProgress(id, mediaType, progress, timestamp, duration);
        setWatchHistory(getLocalWatchHistory());
      }
    },
    [token, watchHistory, fetchBackendHistory]
  );

  const removeFromHistory = useCallback(
    (id: number, mediaType: string) => {
      if (token) {
        // Note: ProgressModule currently does not have a DELETE route in the plan for progress.
        // If we want to hide it, we might need a delete endpoint, but continue watching usually just holds recent.
        // Let's implement local removal for now, and a future API route can be added if needed.
        console.warn('Backend progress deletion not implemented in API yet.');
      } else {
        removeFromLocalWatchHistory(id, mediaType);
        setWatchHistory(getLocalWatchHistory());
      }
    },
    [token]
  );

  const isInHistory = useCallback(
    (id: number, mediaType: string) => {
      return watchHistory.some((item) => item.id === id && item.mediaType === mediaType);
    },
    [watchHistory]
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

export function useContinueWatching() {
  const context = useContext(ContinueWatchingContext);
  if (!context) {
    throw new Error('useContinueWatching must be used within a ContinueWatchingProvider');
  }
  return context;
}
