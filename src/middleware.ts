import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Extensive list of known bots, crawlers, and scrapers
const BLOCKED_USER_AGENTS = [
  'bot', 'crawler', 'spider', 'scraper', 'crawling',
  'slurp', 'ia_archiver', 'wget', 'curl', 'python-requests',
  'httpclient', 'postman', 'postmanruntime', 'urllib', 'guzzle',
  'libwww', 'ahrefs', 'semrush', 'mj12bot', 'dotbot', 'rogerbot',
  'bingbot', 'googlebot', 'yandex', 'baidu', 'chatgpt-user',
  'gptbot', 'anthropic-ai', 'claude-bot', 'ccbot', 'omgili',
  'facebookexternalhit', 'twitterbot', 'slackbot', 'discordbot',
  'telegrambot', 'whatsapp', 'skypeuripreview', 'linkedinbot',
  'pinterest', 'applebot', 'duckduckbot', 'yandexbot', 'yahoo',
  'exabot', 'facebot', 'outbrain', 'pinterestbot', 'scrapy',
  'headlesschrome', 'puppeteer', 'selenium', 'phantomjs'
];

export function middleware(request: NextRequest) {
  const userAgent = request.headers.get('user-agent') || '';
  const lowerUserAgent = userAgent.toLowerCase();

  // If no User-Agent is provided, block it as it's highly likely to be an automated script
  if (!userAgent) {
     return new NextResponse('Access Denied', { status: 403 });
  }

  // Allow bots to access the root page
  if (request.nextUrl.pathname === '/') {
     return NextResponse.next();
  }

  // Check if the user agent contains any of the blocked keywords
  const isBot = BLOCKED_USER_AGENTS.some(botKeyword => lowerUserAgent.includes(botKeyword));

  if (isBot) {
    // Return a 403 Forbidden response to bots
    return new NextResponse('Access Denied', { status: 403 });
  }

  return NextResponse.next();
}

export const config = {
  // Apply this middleware to all paths except Next.js internals and static files
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
};
