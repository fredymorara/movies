type EmbedParams = {
  mediaType: 'movie' | 'tv';
  tmdbId: number;
  season?: number;
  episode?: number;
  autoPlay?: boolean;
  autoSkip?: boolean;
};

export interface PlayerAdapter {
  name: string;
  displayName: string;
  getEmbedUrl(params: EmbedParams): string;
}

const withQuery = (url: string, params: URLSearchParams) => {
  const query = params.toString();
  return query ? `${url}?${query}` : url;
};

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

      return withQuery(
        `https://player.videasy.ws/embed/tv/${tmdbId}/${season}/${episode}`,
        params,
      );
    }

    const path = mediaType === 'tv'
      ? `/embed/tv/${tmdbId}`
      : `/embed/movie/${tmdbId}`;
    return withQuery(`https://player.videasy.ws${path}`, params);
  },
};

const vidlinkAdapter: PlayerAdapter = {
  name: 'vidlink',
  displayName: 'Link',
  getEmbedUrl: ({ mediaType, tmdbId, season, episode }) => {
    const colors = 'primaryColor=ef4444&secondaryColor=a2a2a2&iconColor=eefdec&muted=false';

    if (mediaType === 'tv' && season && episode) {
      return `https://vidlink.pro/tv/${tmdbId}/${season}/${episode}?${colors}&nextbutton=true&autoplay=false`;
    }

    return `https://vidlink.pro/movie/${tmdbId}?${colors}&autoplay=false`;
  },
};

const multiEmbedAdapter: PlayerAdapter = {
  name: 'multiembed',
  displayName: 'Multi',
  getEmbedUrl: ({ mediaType, tmdbId, season, episode }) => {
    if (mediaType === 'tv' && season && episode) {
      return `https://multiembed.mov/?video_id=${tmdbId}&tmdb=1&s=${season}&e=${episode}`;
    }
    return `https://multiembed.mov/?video_id=${tmdbId}&tmdb=1`;
  },
};

export const availableAdapters: PlayerAdapter[] = [
  videasyAdapter,
  vidlinkAdapter,
  multiEmbedAdapter,
];
