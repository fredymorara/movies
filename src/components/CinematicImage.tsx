'use client';
/* eslint-disable @next/next/no-img-element */

import React from 'react';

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
  return (
    <div className={`relative overflow-hidden bg-bg-secondary ${className}`}>
      {lowResSrc && (
        <img
          src={lowResSrc}
          alt=""
          aria-hidden="true"
          loading={loading}
          className="absolute inset-0 w-full h-full object-cover"
        />
      )}

      <img
        src={src}
        alt={alt}
        loading={loading}
        className="absolute inset-0 w-full h-full object-cover"
      />
    </div>
  );
};
