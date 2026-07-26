export interface PlayerAdapter {
  name: string;
  displayName?: string;
  getEmbedUrl(params: {
    mediaType: 'movie' | 'tv';
    tmdbId: number;
    season?: number;
    episode?: number;
    timestamp?: number;
    autoPlay?: boolean;
    autoSkip?: boolean;
  }): string;
}

// ---------------------------------------------------------------------------
// VidEasy Adapter (https://videasy.net)
// ---------------------------------------------------------------------------
const videasyAdapter: PlayerAdapter = {
  name: 'videasy',
  displayName: 'Easee',
  getEmbedUrl: ({ mediaType, tmdbId, season, episode, timestamp }) => {
    // We append the color EF4444 (Matte Red theme), nextEpisode, episodeSelector, overlay
    let baseParams = '?color=EF4444&overlay=true';
    if (timestamp) {
      baseParams += `&progress=${Math.floor(timestamp)}`;
    }
    
    if (mediaType === 'tv' && season && episode) {
      return `https://player.videasy.net/tv/${tmdbId}/${season}/${episode}${baseParams}&nextEpisode=true&episodeSelector=true&autoplayNextEpisode=true`;
    }
    return `https://player.videasy.net/movie/${tmdbId}${baseParams}`;
  },
};

// ---------------------------------------------------------------------------
// VidLink Adapter (https://vidlink.pro)
// ---------------------------------------------------------------------------
const vidlinkAdapter: PlayerAdapter = {
  name: 'vidlink',
  displayName: 'Link',
  getEmbedUrl: ({ mediaType, tmdbId, season, episode, timestamp }) => {
    let url = '';
    const colors = 'primaryColor=ef4444&secondaryColor=a2a2a2&iconColor=eefdec&muted=false';
    
    if (mediaType === 'tv' && season && episode) {
      url = `https://vidlink.pro/tv/${tmdbId}/${season}/${episode}?${colors}&nextbutton=true`;
    } else {
      url = `https://vidlink.pro/movie/${tmdbId}?${colors}`;
    }
    
    if (timestamp) {
      url += `&startAt=${Math.floor(timestamp)}`;
    }
    url += `&autoplay=false`;
    
    return url;
  },
};

// ---------------------------------------------------------------------------
// VidSrc Adapter (https://vidsrc-embed.ru)
// ---------------------------------------------------------------------------
const vidsrcAdapter: PlayerAdapter = {
  name: 'vidsrc',
  displayName: 'Source',
  getEmbedUrl: ({ mediaType, tmdbId, season, episode, autoPlay, timestamp }) => {
    let url = '';
    const params = [];
    
    if (autoPlay) params.push('autoplay=1');
    
    if (mediaType === 'tv' && season && episode) {
      params.push('autonext=1');
      url = `https://vidsrc-embed.ru/embed/tv?tmdb=${tmdbId}&season=${season}&episode=${episode}`;
    } else {
      url = `https://vidsrc-embed.ru/embed/movie?tmdb=${tmdbId}`;
    }
    
    if (timestamp) {
      params.push(`t=${Math.floor(timestamp)}`);
      params.push(`time=${Math.floor(timestamp)}`);
      params.push(`start=${Math.floor(timestamp)}`);
    }

    if (params.length > 0) {
      url += `&${params.join('&')}`;
    }
    
    return url;
  },
};

// ---------------------------------------------------------------------------
// Peachify Adapter (https://peachify.top)
// ---------------------------------------------------------------------------
const peachifyAdapter: PlayerAdapter = {
  name: 'peachify',
  displayName: 'Peach',
  getEmbedUrl: ({ mediaType, tmdbId, season, episode, autoPlay, timestamp }) => {
    let url = '';
    const params = [];
    
    // Match Flic Movies brand color
    params.push('accent=EF4444');
    
    if (autoPlay === false) params.push('autoPlay=false');
    
    if (mediaType === 'tv' && season && episode) {
      params.push('autoNext=true');
      url = `https://peachify.top/embed/tv/${tmdbId}/${season}/${episode}`;
    } else {
      url = `https://peachify.top/embed/movie/${tmdbId}`;
    }
    
    if (timestamp) {
      params.push(`t=${Math.floor(timestamp)}`);
    }

    if (params.length > 0) {
      url += `?${params.join('&')}`;
    }
    
    return url;
  },
};

// ---------------------------------------------------------------------------
// 2Embed Adapter (https://www.2embed.online)
// ---------------------------------------------------------------------------
const twoEmbedAdapter: PlayerAdapter = {
  name: '2embed',
  displayName: 'Dual',
  getEmbedUrl: ({ mediaType, tmdbId, season, episode }) => {
    if (mediaType === 'tv' && season && episode) {
      return `https://www.2embed.online/embed/tv/${tmdbId}/${season}/${episode}`;
    }
    return `https://www.2embed.online/embed/movie/${tmdbId}`;
  },
};

// ---------------------------------------------------------------------------
// MultiEmbed Adapter (https://multiembed.mov)
// ---------------------------------------------------------------------------
const multiEmbedAdapter: PlayerAdapter = {
  name: 'multiembed',
  displayName: 'Multi',
  getEmbedUrl: ({ mediaType, tmdbId, season, episode }) => {
    // Use VIP directstream on production, fallback to standard on localhost to bypass CORS blocks
    const isDev = process.env.NODE_ENV === 'development';
    const baseUrl = isDev ? 'https://multiembed.mov/' : 'https://multiembed.mov/directstream.php';

    if (mediaType === 'tv' && season && episode) {
      return `${baseUrl}?video_id=${tmdbId}&tmdb=1&s=${season}&e=${episode}`;
    }
    return `${baseUrl}?video_id=${tmdbId}&tmdb=1`;
  },
};

// ---------------------------------------------------------------------------
// Available adapters and default
// ---------------------------------------------------------------------------
export const availableAdapters: PlayerAdapter[] = [videasyAdapter, peachifyAdapter, vidlinkAdapter, vidsrcAdapter, twoEmbedAdapter, multiEmbedAdapter];
export const activeAdapter: PlayerAdapter = videasyAdapter;
