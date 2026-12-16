export const SkeletonCard = ({ aspect = '2/3' }: { aspect?: string }) => (
  <div className="w-full rounded-xl skeleton-shimmer" style={{ aspectRatio: aspect }}></div>
);

export const SkeletonLandscape = () => (
  <div className="w-full aspect-video rounded-xl skeleton-shimmer"></div>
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
  <div className="min-h-screen bg-bg-primary" aria-hidden="true">
    <div className="relative w-full min-h-svh flex items-center pt-32 pb-16 overflow-hidden bg-bg-primary">
      <div className="relative z-10 w-full max-w-7xl mx-auto px-6 md:px-12">
        <div className="flex flex-col md:flex-row gap-10 lg:gap-16 items-center md:items-start">
          {/* Poster Skeleton */}
          <div className="shrink-0 w-50 md:w-70 hidden md:block">
            <div className="w-full rounded-lg skeleton-shimmer" style={{ aspectRatio: '2/3' }} />
          </div>

          {/* Details Skeleton */}
          <div className="flex flex-col flex-1 w-full max-w-3xl items-center md:items-start pt-6">
            <div className="h-10 md:h-16 w-3/4 rounded-xl skeleton-shimmer mb-4" />
            <div className="h-6 w-1/2 rounded skeleton-shimmer mb-8" />

            {/* Meta Row */}
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 mb-10 w-full">
              <div className="w-11 h-11 rounded-full skeleton-shimmer" />
              <div className="h-6 w-20 rounded-full skeleton-shimmer" />
              <div className="h-4 w-44 rounded skeleton-shimmer" />
            </div>

            {/* Overview */}
            <div className="w-full space-y-2.5 mb-4">
              <div className="h-5 w-24 rounded skeleton-shimmer mb-3" />
              <div className="h-4 w-full max-w-3xl rounded skeleton-shimmer" />
              <div className="h-4 w-5/6 max-w-2xl rounded skeleton-shimmer" />
              <div className="h-4 w-2/3 max-w-xl rounded skeleton-shimmer" />
            </div>

            {/* Island Actions */}
            <div className="mt-8 mb-12 flex flex-wrap items-center justify-center md:justify-start gap-4">
              <div className="h-14 w-40 rounded-full skeleton-shimmer" />
              <div className="h-14 w-36 rounded-full skeleton-shimmer" />
              <div className="h-14 w-36 rounded-full skeleton-shimmer" />
            </div>
          </div>
        </div>
      </div>
    </div>

    {/* Cast Row Skeleton */}
    <div className="mx-auto flex max-w-7xl gap-4 overflow-hidden px-6 py-10 md:px-12">
      {[1, 2, 3, 4, 5, 6].map((i) => (
        <div key={i} className="h-44 w-28 shrink-0 rounded-lg skeleton-shimmer md:h-56 md:w-36" />
      ))}
    </div>
  </div>
);

export const SkeletonEpisode = () => (
  <div className="flex w-full items-center gap-3 rounded-xl border border-white/5 bg-white/[0.02] p-2">
    <div className="w-28 sm:w-32 shrink-0 aspect-video rounded-lg skeleton-shimmer" />
    <div className="min-w-0 flex-1 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <div className="h-4 w-3/4 rounded skeleton-shimmer" />
        <div className="h-3 w-8 shrink-0 rounded skeleton-shimmer" />
      </div>
      <div className="h-3 w-full rounded skeleton-shimmer" />
    </div>
  </div>
);

export const SkeletonWatchMovie = () => (
  <div className="min-h-screen bg-bg-primary pb-12" aria-hidden="true">
    <div className="pt-20 sm:pt-24 pb-4 px-3 sm:px-6 lg:px-10 xl:px-12 max-w-[1680px] mx-auto w-full flex items-center">
      <div className="h-8 w-36 rounded-full skeleton-shimmer" />
    </div>

    <div className="max-w-[1680px] mx-auto px-3 sm:px-6 lg:px-10 xl:px-12 space-y-8">
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 lg:gap-6 xl:gap-8 items-start">
        <div className="xl:col-span-8">
          <div className="aspect-video w-full rounded-2xl skeleton-shimmer" />
        </div>

        <div className="xl:col-span-4 grid grid-cols-1 md:grid-cols-12 xl:grid-cols-1 gap-5 items-start">
          <div className="md:col-span-5 xl:col-span-1 rounded-2xl glass-acrylic p-4 sm:p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <div className="h-3.5 w-20 rounded skeleton-shimmer" />
              <div className="h-5 w-16 rounded-full skeleton-shimmer" />
            </div>
            <div className="grid grid-cols-3 gap-2">
              {Array.from({ length: 6 }, (_, i) => (
                <div key={i} className="h-10 rounded-xl skeleton-shimmer" />
              ))}
            </div>
          </div>

          <div className="md:col-span-7 xl:col-span-1 rounded-2xl glass-acrylic p-5 sm:p-6 space-y-4">
            <div className="flex items-start gap-4">
              <div className="w-16 sm:w-20 shrink-0 rounded-lg aspect-2/3 skeleton-shimmer" />
              <div className="flex-1 space-y-2.5 pt-1">
                <div className="h-8 w-44 rounded-lg skeleton-shimmer" />
                <div className="h-3.5 w-3/4 rounded skeleton-shimmer" />
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <div className="h-6 w-14 rounded-full skeleton-shimmer" />
              <div className="h-6 w-14 rounded-full skeleton-shimmer" />
              <div className="h-6 w-20 rounded-full skeleton-shimmer" />
            </div>
            <div className="border-t border-white/10 pt-3.5 space-y-2">
              <div className="h-3 w-20 rounded skeleton-shimmer" />
              <div className="h-3.5 w-full rounded skeleton-shimmer" />
              <div className="h-3.5 w-5/6 rounded skeleton-shimmer" />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
);

export const SkeletonWatchTV = () => (
  <div className="min-h-screen bg-bg-primary pb-12" aria-hidden="true">
    <div className="pt-20 sm:pt-24 pb-4 px-3 sm:px-6 lg:px-10 xl:px-12 max-w-[1680px] mx-auto w-full flex items-center">
      <div className="h-8 w-36 rounded-full skeleton-shimmer" />
    </div>

    <div className="max-w-[1680px] mx-auto px-3 sm:px-6 lg:px-10 xl:px-12 space-y-6 lg:space-y-8">
      {/* Band 1: Player + Height-Locked Season & Episode Rail */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 lg:gap-6 xl:gap-8 items-stretch">
        <div className="xl:col-span-8">
          <div className="aspect-video w-full rounded-2xl skeleton-shimmer" />
        </div>

        <div className="xl:col-span-4 xl:relative">
          <div className="glass-acrylic rounded-2xl flex flex-col overflow-hidden max-h-[420px] md:max-h-[460px] xl:max-h-none xl:absolute xl:inset-0">
            <div className="shrink-0 border-b border-white/10 bg-white/[0.02] px-4 pt-4 pb-3 space-y-3">
              <div className="flex items-center justify-between">
                <div className="h-4 w-24 rounded skeleton-shimmer" />
                <div className="h-5 w-16 rounded-full skeleton-shimmer" />
              </div>
              <div className="flex gap-2 overflow-hidden">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-8 w-20 shrink-0 rounded-full skeleton-shimmer" />
                ))}
              </div>
            </div>
            <div className="flex-1 min-h-0 overflow-hidden p-3 sm:p-4 space-y-2">
              {Array.from({ length: 6 }, (_, i) => (
                <SkeletonEpisode key={i} />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Band 2: Show Info & Synopsis + Stream Servers */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 lg:gap-6 xl:gap-8 items-start">
        <div className="md:col-span-7 xl:col-span-8 rounded-2xl glass-acrylic p-5 sm:p-6 space-y-4">
          <div className="flex items-start gap-4">
            <div className="w-16 sm:w-20 shrink-0 rounded-lg aspect-2/3 skeleton-shimmer" />
            <div className="flex-1 space-y-2.5 pt-1">
              <div className="h-9 w-52 rounded-lg skeleton-shimmer" />
              <div className="h-3.5 w-2/3 rounded skeleton-shimmer" />
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <div className="h-6 w-14 rounded-full skeleton-shimmer" />
            <div className="h-6 w-14 rounded-full skeleton-shimmer" />
            <div className="h-6 w-40 rounded-full skeleton-shimmer" />
            <div className="h-6 w-20 rounded-full skeleton-shimmer" />
          </div>
          <div className="border-t border-white/10 pt-3.5 space-y-2">
            <div className="h-3 w-20 rounded skeleton-shimmer" />
            <div className="h-3.5 w-full rounded skeleton-shimmer" />
            <div className="h-3.5 w-5/6 rounded skeleton-shimmer" />
          </div>
        </div>

        <div className="md:col-span-5 xl:col-span-4 rounded-2xl glass-acrylic p-4 sm:p-5 space-y-3.5">
          <div className="flex items-center justify-between">
            <div className="h-3.5 w-20 rounded skeleton-shimmer" />
            <div className="h-5 w-16 rounded-full skeleton-shimmer" />
          </div>
          <div className="grid grid-cols-3 gap-2">
            {Array.from({ length: 6 }, (_, i) => (
              <div key={i} className="h-10 rounded-xl skeleton-shimmer" />
            ))}
          </div>
        </div>
      </div>

      {/* Band 3: Discussion */}
      <div className="pt-2">
        <div className="h-44 w-full rounded-2xl glass-acrylic skeleton-shimmer" />
      </div>
    </div>
  </div>
);
