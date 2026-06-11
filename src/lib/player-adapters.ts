export interface PlayerAdapter {
  name: string;
  displayName?: string;
  getEmbedUrl(params: {
    mediaType: 'movie' | 'tv';
    tmdbId: number;
    season?: number;
    episode?: number;
    timestamp?: number;
  }): string;
}

// ---------------------------------------------------------------------------
// VidEasy Adapter (https://videasy.net)
// ---------------------------------------------------------------------------
export const videasyAdapter: PlayerAdapter = {
  name: 'videasy',
  displayName: 'Server 1',
  getEmbedUrl: ({ mediaType, tmdbId, season, episode, timestamp }) => {
    // We append the color EF4444 (Matte Red theme), nextEpisode, episodeSelector, overlay
    let baseParams = '?color=EF4444&overlay=true';
    if (timestamp) {
      baseParams += `&progress=${Math.floor(timestamp)}`;
    }
    
    if (mediaType === 'tv' && season && episode) {
      return `https://player.videasy.net/tv/${tmdbId}/${season}/${episode}${baseParams}&nextEpisode=true&episodeSelector=true`;
    }
    return `https://player.videasy.net/movie/${tmdbId}${baseParams}`;
  },
};

// ---------------------------------------------------------------------------
// VidNest Adapter (https://vidnest.fun)
// ---------------------------------------------------------------------------
export const vidnestAdapter: PlayerAdapter = {
  name: 'vidnest',
  displayName: 'Server 2',
  getEmbedUrl: ({ mediaType, tmdbId, season, episode, timestamp }) => {
    if (mediaType === 'tv' && season && episode) {
      let url = `https://vidnest.fun/tv/${tmdbId}/${season}/${episode}?prevepisode=hide&nextepisode=hide&bottomsettings=off`;
      if (timestamp) {
        url += `&progress=${Math.floor(timestamp)}`;
      }
      return url;
    }
    
    // Movie
    let url = `https://vidnest.fun/movie/${tmdbId}?servericon=hide&topcaption=false&timeslider=0`;
    if (timestamp) {
      url += `&startAt=${Math.floor(timestamp)}`;
    }
    return url;
  },
};

// ---------------------------------------------------------------------------
// Available adapters and default
// ---------------------------------------------------------------------------
export const availableAdapters: PlayerAdapter[] = [videasyAdapter, vidnestAdapter];
export const activeAdapter: PlayerAdapter = videasyAdapter;
