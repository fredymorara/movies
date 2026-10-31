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
  <div className="min-h-screen bg-black">
    <div className="relative min-h-[70vh] overflow-hidden skeleton-shimmer">
      <div className="absolute inset-0 bg-linear-to-t from-black via-black/30 to-transparent" />
      <div className="absolute bottom-0 left-0 right-0 mx-auto w-full max-w-350 px-4 pb-12 md:px-8">
        <div className="max-w-2xl space-y-5">
          <div className="h-4 w-28 rounded skeleton-shimmer" />
          <div className="h-12 w-3/4 rounded skeleton-shimmer md:h-16" />
          <div className="h-4 w-full max-w-xl rounded skeleton-shimmer" />
          <div className="h-4 w-5/6 max-w-lg rounded skeleton-shimmer" />
          <div className="flex gap-3 pt-2">
            <div className="h-11 w-32 rounded-full skeleton-shimmer" />
            <div className="h-11 w-28 rounded-full skeleton-shimmer" />
          </div>
        </div>
      </div>
    </div>
    <div className="mx-auto flex max-w-350 gap-4 px-4 py-10 md:px-8">
      {[1, 2, 3, 4, 5].map((i) => (
        <div key={i} className="h-44 w-28 shrink-0 rounded-lg skeleton-shimmer md:h-56 md:w-36" />
      ))}
    </div>
  </div>
);

export const SkeletonEpisode = () => (
  <div className="aspect-video rounded-lg skeleton-shimmer" />
);

export const SkeletonWatchMovie = () => (
  <div className="min-h-screen bg-black pb-12">
    <div className="mx-auto max-w-7xl space-y-8 px-4 pt-24 md:px-8">
      <div className="h-8 w-36 rounded-full skeleton-shimmer" />
      <div className="aspect-video w-full rounded-2xl skeleton-shimmer" />
      <div className="space-y-4">
        <div className="h-10 w-2/3 max-w-xl rounded skeleton-shimmer" />
        <div className="h-4 w-full max-w-3xl rounded skeleton-shimmer" />
        <div className="h-4 w-5/6 max-w-2xl rounded skeleton-shimmer" />
      </div>
    </div>
  </div>
);

export const SkeletonWatchTV = () => (
  <div className="min-h-screen bg-black pb-12">
    <div className="mx-auto max-w-400 space-y-8 px-4 pt-24 md:px-8">
      <div className="h-8 w-36 rounded-full skeleton-shimmer" />
      <div className="grid grid-cols-1 items-start gap-8 xl:grid-cols-3">
        <div className="space-y-8 xl:col-span-2">
          <div className="aspect-video w-full rounded-2xl skeleton-shimmer" />
          <div className="space-y-4">
            <div className="h-10 w-2/3 max-w-xl rounded skeleton-shimmer" />
            <div className="h-4 w-full max-w-3xl rounded skeleton-shimmer" />
            <div className="h-4 w-5/6 max-w-2xl rounded skeleton-shimmer" />
          </div>
        </div>
        <div className="overflow-hidden rounded-2xl border border-white/5 bg-bg-secondary p-4">
          <div className="mb-5 flex gap-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-10 flex-1 rounded-full skeleton-shimmer" />
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {Array.from({ length: 10 }, (_, i) => <SkeletonEpisode key={i} />)}
          </div>
        </div>
      </div>
    </div>
  </div>
);
