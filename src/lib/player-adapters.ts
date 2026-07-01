export interface PlayerAdapter {
  name: string;
  displayName?: string;
  supportsAnime?: boolean;
  getEmbedUrl(params: {
    mediaType: 'movie' | 'tv' | 'anime';
    tmdbId: number;
    season?: number;
    episode?: number;
    timestamp?: number;
    audioPref?: 'sub' | 'dub';
    autoPlay?: boolean;
    autoSkip?: boolean;
  }): string;
}

// ---------------------------------------------------------------------------
// VidEasy Adapter (https://videasy.net)
// ---------------------------------------------------------------------------
const videasyAdapter: PlayerAdapter = {
  name: 'videasy',
  displayName: 'Server 1',
  supportsAnime: false,
  getEmbedUrl: ({ mediaType, tmdbId, season, episode, timestamp }) => {
    // We append the color EF4444 (Matte Red theme), nextEpisode, episodeSelector, overlay
    let baseParams = '?color=EF4444&overlay=true';
    if (timestamp) {
      baseParams += `&progress=${Math.floor(timestamp)}`;
    }
    
    if (mediaType === 'anime') {
      if (episode) {
        return `https://player.videasy.net/anime/${tmdbId}/${episode}${baseParams}&nextEpisode=true&episodeSelector=true&autoplayNextEpisode=true`;
      }
      return `https://player.videasy.net/anime/${tmdbId}${baseParams}`;
    }
    
    if (mediaType === 'tv' && season && episode) {
      return `https://player.videasy.net/tv/${tmdbId}/${season}/${episode}${baseParams}&nextEpisode=true&episodeSelector=true&autoplayNextEpisode=true`;
    }
    return `https://player.videasy.net/movie/${tmdbId}${baseParams}`;
  },
};

// ---------------------------------------------------------------------------
// VidNest Adapter (https://vidnest.fun)
// ---------------------------------------------------------------------------
const vidnestAdapter: PlayerAdapter = {
  name: 'vidnest',
  displayName: 'Server 2',
  supportsAnime: true,
  getEmbedUrl: ({ mediaType, tmdbId, season, episode, timestamp, audioPref, autoPlay, autoSkip }) => {
    if (mediaType === 'anime') {
      let url = `https://vidnest.fun/anime/${tmdbId}/${episode || 1}/${audioPref || 'sub'}`;
      const params: string[] = [];
      if (timestamp) params.push(`progress=${Math.floor(timestamp)}`);
      if (autoPlay) params.push(`autoplay=true`);
      if (autoSkip) params.push(`autoskip=true`);
      if (params.length > 0) url += `?${params.join('&')}`;
      return url;
    }

    if (mediaType === 'tv' && season && episode) {
      let url = `https://vidnest.fun/tv/${tmdbId}/${season}/${episode}`;
      if (timestamp) url += `?progress=${Math.floor(timestamp)}`;
      return url;
    }
    
    // Movie
    let url = `https://vidnest.fun/movie/${tmdbId}`;
    if (timestamp) url += `?startAt=${Math.floor(timestamp)}`;
    return url;
  },
};

// ---------------------------------------------------------------------------
// VidLink Adapter (https://vidlink.pro)
// ---------------------------------------------------------------------------
const vidlinkAdapter: PlayerAdapter = {
  name: 'vidlink',
  displayName: 'Server 3',
  getEmbedUrl: ({ mediaType, tmdbId, season, episode, timestamp, autoPlay }) => {
    let url = '';
    const colors = 'primaryColor=10b981&secondaryColor=a2a2a2&iconColor=eefdec';
    
    if (mediaType === 'tv' && season && episode) {
      url = `https://vidlink.pro/tv/${tmdbId}/${season}/${episode}?${colors}&nextbutton=true`;
    } else {
      url = `https://vidlink.pro/movie/${tmdbId}?${colors}`;
    }
    
    if (timestamp) {
      url += `&startAt=${Math.floor(timestamp)}`;
    }
    if (autoPlay !== undefined) {
      url += `&autoplay=${autoPlay}`;
    }
    
    return url;
  },
};

// ---------------------------------------------------------------------------
// VidSrc Adapter (https://vidsrc.to)
// ---------------------------------------------------------------------------
const vidsrcAdapter: PlayerAdapter = {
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
const vidsrcRuAdapter: PlayerAdapter = {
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
