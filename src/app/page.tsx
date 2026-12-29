import type { Metadata } from 'next';
import {
  discoverMedia,
  getCollection,
  getGenres,
  getNowPlayingMovies,
  getTitleLogo,
  getTrendingFiltered,
} from '@/lib/tmdb';
import { isEnglish } from '@/lib/content-filter';
import { LandingHeroWrapper } from '@/components/LandingHeroWrapper';
import type { HeroMediaItem } from '@/components/HeroSection';
import { ContentRow } from '@/components/ContentRow';
import { MediaCard } from '@/components/MediaCard';
import { LandscapeCard } from '@/components/LandscapeCard';
import { CategoryTile } from '@/components/CategoryTile';
import { ExpandableCollections } from '@/components/ExpandableCollections';
import { SpotlightBanner } from '@/components/SpotlightBanner';
import type { MediaItem } from '@/lib/tmdb-types';

export const metadata: Metadata = {
  alternates: {
    canonical: '/',
  },
};

export const dynamic = 'force-static';
export const revalidate = 21600;

const BROWSE_GENRES = [
  { id: 28, name: 'Action' },
  { id: 12, name: 'Adventure' },
  { id: 16, name: 'Animation' },
  { id: 35, name: 'Comedy' },
  { id: 80, name: 'Crime' },
  { id: 27, name: 'Horror' },
  { id: 878, name: 'Sci-Fi' },
  { id: 53, name: 'Thriller' },
];

const FRANCHISE_COLLECTIONS = [
  { id: 10, name: 'Star Wars' },
  { id: 1241, name: 'Harry Potter' },
  { id: 119, name: 'The Lord of the Rings' },
  { id: 263, name: 'The Dark Knight' },
  { id: 86311, name: 'The Avengers' },
];

function fulfilled<T>(result: PromiseSettledResult<T>, fallback: T): T {
  return result.status === 'fulfilled' ? result.value : fallback;
}

function threeYearsAgoISO(): string {
  const date = new Date();
  date.setUTCFullYear(date.getUTCFullYear() - 3);
  return date.toISOString().slice(0, 10);
}

export default async function Home() {
  const recentFloor = threeYearsAgoISO();

  const [
    trendingAllRes,
    trendingMoviesRes,
    trendingTvRes,
    fanFavoritesRes,
    nowPlayingRes,
    popularShowsRes,
    sciFiFantasyRes,
    criticallyAcclaimedRes,
    comedySeriesRes,
    crimeSeriesRes,
    animationRes,
    documentariesRes,
    boxOfficeHitsRes,
    timelessClassicsRes,
    movieGenresRes,
    tvGenresRes,
    ...collectionResults
  ] = await Promise.allSettled([
    getTrendingFiltered('all', 'day'),
    getTrendingFiltered('movie', 'day'),
    getTrendingFiltered('tv', 'day'),
    discoverMedia('movie', {
      with_original_language: 'en',
      'vote_average.gte': '7.5',
      'vote_count.gte': '1500',
      sort_by: 'popularity.desc',
    }),
    getNowPlayingMovies(),
    discoverMedia('tv', {
      with_original_language: 'en',
      sort_by: 'popularity.desc',
    }),
    discoverMedia('movie', {
      with_original_language: 'en',
      with_genres: '878|14',
      sort_by: 'popularity.desc',
    }),
    discoverMedia('movie', {
      with_original_language: 'en',
      'vote_count.gte': '4000',
      sort_by: 'vote_average.desc',
    }),
    discoverMedia('tv', {
      with_original_language: 'en',
      with_genres: '35',
      sort_by: 'popularity.desc',
    }),
    discoverMedia('tv', {
      with_original_language: 'en',
      with_genres: '80',
      sort_by: 'popularity.desc',
    }),
    discoverMedia('movie', {
      with_original_language: 'en',
      with_genres: '16',
      sort_by: 'popularity.desc',
    }),
    discoverMedia('movie', {
      with_original_language: 'en',
      with_genres: '99',
      sort_by: 'popularity.desc',
    }),
    discoverMedia('movie', {
      with_original_language: 'en',
      sort_by: 'revenue.desc',
      'primary_release_date.gte': recentFloor,
    }),
    discoverMedia('movie', {
      with_original_language: 'en',
      'primary_release_date.lte': '1999-12-31',
      'vote_count.gte': '3000',
      sort_by: 'vote_average.desc',
    }),
    getGenres('movie'),
    getGenres('tv'),
    ...FRANCHISE_COLLECTIONS.map((franchise) => getCollection(franchise.id)),
  ]);

  const trendingAllRaw = fulfilled(trendingAllRes, []);
  const trendingMoviesRaw = fulfilled(trendingMoviesRes, []);
  const trendingTvRaw = fulfilled(trendingTvRes, []);

  const top10Movies = trendingMoviesRaw.filter(isEnglish).slice(0, 10);
  const top10Shows = trendingTvRaw.filter(isEnglish).slice(0, 10);
  const fanFavorites = fulfilled(fanFavoritesRes, []).filter(isEnglish);
  const nowPlaying = fulfilled(nowPlayingRes, []).filter(isEnglish);
  const popularShows = fulfilled(popularShowsRes, []).filter(isEnglish);
  const sciFiFantasy = fulfilled(sciFiFantasyRes, []).filter(isEnglish);
  const criticallyAcclaimed = fulfilled(criticallyAcclaimedRes, []).filter(isEnglish);
  const comedySeries = fulfilled(comedySeriesRes, []).filter(isEnglish);
  const crimeSeries = fulfilled(crimeSeriesRes, []).filter(isEnglish);
  const animation = fulfilled(animationRes, []).filter(isEnglish);
  const documentaries = fulfilled(documentariesRes, []).filter(isEnglish);
  const boxOfficeHits = fulfilled(boxOfficeHitsRes, []).filter(isEnglish);
  const timelessClassics = fulfilled(timelessClassicsRes, []).filter(isEnglish);

  const genreMap = new Map<number, string>();
  fulfilled(movieGenresRes, { genres: [] }).genres.forEach((g) => genreMap.set(g.id, g.name));
  fulfilled(tvGenresRes, { genres: [] }).genres.forEach((g) => genreMap.set(g.id, g.name));

  const getGenreNames = (genreIds?: number[]) =>
    (genreIds || [])
      .map((id) => genreMap.get(id))
      .filter((name): name is string => Boolean(name));

  // Hero candidates: mixed trending Movies, TV Shows, and Anime (up to 10 slides)
  const withBackdrop = (item: MediaItem) => Boolean(item.backdrop_path);
  const isAnimeCandidate = (item: MediaItem) =>
    Boolean(item.genre_ids?.includes(16)) &&
    (item.original_language === 'ja' || item.original_language === 'en');

  const movieHeroPool = (trendingMoviesRaw.filter(isEnglish).length > 0
    ? trendingMoviesRaw.filter(isEnglish)
    : trendingMoviesRaw
  )
    .filter(withBackdrop)
    .map((item) => ({ ...item, media_type: 'movie' as const }));

  const tvHeroPool = (trendingTvRaw.filter((item) => isEnglish(item) || isAnimeCandidate(item)).length > 0
    ? trendingTvRaw.filter((item) => isEnglish(item) || isAnimeCandidate(item))
    : trendingTvRaw
  )
    .filter(withBackdrop)
    .map((item) => ({ ...item, media_type: 'tv' as const }));

  const animeHeroPool = [
    ...trendingAllRaw.filter(isAnimeCandidate),
    ...trendingTvRaw.filter(isAnimeCandidate).map((item) => ({ ...item, media_type: 'tv' as const })),
    ...trendingMoviesRaw.filter(isAnimeCandidate).map((item) => ({ ...item, media_type: 'movie' as const })),
    ...animation.map((item) => ({ ...item, media_type: 'movie' as const })),
  ].filter(withBackdrop);

  const HERO_LIMIT = 10;
  const heroBase: MediaItem[] = [];
  const heroSeen = new Set<string>();
  const tryPushHero = (item: MediaItem | undefined) => {
    if (!item || heroBase.length >= HERO_LIMIT) return false;
    const type = item.media_type === 'tv' ? 'tv' : 'movie';
    const key = `${type}-${item.id}`;
    if (heroSeen.has(key)) return false;
    heroSeen.add(key);
    heroBase.push({ ...item, media_type: type });
    return true;
  };

  const pickNextFrom = (pool: MediaItem[]) => {
    const candidate = pool.find((item) => {
      const type = item.media_type === 'tv' ? 'tv' : 'movie';
      return !heroSeen.has(`${type}-${item.id}`);
    });
    return tryPushHero(candidate);
  };

  // Interleave: Movie -> TV -> Anime -> Movie -> TV ...
  while (heroBase.length < HERO_LIMIT) {
    const addedMovie = pickNextFrom(movieHeroPool);
    const addedTv = pickNextFrom(tvHeroPool);
    const addedAnime = pickNextFrom(animeHeroPool);
    if (!addedMovie && !addedTv && !addedAnime) break;
  }

  for (const item of trendingAllRaw.filter(withBackdrop)) {
    if (heroBase.length >= HERO_LIMIT) break;
    tryPushHero(item);
  }

  const heroIds = new Set(heroBase.map((item) => item.id));

  // Mid-page spotlights (distinct from hero lead where possible)
  const spotlightShow =
    popularShows.find((item) => item.backdrop_path && !heroIds.has(item.id)) ||
    top10Shows.find((item) => Boolean(item.backdrop_path)) ||
    null;

  const spotlightMovie =
    top10Movies.find((item) => item.backdrop_path && !heroIds.has(item.id)) ||
    fanFavorites.find((item) => item.backdrop_path && !heroIds.has(item.id)) ||
    null;

  // Fetch English title logos in parallel for Hero + Spotlights
  const logoTasks = [
    ...heroBase.map((item) =>
      getTitleLogo(item.media_type === 'tv' ? 'tv' : 'movie', item.id, 21600)
    ),
    spotlightShow ? getTitleLogo('tv', spotlightShow.id, 21600) : Promise.resolve(null),
    spotlightMovie ? getTitleLogo('movie', spotlightMovie.id, 21600) : Promise.resolve(null),
  ];
  const logoResults = await Promise.all(logoTasks);

  const heroItems: HeroMediaItem[] = heroBase.map((item, idx) => ({
    ...item,
    logoPath: logoResults[idx] ?? null,
    genreNames: getGenreNames(item.genre_ids),
  }));
  const spotlightShowLogo = logoResults[heroBase.length] ?? null;
  const spotlightMovieLogo = logoResults[heroBase.length + 1] ?? null;

  // Build Browse by Genre tiles using backdrops from already-fetched movie pools
  const moviePool: MediaItem[] = [
    ...top10Movies,
    ...nowPlaying,
    ...fanFavorites,
    ...sciFiFantasy,
    ...animation,
    ...boxOfficeHits,
    ...criticallyAcclaimed,
  ];
  const usedGenreBackdrops = new Set<string>();
  const genreTiles = BROWSE_GENRES.map((genre) => {
    const match = moviePool.find(
      (m) =>
        m.backdrop_path &&
        m.genre_ids?.includes(genre.id) &&
        !usedGenreBackdrops.has(m.backdrop_path)
    );
    if (match?.backdrop_path) {
      usedGenreBackdrops.add(match.backdrop_path);
    }
    return {
      ...genre,
      backdropPath: match?.backdrop_path ?? null,
    };
  });

  // Franchise tiles from TMDB collections
  const franchiseTiles = FRANCHISE_COLLECTIONS.map((franchise, idx) => {
    const colResult = collectionResults[idx];
    const collection =
      colResult && colResult.status === 'fulfilled' ? colResult.value : null;
    return {
      id: franchise.id,
      name: franchise.name,
      backdropPath: collection?.backdrop_path ?? collection?.poster_path ?? null,
      href: `/search?q=${encodeURIComponent(franchise.name)}`,
    };
  });

  const renderPosters = (items: MediaItem[], defaultType: 'movie' | 'tv') =>
    items.map((item) => {
      const type = item.media_type === 'movie' || item.media_type === 'tv'
        ? item.media_type
        : defaultType;
      return (
        <MediaCard
          key={`${type}-${item.id}`}
          id={item.id}
          title={type === 'movie' ? item.title || '' : item.name || ''}
          posterPath={item.poster_path}
          voteAverage={item.vote_average}
          releaseDate={type === 'movie' ? item.release_date : item.first_air_date}
          mediaType={type}
        />
      );
    });

  const renderLandscapes = (
    items: MediaItem[],
    defaultType: 'movie' | 'tv',
    ranked: boolean = false
  ) =>
    items.map((item, index) => {
      const type = item.media_type === 'movie' || item.media_type === 'tv'
        ? item.media_type
        : defaultType;
      return (
        <LandscapeCard
          key={`${type}-${item.id}`}
          id={item.id}
          title={type === 'movie' ? item.title || '' : item.name || ''}
          backdropPath={item.backdrop_path}
          posterPath={item.poster_path}
          voteAverage={item.vote_average}
          releaseDate={type === 'movie' ? item.release_date : item.first_air_date}
          mediaType={type}
          rank={ranked ? index + 1 : undefined}
        />
      );
    });

  const moreCollectionLabels = [
    comedySeries.length >= 4 ? 'Comedy Series' : null,
    crimeSeries.length >= 4 ? 'Crime Series' : null,
    animation.length >= 4 ? 'Animation' : null,
    documentaries.length >= 4 ? 'Documentaries' : null,
    boxOfficeHits.length >= 4 ? 'Box Office Hits' : null,
    timelessClassics.length >= 4 ? 'Timeless Classics' : null,
  ].filter((label): label is string => label !== null);

  const hasMoreCollections = moreCollectionLabels.length > 0;

  return (
    <div className="w-full bg-bg-primary">
      {/* Hero + Acrylic Bleed + Top 4 Overlapping Lanes */}
      <LandingHeroWrapper heroItems={heroItems}>
        <div className="space-y-6 md:space-y-8">
          {top10Movies.length >= 4 && (
            <ContentRow title="Top 10 Movies Today" variant="ranked" href="/genre/movie/all">
              {renderLandscapes(top10Movies, 'movie', true)}
            </ContentRow>
          )}

          {top10Shows.length >= 4 && (
            <ContentRow title="Top 10 Shows Today" variant="ranked" href="/genre/tv/all">
              {renderLandscapes(top10Shows, 'tv', true)}
            </ContentRow>
          )}

          {fanFavorites.length >= 4 && (
            <ContentRow title="Fan Favorites" variant="poster" href="/genre/movie/all">
              {renderPosters(fanFavorites, 'movie')}
            </ContentRow>
          )}

          {nowPlaying.length >= 4 && (
            <ContentRow title="New in Theaters" variant="landscape" href="/genre/movie/all">
              {renderLandscapes(nowPlaying, 'movie')}
            </ContentRow>
          )}
        </div>
      </LandingHeroWrapper>

      {/* Mid-Page Spotlight 1: Featured Series */}
      {spotlightShow && (
        <SpotlightBanner
          item={spotlightShow}
          mediaType="tv"
          logoPath={spotlightShowLogo}
          genreNames={getGenreNames(spotlightShow.genre_ids)}
        />
      )}

      {/* Middle Swimlanes */}
      <div className="relative z-10 space-y-6 md:space-y-8">
        {popularShows.length >= 4 && (
          <ContentRow title="Popular Shows" variant="poster" href="/genre/tv/all">
            {renderPosters(popularShows, 'tv')}
          </ContentRow>
        )}

        <ContentRow title="Browse by Genre" variant="tile" href="/genres">
          {genreTiles.map((genre) => (
            <CategoryTile
              key={genre.id}
              title={genre.name}
              href={`/genre/movie/${genre.id}`}
              backdropPath={genre.backdropPath}
              accent="red"
            />
          ))}
        </ContentRow>

        {sciFiFantasy.length >= 4 && (
          <ContentRow title="Sci-Fi & Fantasy" variant="landscape" href="/genre/movie/878">
            {renderLandscapes(sciFiFantasy, 'movie')}
          </ContentRow>
        )}

        {criticallyAcclaimed.length >= 4 && (
          <ContentRow title="Critically Acclaimed" variant="poster" href="/genre/movie/all">
            {renderPosters(criticallyAcclaimed, 'movie')}
          </ContentRow>
        )}

        <ContentRow title="Franchises" variant="tile">
          {franchiseTiles.map((franchise) => (
            <CategoryTile
              key={franchise.id}
              title={franchise.name}
              href={franchise.href}
              backdropPath={franchise.backdropPath}
            />
          ))}
        </ContentRow>
      </div>

      {/* Mid-Page Spotlight 2: Featured Film */}
      {spotlightMovie && (
        <SpotlightBanner
          item={spotlightMovie}
          mediaType="movie"
          logoPath={spotlightMovieLogo}
          genreNames={getGenreNames(spotlightMovie.genre_ids)}
        />
      )}

      {hasMoreCollections && (
        <ExpandableCollections collectionLabels={moreCollectionLabels}>
          <div className="relative z-10 space-y-6 md:space-y-8">
            {comedySeries.length >= 4 && (
              <ContentRow title="Comedy Series" variant="poster" href="/genre/tv/35">
                {renderPosters(comedySeries, 'tv')}
              </ContentRow>
            )}

            {crimeSeries.length >= 4 && (
              <ContentRow title="Crime Series" variant="landscape" href="/genre/tv/80">
                {renderLandscapes(crimeSeries, 'tv')}
              </ContentRow>
            )}

            {animation.length >= 4 && (
              <ContentRow title="Animation" variant="poster" href="/genre/movie/16">
                {renderPosters(animation, 'movie')}
              </ContentRow>
            )}

            {documentaries.length >= 4 && (
              <ContentRow title="Documentaries" variant="landscape" href="/genre/movie/99">
                {renderLandscapes(documentaries, 'movie')}
              </ContentRow>
            )}

            {boxOfficeHits.length >= 4 && (
              <ContentRow title="Box Office Hits" variant="landscape" href="/genre/movie/all">
                {renderLandscapes(boxOfficeHits, 'movie')}
              </ContentRow>
            )}

            {timelessClassics.length >= 4 && (
              <ContentRow title="Timeless Classics" variant="poster" href="/genre/movie/all">
                {renderPosters(timelessClassics, 'movie')}
              </ContentRow>
            )}
          </div>
        </ExpandableCollections>
      )}
    </div>
  );
}
