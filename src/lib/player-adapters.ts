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
// VidLink Adapter (https://vidlink.pro)
// ---------------------------------------------------------------------------
export const vidlinkAdapter: PlayerAdapter = {
  name: 'vidlink',
  displayName: 'Server 3',
  getEmbedUrl: ({ mediaType, tmdbId, season, episode, timestamp }) => {
    let url = '';
    if (mediaType === 'tv' && season && episode) {
      url = `https://vidlink.pro/tv/${tmdbId}/${season}/${episode}?primaryColor=EF4444&secondaryColor=170000&iconColor=EF4444&nextbutton=true`;
    } else {
      url = `https://vidlink.pro/movie/${tmdbId}?primaryColor=EF4444&secondaryColor=170000&iconColor=EF4444`;
    }
    
    if (timestamp) {
      url += `&startAt=${Math.floor(timestamp)}`;
    }
    
    return url;
  },
};

// ---------------------------------------------------------------------------
// VidSrc Adapter (https://vidsrc.to)
// ---------------------------------------------------------------------------
export const vidsrcAdapter: PlayerAdapter = {
  name: 'vidsrc',
  displayName: 'Server 4',
  getEmbedUrl: ({ mediaType, tmdbId, season, episode }) => {
    if (mediaType === 'tv' && season && episode) {
      return `https://vidsrc.to/embed/tv/${tmdbId}/${season}/${episode}`;
    }
    return `https://vidsrc.to/embed/movie/${tmdbId}`;
  },
};

// ---------------------------------------------------------------------------
// VidSrc.ru Adapter (https://vidsrc-embed.ru)
// ---------------------------------------------------------------------------
export const vidsrcRuAdapter: PlayerAdapter = {
  name: 'vidsrc-ru',
  displayName: 'Server 5',
  getEmbedUrl: ({ mediaType, tmdbId, season, episode }) => {
    if (mediaType === 'tv' && season && episode) {
      return `https://vidsrc-embed.ru/embed/tv?tmdb=${tmdbId}&season=${season}&episode=${episode}`;
    }
    return `https://vidsrc-embed.ru/embed/movie?tmdb=${tmdbId}`;
  },
};

// ---------------------------------------------------------------------------
// Available adapters and default
// ---------------------------------------------------------------------------
export const availableAdapters: PlayerAdapter[] = [videasyAdapter, vidnestAdapter, vidlinkAdapter, vidsrcAdapter, vidsrcRuAdapter];
export const activeAdapter: PlayerAdapter = videasyAdapter;
