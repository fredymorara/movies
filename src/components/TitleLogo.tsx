/* eslint-disable @next/next/no-img-element */
'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { getImageUrl } from '@/lib/tmdb';

interface TitleLogoProps {
  logoPath?: string | null;
  title: string;
  as?: 'h1' | 'h2' | 'div';
  imgClassName?: string;
  textClassName?: string;
  wrapperClassName?: string;
  priority?: boolean;
  optimized?: boolean;
  suffix?: React.ReactNode;
}

export const TitleLogo: React.FC<TitleLogoProps> = ({
  logoPath,
  title,
  as = 'h1',
  imgClassName = 'max-h-24 md:max-h-32 w-auto max-w-[85%] object-contain object-left drop-shadow-[0_8px_28px_rgba(0,0,0,0.85)]',
  textClassName = 'font-outfit text-4xl md:text-6xl font-black text-white tracking-[-0.03em] leading-[1.02] drop-shadow-2xl',
  wrapperClassName = '',
  priority = false,
  optimized = false,
  suffix,
}) => {
  const [failedPath, setFailedPath] = useState<string | null>(null);
  const showLogo = Boolean(logoPath && failedPath !== logoPath);

  const Tag = as;

  if (showLogo && logoPath) {
    return (
      <Tag className={wrapperClassName}>
        {optimized ? (
          <Image
            src={getImageUrl(logoPath, 'w500')}
            alt={title}
            width={500}
            height={200}
            priority={priority}
            fetchPriority={priority ? 'high' : undefined}
            sizes="(max-width: 768px) 80vw, 500px"
            onError={() => setFailedPath(logoPath)}
            className={imgClassName}
            draggable={false}
          />
        ) : (
          <img
            src={getImageUrl(logoPath, 'w500')}
            alt={title}
            loading={priority ? 'eager' : 'lazy'}
            decoding="async"
            fetchPriority={priority ? 'high' : undefined}
            onError={() => setFailedPath(logoPath)}
            className={imgClassName}
            draggable={false}
          />
        )}
        <span className="sr-only">{title}</span>
      </Tag>
    );
  }

  return (
    <Tag className={`${textClassName} ${wrapperClassName}`.trim()}>
      {title}
      {suffix}
    </Tag>
  );
};
