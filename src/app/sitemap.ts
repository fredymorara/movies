import type { MetadataRoute } from 'next';
import { getGenres, getTrending } from '@/lib/tmdb';
import { SITE_URL } from '@/lib/seo';
import { FRANCHISES } from '@/lib/franchises';

export const revalidate = 86400;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: SITE_URL, lastModified: now, changeFrequency: 'daily', priority: 1.0 },
    { url: `${SITE_URL}/genres`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${SITE_URL}/franchises`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${SITE_URL}/calendar`, lastModified: now, changeFrequency: 'daily', priority: 0.8 },
    { url: `${SITE_URL}/genre/movie/all`, lastModified: now, changeFrequency: 'daily', priority: 0.7 },
    { url: `${SITE_URL}/genre/tv/all`, lastModified: now, changeFrequency: 'daily', priority: 0.7 },
  ];

  const franchiseRoutes: MetadataRoute.Sitemap = FRANCHISES.map((franchise) => ({
    url: `${SITE_URL}/franchise/${franchise.slug}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  const [movieGenres, tvGenres, trendingMovies, trendingTV] = await Promise.all([
    getGenres('movie').catch(() => ({ genres: [] })),
    getGenres('tv').catch(() => ({ genres: [] })),
    getTrending('movie', 'week').catch(() => ({ results: [] })),
    getTrending('tv', 'week').catch(() => ({ results: [] })),
  ]);

  const genreRoutes: MetadataRoute.Sitemap = [
    ...movieGenres.genres.map((genre) => ({
      url: `${SITE_URL}/genre/movie/${genre.id}`,
      lastModified: now,
      changeFrequency: 'weekly' as const,
      priority: 0.6,
    })),
    ...tvGenres.genres.map((genre) => ({
      url: `${SITE_URL}/genre/tv/${genre.id}`,
      lastModified: now,
      changeFrequency: 'weekly' as const,
      priority: 0.6,
    })),
  ];

  const mediaRoutes: MetadataRoute.Sitemap = [
    ...trendingMovies.results.map((movie) => ({
      url: `${SITE_URL}/movie/${movie.id}`,
      lastModified: now,
      changeFrequency: 'weekly' as const,
      priority: 0.7,
    })),
    ...trendingTV.results.map((show) => ({
      url: `${SITE_URL}/tv/${show.id}`,
      lastModified: now,
      changeFrequency: 'weekly' as const,
      priority: 0.7,
    })),
  ];

  return [...staticRoutes, ...franchiseRoutes, ...genreRoutes, ...mediaRoutes];
}
