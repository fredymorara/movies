import React from 'react';

export const SkeletonCard = ({ aspect = '2/3' }: { aspect?: string }) => (
  <div className="w-full rounded-lg skeleton-shimmer" style={{ aspectRatio: aspect }}></div>
);

export const SkeletonRow = ({ widthClass = "w-35 sm:w-40 md:w-45 lg:w-50", aspect = '2/3' }: { widthClass?: string; aspect?: string } = {}) => (
  <div className="flex gap-4 md:gap-6 overflow-hidden px-4 md:px-12">
    {[1, 2, 3, 4, 5, 6].map((i) => (
      <div key={i} className={`shrink-0 ${widthClass}`}>
        <SkeletonCard aspect={aspect} />
      </div>
    ))}
  </div>
);

export const SkeletonGrid = () => (
  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6">
    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => (
      <div key={i} className="relative group">
        <SkeletonCard />
      </div>
    ))}
  </div>
);

export const SkeletonDetail = () => (
  <div className="w-full">
    <div className="w-full min-h-[60vh] skeleton-shimmer"></div>
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      <div className="h-8 w-48 skeleton-shimmer rounded"></div>
      <SkeletonRow />
    </div>
  </div>
);

export const SkeletonEpisode = () => (
  <div className="flex gap-4 p-4 rounded-lg bg-bg-secondary animate-pulse">
    <div className="w-32 md:w-48 aspect-video skeleton-shimmer rounded"></div>
    <div className="flex-1 space-y-2">
      <div className="h-6 w-3/4 skeleton-shimmer rounded"></div>
      <div className="h-4 w-1/4 skeleton-shimmer rounded"></div>
      <div className="h-16 w-full skeleton-shimmer rounded mt-4"></div>
    </div>
  </div>
);
