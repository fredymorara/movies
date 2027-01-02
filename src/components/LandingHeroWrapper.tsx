import React from 'react';
import { HeroSection, type HeroMediaItem } from '@/components/HeroSection';

interface LandingHeroWrapperProps {
  heroItems: HeroMediaItem[];
  children: React.ReactNode;
}

export const LandingHeroWrapper: React.FC<LandingHeroWrapperProps> = ({
  heroItems,
  children,
}) => {
  return (
    <div className="relative w-full overflow-x-clip">
      {heroItems.length > 0 && <HeroSection items={heroItems} />}

      <div className="relative z-20 -mt-4 sm:-mt-8 md:-mt-[11svh] lg:-mt-[13svh]">
        {children}
      </div>
    </div>
  );
};
