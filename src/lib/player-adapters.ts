export interface PlayerAdapter {
  name: string;
  getEmbedUrl(params: {
    mediaType: 'movie' | 'tv';
    tmdbId: number;
    season?: number;
    episode?: number;
  }): string;
}

// ---------------------------------------------------------------------------
// VidEasy Adapter (https://videasy.net)
// ---------------------------------------------------------------------------
export const videasyAdapter: PlayerAdapter = {
  name: 'videasy',
  getEmbedUrl: ({ mediaType, tmdbId, season, episode }) => {
    // We append the color EF4444 (Matte Red theme), nextEpisode, episodeSelector, overlay
    const baseParams = '?color=EF4444&overlay=true';
    if (mediaType === 'tv' && season && episode) {
      return `https://player.videasy.net/tv/${tmdbId}/${season}/${episode}${baseParams}&nextEpisode=true&episodeSelector=true`;
    }
    return `https://player.videasy.net/movie/${tmdbId}${baseParams}`;
  },
};

// ---------------------------------------------------------------------------
// Active adapter — change this to switch video sources
// ---------------------------------------------------------------------------
export const activeAdapter: PlayerAdapter = videasyAdapter;
