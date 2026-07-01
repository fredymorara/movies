'use client';

import { useQuery } from '@tanstack/react-query';
import { searchAnime, AniListMedia, mapAniListToMediaItem } from '@/lib/anilist';

export function useSearchAnime(query: string, page: number = 1, isEnabled: boolean = true) {
  return useQuery({
    queryKey: ['searchAnime', query, page],
    queryFn: async () => {
      const data = await searchAnime(query, page);
      // Map to standard TMDB MediaItem format so it can be consumed by UI easily
      return {
        results: data.media.map(mapAniListToMediaItem),
        page: page,
        total_pages: data.pageInfo.lastPage,
        total_results: data.pageInfo.total
      };
    },
    enabled: query.length > 0 && isEnabled,
  });
}
