import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const siteUrlRaw = process.env.NEXT_PUBLIC_SITE_URL || 'https://flicmovies.me';
  const siteUrl = siteUrlRaw.replace('https://www.', 'https://');

  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/api/'],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
