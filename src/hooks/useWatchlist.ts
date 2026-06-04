import { useState, useCallback, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';

export interface WatchlistItem {
  id: string;
  tmdbId: number;
  mediaType: 'movie' | 'tv';
  title: string;
  posterPath: string | null;
  createdAt: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

export function useWatchlist() {
  const { token, user } = useAuth();
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchWatchlist = useCallback(async () => {
    if (!token) {
      setWatchlist([]);
      setLoading(false);
      return;
    }

    try {
      const res = await fetch(`${API_URL}/watchlist`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setWatchlist(data);
      }
    } catch (error) {
      console.error('Failed to fetch watchlist:', error);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchWatchlist();
  }, [fetchWatchlist]);

  const isInWatchlist = useCallback((tmdbId: number, mediaType: 'movie' | 'tv') => {
    return watchlist.some(item => item.tmdbId === tmdbId && item.mediaType === mediaType);
  }, [watchlist]);

  const toggleWatchlist = async (media: { tmdbId: number, mediaType: 'movie' | 'tv', title: string, posterPath: string | null }) => {
    if (!token) return { success: false, error: 'unauthorized' };

    const isSaved = isInWatchlist(media.tmdbId, media.mediaType);

    // Optimistic update
    if (isSaved) {
      setWatchlist(prev => prev.filter(item => !(item.tmdbId === media.tmdbId && item.mediaType === media.mediaType)));
    } else {
      setWatchlist(prev => [{
        id: 'temp-' + Date.now(),
        ...media,
        createdAt: new Date().toISOString()
      }, ...prev]);
    }

    try {
      if (isSaved) {
        await fetch(`${API_URL}/watchlist/${media.mediaType}/${media.tmdbId}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        });
      } else {
        await fetch(`${API_URL}/watchlist`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(media)
        });
      }
      // Silently sync with server to get exact IDs and state
      fetchWatchlist();
      return { success: true, isSaved: !isSaved };
    } catch (error) {
      console.error('Toggle watchlist failed:', error);
      // Revert optimistic update
      fetchWatchlist();
      return { success: false, error: 'Network error' };
    }
  };

  return {
    watchlist,
    loading,
    isInWatchlist,
    toggleWatchlist,
    refreshWatchlist: fetchWatchlist
  };
}
