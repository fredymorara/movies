import { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrlRaw = process.env.NEXT_PUBLIC_SITE_URL || 'https://flicmovies.me';
  const siteUrl = siteUrlRaw.replace('https://www.', 'https://');

  return [
    { url: siteUrl, lastModified: new Date(), changeFrequency: 'daily', priority: 1 },
  ];
}
