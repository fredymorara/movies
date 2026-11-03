export interface PlayerAdapter {
  name: string;
  displayName?: string;
  getEmbedUrl(params: {
    mediaType: 'movie' | 'tv';
    tmdbId: number;
    season?: number;
    episode?: number;
    autoPlay?: boolean;
    autoSkip?: boolean;
  }): string;
}

// ---------------------------------------------------------------------------
// Videasy Adapter (https://videasy.ws)
// ---------------------------------------------------------------------------
const videasyAdapter: PlayerAdapter = {
  name: 'videasy',
  displayName: 'Easee',
  getEmbedUrl: ({ mediaType, tmdbId, season, episode, autoPlay, autoSkip }) => {
    const params = new URLSearchParams();

    if (autoPlay) {
      params.set('autoplay', '1');
    }

    if (mediaType === 'tv' && season && episode) {
      if (autoSkip) {
        params.set('autonext', '1');
      }

      const query = params.toString();
      return `https://player.videasy.ws/embed/tv/${tmdbId}/${season}/${episode}${query ? `?${query}` : ''}`;
    }
    const path = mediaType === 'tv'
      ? `/embed/tv/${tmdbId}`
      : `/embed/movie/${tmdbId}`;
    const query = params.toString();
    return `https://player.videasy.ws${path}${query ? `?${query}` : ''}`;
  },
};

// ---------------------------------------------------------------------------
// VidLink Adapter (https://vidlink.pro)
// ---------------------------------------------------------------------------
const vidlinkAdapter: PlayerAdapter = {
  name: 'vidlink',
  displayName: 'Link',
  getEmbedUrl: ({ mediaType, tmdbId, season, episode }) => {
    let url = '';
    const colors = 'primaryColor=ef4444&secondaryColor=a2a2a2&iconColor=eefdec&muted=false';
    
    if (mediaType === 'tv' && season && episode) {
      url = `https://vidlink.pro/tv/${tmdbId}/${season}/${episode}?${colors}&nextbutton=true`;
    } else {
      url = `https://vidlink.pro/movie/${tmdbId}?${colors}`;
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
  getEmbedUrl: ({ mediaType, tmdbId, season, episode, autoPlay }) => {
    let url = '';
    const params = [];
    
    if (autoPlay) params.push('autoplay=1');
    
    const baseUrl = process.env.NEXT_PUBLIC_VIDSRC_URL || 'https://vidsrc-embed.ru';
    
    if (mediaType === 'tv' && season && episode) {
      params.push('autonext=1');
      url = `${baseUrl}/embed/tv?tmdb=${tmdbId}&season=${season}&episode=${episode}`;
    } else {
      url = `${baseUrl}/embed/movie?tmdb=${tmdbId}`;
    }
    
    if (params.length > 0) {
      url += `&${params.join('&')}`;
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
    // Standard endpoint is used universally for maximum reliability
    const baseUrl = 'https://multiembed.mov/';

    if (mediaType === 'tv' && season && episode) {
      return `${baseUrl}?video_id=${tmdbId}&tmdb=1&s=${season}&e=${episode}`;
    }
    return `${baseUrl}?video_id=${tmdbId}&tmdb=1`;
  },
};

// ---------------------------------------------------------------------------
// Available adapters and default
// ---------------------------------------------------------------------------
export const availableAdapters: PlayerAdapter[] = [videasyAdapter, vidlinkAdapter, vidsrcAdapter, twoEmbedAdapter, multiEmbedAdapter];
export const activeAdapter: PlayerAdapter = videasyAdapter;
