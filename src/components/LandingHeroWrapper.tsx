'use client';

import React, { useState } from 'react';
import { AmbientBackdrop } from '@/components/AmbientBackdrop';
import { HeroSection, type HeroMediaItem } from '@/components/HeroSection';

interface LandingHeroWrapperProps {
  heroItems: HeroMediaItem[];
  children: React.ReactNode;
}

export const LandingHeroWrapper: React.FC<LandingHeroWrapperProps> = ({
  heroItems,
  children,
}) => {
  const [activeBackdrop, setActiveBackdrop] = useState<string | null>(
    () => heroItems[0]?.backdrop_path ?? null
  );

  return (
    <div className="relative w-full overflow-x-clip">
      <AmbientBackdrop
        backdropPath={activeBackdrop}
        heightClassName="h-[185svh]"
        intensity="hero"
      />

      {heroItems.length > 0 && (
        <HeroSection items={heroItems} onActiveChange={setActiveBackdrop} />
      )}

      <div className="relative z-20 -mt-[9svh] md:-mt-[11svh] lg:-mt-[13svh]">
        {children}
      </div>
    </div>
  );
};
