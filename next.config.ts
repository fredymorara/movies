import path from "path";
import type { NextConfig } from "next";

function getDevConnectSources(): string {
  if (process.env.NODE_ENV !== "development") return "";

  const sources = new Set<string>([
    "http://localhost:3001",
    "http://127.0.0.1:3001",
    "ws:",
  ]);

  const rawApiUrl = process.env.NEXT_PUBLIC_API_URL;
  if (rawApiUrl) {
    try {
      const parsed = new URL(rawApiUrl);
      if (parsed.protocol === "http:" || parsed.protocol === "https:") {
        sources.add(parsed.origin);
      }
    } catch {
      // Ignore malformed NEXT_PUBLIC_API_URL
    }
  }

  return ` ${Array.from(sources).join(" ")}`;
}

const devConnectSources = getDevConnectSources();

const nextConfig: NextConfig = {
  turbopack: {
    root: path.resolve(__dirname),
  },
  outputFileTracingRoot: path.resolve(__dirname),
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 2678400,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "image.tmdb.org",
        pathname: "/t/p/**",
      },
    ],
  },
  async redirects() {
    return [
      {
        source: '/:path*',
        has: [
          {
            type: 'host',
            value: 'www.flicmovies.me',
          },
        ],
        destination: 'https://flicmovies.me/:path*',
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
          {
            key: 'Content-Security-Policy',
            value: `default-src 'self'; script-src 'self' 'unsafe-eval' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https:; font-src 'self' data:; frame-src 'self' https:; connect-src 'self' https: wss:${devConnectSources};`,
          },
        ],
      },
    ];
  },
};

export default nextConfig;
