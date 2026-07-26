'use client';
/* eslint-disable @next/next/no-img-element */

import React, { useState } from 'react';

interface CinematicImageProps {
  src: string;
  lowResSrc?: string;
  alt: string;
  className?: string;
  loading?: 'lazy' | 'eager';
}

export const CinematicImage: React.FC<CinematicImageProps> = ({ 
  src, 
  lowResSrc,
  alt, 
  className = '',
  loading = 'lazy'
}) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const imgRef = React.useRef<HTMLImageElement>(null);

  React.useEffect(() => {
    if (imgRef.current?.complete) {
      setIsLoaded(true);
    }
  }, [src]);

  // If TMDB URL, we can auto-generate a w92 low-res placeholder for the color bloom
  const effectiveLowResSrc = lowResSrc || (src.includes('image.tmdb.org') ? src.replace(/\/w\d+/, '/w92') : undefined);

  return (
    <div className={`relative overflow-hidden bg-bg-secondary ${className}`}>
      {/* Blurred Low-Res Placeholder (Acts as Dominant Color Bloom) */}
      {effectiveLowResSrc && (
        <img
          src={effectiveLowResSrc}
          alt=""
          aria-hidden="true"
          loading={loading}
          className="absolute inset-0 w-full h-full object-cover scale-110 blur-xl saturate-150 opacity-60"
        />
      )}

      {/* Actual High-Res Image */}
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        loading={loading}
        onLoad={() => setIsLoaded(true)}
        className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ease-spring ${
          isLoaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
};
