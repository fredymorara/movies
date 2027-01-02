import { SITE_URL } from '@/lib/seo';

const AI_SCRAPERS = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'anthropic-ai',
  'Bytespider',
  'CCBot',
  'Amazonbot',
  'PetalBot',
  'PerplexityBot',
  'Meta-ExternalAgent',
];

export default function robots() {
  return {
    rules: [
      {
        userAgent: AI_SCRAPERS,
        allow: ['/franchises', '/franchise/'],
        disallow: '/',
      },
      {
        userAgent: ['Googlebot', 'Bingbot', 'DuckDuckBot'],
        allow: '/',
        disallow: ['/api/', '/profile', '/search', '/movie/*/watch', '/tv/*/watch'],
      },
      {
        userAgent: '*',
        allow: ['/', '/genres', '/calendar', '/franchises', '/franchise/'],
        disallow: ['/api/', '/profile', '/search', '/movie/', '/tv/', '/genre/'],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
