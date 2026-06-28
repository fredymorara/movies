import { MetadataRoute } from 'next';
import { getTrending, getPopular, getTopRated } from '@/lib/tmdb';
import { getVidsrcRuLatestMovies, getVidsrcRuLatestTvShows, getVidsrcRuLatestEpisodes } from '@/lib/vidsrc-ru';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Ensure the fallback strictly uses the non-www domain
  const siteUrlRaw = process.env.NEXT_PUBLIC_SITE_URL || 'https://flicmovies.me';
  const siteUrl = siteUrlRaw.replace('https://www.', 'https://');

  const routes: MetadataRoute.Sitemap = [
    { url: siteUrl, lastModified: new Date(), changeFrequency: 'daily', priority: 1 },
    { url: `${siteUrl}/genre/movie/all`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.8 },
    { url: `${siteUrl}/genre/tv/all`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.8 },
    { url: `${siteUrl}/genres`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.6 },
  ];

  try {
    // Fetch top trending, popular, and top rated movies and TV shows
    // This perfectly mirrors the content shown on the main page for optimal auto-indexing
    const [
      trendingMovies,
      trendingTv,
      popularMovies,
      popularTv,
      topRatedMovies,
      topRatedTv,
      rawRuMovies,
      rawRuTvShows,
      rawRuEpisodes
    ] = await Promise.all([
      getTrending('movie', 'week'),
      getTrending('tv', 'week'),
      getPopular('movie'),
      getPopular('tv'),
      getTopRated('movie'),
      getTopRated('tv'),
      getVidsrcRuLatestMovies().catch(() => []),
      getVidsrcRuLatestTvShows().catch(() => []),
      getVidsrcRuLatestEpisodes().catch(() => [])
    ]);

    // Use a Map to deduplicate items (e.g., a movie might be both trending and top rated)
    const uniqueRoutes = new Map<string, MetadataRoute.Sitemap[0]>();

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const addItemsToSitemap = (items: any[], type: 'movie' | 'tv') => {
      if (!items) return;
      items.forEach((item: any) => {
        if (!item.id) return;
        const url = `${siteUrl}/${type}/${item.id}`;
        if (!uniqueRoutes.has(url)) {
          uniqueRoutes.set(url, {
            url,
            lastModified: new Date(),
            changeFrequency: 'weekly',
            priority: 0.9,
          });
        }
      });
    };

    addItemsToSitemap(trendingMovies?.results || [], 'movie');
    addItemsToSitemap(popularMovies?.results || [], 'movie');
    addItemsToSitemap(topRatedMovies?.results || [], 'movie');

    addItemsToSitemap(trendingTv?.results || [], 'tv');
    addItemsToSitemap(popularTv?.results || [], 'tv');
    addItemsToSitemap(topRatedTv?.results || [], 'tv');

    // Add Vidsrc Items
    const addVidsrcItems = (items: any[], type: 'movie' | 'tv') => {
      if (!items) return;
      items.forEach((item: any) => {
        const tmdbId = item.tmdb_id;
        if (!tmdbId || isNaN(Number(tmdbId))) return;
        const url = `${siteUrl}/${type}/${tmdbId}`;
        if (!uniqueRoutes.has(url)) {
          uniqueRoutes.set(url, {
            url,
            lastModified: new Date(),
            changeFrequency: 'weekly',
            priority: 0.9,
          });
        }
      });
    };

    addVidsrcItems(rawRuMovies || [], 'movie');
    addVidsrcItems(rawRuTvShows || [], 'tv');
    addVidsrcItems(rawRuEpisodes || [], 'tv');

    return [...routes, ...Array.from(uniqueRoutes.values())];
  } catch (error) {
    console.error('Failed to generate dynamic sitemap routes', error);
    return routes;
  }
}
