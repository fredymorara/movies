import { NextResponse } from 'next/server';

const AI_SCRAPER_REGEX =
  /gptbot|oai-searchbot|chatgpt-user|claudebot|anthropic-ai|bytespider|ccbot|amazonbot|petalbot|perplexitybot|meta-externalagent/i;

const BLOCKED_SCRAPER_AND_CLIENT_REGEX =
  /ahrefsbot|semrushbot|mj12bot|dotbot|blexbot|dataforseobot|yandexbot|baiduspider|python-requests|scrapy|curl|wget|go-http-client|axios|node-fetch/i;

const GENERIC_BOT_REGEX =
  /bot|crawler|spider|scraper|slurp|yandex|baiduspider|semrush|ahrefs|mj12bot|dotbot|blexbot|dataforseobot|sogou|exabot|facebot|ia_archiver|headlesschrome|python-requests|scrapy|curl|wget|go-http-client|axios|node-fetch/i;

const FORBIDDEN_HEADERS = {
  'Cache-Control': 'private, max-age=86400',
  Vary: 'User-Agent',
};

export const config = {
  matcher: ['/movie/:path*', '/tv/:path*', '/api/tmdb/:path*', '/genre/:path*'],
};

export function proxy(request) {
  const ua = request.headers.get('user-agent')?.trim() || '';
  const { pathname } = request.nextUrl;

  if (!ua || AI_SCRAPER_REGEX.test(ua) || BLOCKED_SCRAPER_AND_CLIENT_REGEX.test(ua)) {
    return new NextResponse('Forbidden', {
      status: 403,
      headers: FORBIDDEN_HEADERS,
    });
  }

  if (pathname.startsWith('/api/tmdb/')) {
    if (GENERIC_BOT_REGEX.test(ua)) {
      return new NextResponse('Forbidden', {
        status: 403,
        headers: FORBIDDEN_HEADERS,
      });
    }
  }

  if (pathname.endsWith('/watch')) {
    if (GENERIC_BOT_REGEX.test(ua)) {
      return new NextResponse('Forbidden', {
        status: 403,
        headers: FORBIDDEN_HEADERS,
      });
    }

    const response = NextResponse.next();
    response.headers.set('X-Robots-Tag', 'noindex, nofollow');
    return response;
  }

  return NextResponse.next();
}
