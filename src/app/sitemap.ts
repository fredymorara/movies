import { MetadataRoute } from 'next';
import { getTrending } from '@/lib/tmdb';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.flicmovies.me'; // Fallback to a production-like URL

  const routes: MetadataRoute.Sitemap = [
    { url: siteUrl, lastModified: new Date(), changeFrequency: 'daily', priority: 1 },
    { url: `${siteUrl}/genre/movie/all`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.8 },
    { url: `${siteUrl}/genre/tv/all`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.8 },
    { url: `${siteUrl}/genres`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.6 },
  ];

  try {
    // Fetch top trending movies and TV shows to inject into the sitemap
    const [trendingMovies, trendingTv] = await Promise.all([
      getTrending('movie', 'week'),
      getTrending('tv', 'week')
    ]);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const movieRoutes: MetadataRoute.Sitemap = trendingMovies.results.slice(0, 50).map((movie: any) => ({
      url: `${siteUrl}/movie/${movie.id}`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.9,
    }));

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const tvRoutes: MetadataRoute.Sitemap = trendingTv.results.slice(0, 50).map((tv: any) => ({
      url: `${siteUrl}/tv/${tv.id}`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.9,
    }));

    return [...routes, ...movieRoutes, ...tvRoutes];
  } catch (error) {
    console.error('Failed to generate dynamic sitemap routes', error);
    return routes;
  }
}
