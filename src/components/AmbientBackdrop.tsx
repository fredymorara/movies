/* eslint-disable @next/next/no-img-element */
'use client';

import React, { useEffect, useState } from 'react';
import { getBackdropUrl } from '@/lib/tmdb';

interface AmbientBackdropProps {
  backdropPath: string | null;
  heightClassName?: string;
  intensity?: 'hero' | 'section' | 'page';
}

export const AmbientBackdrop: React.FC<AmbientBackdropProps> = ({
  backdropPath,
  heightClassName = 'h-[175svh]',
  intensity = 'hero',
}) => {
  const [previousPath, setPreviousPath] = useState<string | null>(null);
  const [activePath, setActivePath] = useState<string | null>(backdropPath);

  useEffect(() => {
    if (backdropPath === activePath) return;
    // Track previous backdrop briefly for a smooth crossfade (max 2 layers)
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPreviousPath(activePath);
    setActivePath(backdropPath);

    const timer = window.setTimeout(() => {
      setPreviousPath(null);
    }, 720);

    return () => window.clearTimeout(timer);
  }, [backdropPath, activePath]);

  const opacityClass =
    intensity === 'hero'
      ? 'opacity-45 md:opacity-50'
      : intensity === 'section'
        ? 'opacity-35 md:opacity-40'
        : 'opacity-30 md:opacity-35';

  if (!activePath && !previousPath) return null;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-x-0 top-0 ${heightClassName} overflow-hidden ambient-mask z-0 [contain:layout_style_paint]`}
    >
      {previousPath && (
        <img
          key={`prev-${previousPath}`}
          src={getBackdropUrl(previousPath, 'w300')}
          alt=""
          decoding="async"
          className={`absolute inset-0 w-full h-full object-cover object-top scale-125 blur-2xl md:blur-3xl saturate-150 ${opacityClass} transform-gpu transition-opacity duration-700 opacity-0`}
        />
      )}

      {activePath && (
        <img
          key={`curr-${activePath}`}
          src={getBackdropUrl(activePath, 'w300')}
          alt=""
          decoding="async"
          className={`absolute inset-0 w-full h-full object-cover object-top scale-125 blur-2xl md:blur-3xl saturate-150 ${opacityClass} transform-gpu transition-opacity duration-700`}
        />
      )}

      {/* Brand Crimson Tint + Smooth Page Merge */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(225,29,72,0.12),transparent_62%)]" />
      <div className="absolute inset-0 bg-linear-to-b from-bg-primary/10 via-bg-primary/45 to-bg-primary" />
    </div>
  );
};
