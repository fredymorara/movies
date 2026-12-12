export const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME || 'Flic Movies';

const rawSiteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://flicmovies.me';
export const SITE_URL = rawSiteUrl
  .replace(/^https?:\/\/www\./, 'https://')
  .replace(/\/+$/, '');

export const DEFAULT_TITLE = `${APP_NAME} | Watch Movies & TV Shows Online`;
export const DEFAULT_DESCRIPTION =
  'Discover and stream movies and TV shows in HD on Flic Movies. Fast, lightweight, ad-free browsing across mobile, desktop, and TV.';

export const DEFAULT_OG_IMAGE = {
  url: '/opengraph-image',
  width: 1200,
  height: 630,
  alt: `${APP_NAME} — Stream Movies & TV Shows`,
};

/** Serialize structured data safely for inline <script type="application/ld+json">. */
export function serializeJsonLd(data: Record<string, unknown>): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
