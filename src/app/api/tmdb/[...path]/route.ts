import { NextRequest, NextResponse } from 'next/server';

const TMDB_BASE_URL = 'https://api.themoviedb.org/3';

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

  try {
    const res = await fetch(url.toString(), {
      headers: {
        Authorization: `Bearer ${process.env.TMDB_API_KEY}`,
        'Content-Type': 'application/json',
      },
      next: { revalidate: 3600 },
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: `TMDB API error: ${res.status} ${res.statusText}` },
        { status: res.status }
      );
    }

    const data = await res.json();

    return NextResponse.json(data, {
      headers: {
        'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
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
