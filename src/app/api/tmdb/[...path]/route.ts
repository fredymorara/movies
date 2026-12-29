import { NextRequest, NextResponse } from 'next/server';
import { filterDiscoverable, releasedDiscoverParams } from '@/lib/content-filter';

const TMDB_BASE_URL = 'https://api.themoviedb.org/3';

function getDiscoveryFallbackType(tmdbPath: string): 'movie' | 'tv' | undefined {
  if (
    tmdbPath.startsWith('/discover/movie') ||
    tmdbPath.startsWith('/trending/movie') ||
    tmdbPath.startsWith('/search/movie') ||
    tmdbPath.startsWith('/movie/')
  ) {
    return 'movie';
  }
  if (
    tmdbPath.startsWith('/discover/tv') ||
    tmdbPath.startsWith('/trending/tv') ||
    tmdbPath.startsWith('/search/tv') ||
    tmdbPath.startsWith('/tv/')
  ) {
    return 'tv';
  }
  return undefined;
}

function isDiscoveryListPath(tmdbPath: string): boolean {
  return (
    tmdbPath.startsWith('/search/') ||
    tmdbPath.startsWith('/discover/') ||
    tmdbPath.startsWith('/trending/') ||
    /^\/(movie|tv)\/\d+\/(recommendations|similar)$/.test(tmdbPath)
  );
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path } = await params;
  const tmdbPath = `/${path.join('/')}`;
  
  // Security: Only allow specific TMDB paths to be proxied
  const ALLOWED_PREFIXES = ['/trending', '/movie', '/tv', '/search', '/discover', '/genre'];
  if (!ALLOWED_PREFIXES.some(prefix => tmdbPath.startsWith(prefix))) {
    return NextResponse.json({ error: 'Forbidden API path' }, { status: 403 });
  }

  // Forward all query params from the incoming request
  const searchParams = request.nextUrl.searchParams;
  const url = new URL(`${TMDB_BASE_URL}${tmdbPath}`);
  searchParams.forEach((value, key) => {
    url.searchParams.append(key, value);
  });

  // Ensure language is always set
  if (!url.searchParams.has('language')) {
    url.searchParams.append('language', 'en-US');
  }

  // Enforce released-only constraints on /discover queries so pagination stays accurate
  if (tmdbPath === '/discover/movie' || tmdbPath === '/discover/tv') {
    const discoverType = tmdbPath === '/discover/movie' ? 'movie' : 'tv';
    const releaseDefaults = releasedDiscoverParams(discoverType);
    Object.entries(releaseDefaults).forEach(([key, value]) => {
      if (!url.searchParams.has(key)) {
        url.searchParams.set(key, value);
      }
    });
  }

  try {
    const isGenrePath = tmdbPath.startsWith('/genre/');
    let cacheControl = 'public, max-age=600, s-maxage=21600, stale-while-revalidate=86400';

    if (isGenrePath) {
      cacheControl = 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=2592000';
    } else if (tmdbPath.startsWith('/movie/')) {
      cacheControl = 'public, max-age=3600, s-maxage=604800, stale-while-revalidate=2592000';
    } else if (tmdbPath.startsWith('/tv/')) {
      cacheControl = 'public, max-age=1800, s-maxage=86400, stale-while-revalidate=604800';
    }

    const fetchOptions: RequestInit & { next?: { revalidate: number } } = {
      headers: {
        Authorization: `Bearer ${process.env.TMDB_API_KEY}`,
        'Content-Type': 'application/json',
      },
      ...(isGenrePath ? { next: { revalidate: 604800 } } : { cache: 'no-store' }),
    };

    const res = await fetch(url.toString(), fetchOptions);

    if (!res.ok) {
      return NextResponse.json(
        { error: `TMDB API error: ${res.status} ${res.statusText}` },
        { status: res.status }
      );
    }

    const data = await res.json();

    if (Array.isArray(data?.results) && isDiscoveryListPath(tmdbPath)) {
      const fallbackType = getDiscoveryFallbackType(tmdbPath);
      data.results = filterDiscoverable(data.results, fallbackType);
    }

    return NextResponse.json(data, {
      headers: {
        'Cache-Control': cacheControl,
      },
    });
  } catch (error) {
    console.error('TMDB proxy error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch from TMDB' },
      { status: 500 }
    );
  }
}
