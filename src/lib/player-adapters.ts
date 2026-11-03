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

const getMediaPath = ({
  mediaType,
  tmdbId,
  season,
  episode,
}: EmbedParams) => {
  if (mediaType === 'tv' && season && episode) {
    return `/tv/${tmdbId}/${season}/${episode}`;
  }
  return `/movie/${tmdbId}`;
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

const vidnestAdapter: PlayerAdapter = {
  name: 'vidnest',
  displayName: 'Nest',
  getEmbedUrl: ({ mediaType, tmdbId, season, episode }) =>
    `https://vidnest.fun${getMediaPath({ mediaType, tmdbId, season, episode })}`,
};

// const vidfastAdapter: PlayerAdapter = {
//   name: 'vidfast',
//   displayName: 'Fast',
//   getEmbedUrl: ({ mediaType, tmdbId, season, episode, autoPlay, autoSkip }) => {
//     const params = new URLSearchParams();
//
//     if (autoPlay) {
//       params.set('autoPlay', 'true');
//     }
//     if (mediaType === 'tv' && season && episode && autoSkip) {
//       params.set('nextButton', 'true');
//       params.set('autoNext', 'true');
//     }
//
//     return withQuery(
//       `https://vidfast.vc${getMediaPath({ mediaType, tmdbId, season, episode })}`,
//       params,
//     );
//   },
// };

const vidzeeAdapter: PlayerAdapter = {
  name: 'vidzee',
  displayName: 'Zee',
  getEmbedUrl: ({ mediaType, tmdbId, season, episode }) =>
    `https://player.vidzee.wtf/embed${getMediaPath({ mediaType, tmdbId, season, episode })}`,
};

const vixsrcAdapter: PlayerAdapter = {
  name: 'vixsrc',
  displayName: 'Vix',
  getEmbedUrl: ({ mediaType, tmdbId, season, episode, autoPlay }) => {
    const params = new URLSearchParams({
      primaryColor: 'B20710',
      secondaryColor: '170000',
      autoplay: autoPlay ? 'true' : 'false',
    });

    return withQuery(
      `https://vixsrc.to${getMediaPath({ mediaType, tmdbId, season, episode })}`,
      params,
    );
  },
};

// const vidcoreAdapter: PlayerAdapter = {
//   name: 'vidcore',
//   displayName: 'Core',
//   getEmbedUrl: ({ mediaType, tmdbId, season, episode, autoPlay, autoSkip }) => {
//     const params = new URLSearchParams();
//
//     if (autoPlay) {
//       params.set('autoPlay', 'true');
//     }
//     if (mediaType === 'tv' && season && episode && autoSkip) {
//       params.set('nextButton', 'true');
//       params.set('autoNext', 'true');
//     }
//
//     return withQuery(
//       `https://vidcore.io${getMediaPath({ mediaType, tmdbId, season, episode })}`,
//       params,
//     );
//   },
// };

// const vidyAdapter: PlayerAdapter = {
//   name: 'vidy',
//   displayName: 'Vidy',
//   getEmbedUrl: ({ mediaType, tmdbId, season, episode, autoPlay, autoSkip }) => {
//     const params = new URLSearchParams({
//       color: 'DC2626',
//     });
//
//     if (autoPlay) {
//       params.set('autoplay', 'true');
//     }
//     if (mediaType === 'tv' && season && episode && autoSkip) {
//       params.set('nextEpisode', 'true');
//       params.set('episodeSelector', 'true');
//       params.set('autoplayNextEpisode', 'true');
//     }
//
//     return withQuery(
//       `https://www.vidy.st${getMediaPath({ mediaType, tmdbId, season, episode })}`,
//       params,
//     );
//   },
// };

const vidSparkAdapter: PlayerAdapter = {
  name: 'vidspark',
  displayName: 'Spark',
  getEmbedUrl: ({ mediaType, tmdbId, season, episode }) =>
    `https://vidspark.to${getMediaPath({ mediaType, tmdbId, season, episode })}`,
};

export const availableAdapters: PlayerAdapter[] = [
  videasyAdapter,
  vidlinkAdapter,
  multiEmbedAdapter,
  vidnestAdapter,
  vidzeeAdapter,
  vixsrcAdapter,
  vidSparkAdapter,
];
