import { useState, useCallback, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { config } from '@/lib/config';

export interface WatchlistItem {
  id: string;
  tmdbId: number;
  mediaType: 'movie' | 'tv' | 'anime';
  title: string;
  posterPath: string | null;
  createdAt: string;
}

const API_URL = config.apiUrl;

export function useWatchlist() {
  const { user } = useAuth();
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchWatchlist = useCallback(async () => {
    if (!user) {
      setWatchlist([]);
      setLoading(false);
      return;
    }

    try {
      const res = await fetch(`${API_URL}/watchlist`, {
        credentials: 'include',
      });
      if (res.ok) {
        const data = await res.json();
        setWatchlist(data.items || data); // Fallback to `data` array if backend isn't updated yet
      }
    } catch (error) {
      console.error('Failed to fetch watchlist:', error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchWatchlist();
  }, [fetchWatchlist]);

  const isInWatchlist = useCallback((tmdbId: number, mediaType: 'movie' | 'tv' | 'anime') => {
    return watchlist.some(item => item.tmdbId === tmdbId && item.mediaType === mediaType);
  }, [watchlist]);

  const toggleWatchlist = async (media: { tmdbId: number, mediaType: 'movie' | 'tv' | 'anime', title: string, posterPath: string | null }) => {
    if (!user) return { success: false, error: 'unauthorized' };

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
          credentials: 'include',
        });
      } else {
        await fetch(`${API_URL}/watchlist`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          credentials: 'include',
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
