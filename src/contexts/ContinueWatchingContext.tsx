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

export function ContinueWatchingProvider({ children }: { children: React.ReactNode }) {
  const [watchHistory, setWatchHistory] = useState<WatchProgress[]>([]);
  const [loading, setLoading] = useState(true);
  const { token, user } = useAuth();

  const fetchBackendHistory = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/progress`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        const historyData = data.items || data;
        // Map backend schema to frontend WatchProgress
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
  }, [token]);

  useEffect(() => {
    if (token) {
      fetchBackendHistory();
    } else {
      setWatchHistory(getLocalWatchHistory());
      setLoading(false);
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
    (item: Omit<WatchProgress, 'lastWatched'> & { lastWatched?: string }) => {
      // Ensure lastWatched is always a string when stored
      const fullItem: WatchProgress = {
        ...item,
        lastWatched: item.lastWatched || new Date().toISOString(),
      };
      if (token) {
        syncToBackend(fullItem).then(fetchBackendHistory);
      } else {
        addToLocalWatchHistory(fullItem);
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
    async (id: number, mediaType: string) => {
      if (token) {
        try {
          await fetch(`${API_URL}/progress/${id}`, {
            method: 'DELETE',
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });
          fetchBackendHistory();
        } catch (e) {
          console.error('Failed to delete progress from backend', e);
        }
      } else {
        removeFromLocalWatchHistory(id, mediaType);
        setWatchHistory(getLocalWatchHistory());
      }
    },
    [token, fetchBackendHistory]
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
        loading,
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
