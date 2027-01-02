export const SkeletonCard = ({ aspect = '2/3' }: { aspect?: string }) => (
  <div className="w-full rounded-xl skeleton-shimmer" style={{ aspectRatio: aspect }}></div>
);

export const SkeletonLandscape = () => (
  <div className="w-full aspect-video rounded-xl skeleton-shimmer"></div>
);

export const SkeletonGrid = () => (
  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2.5 sm:gap-4 md:gap-6">
    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => (
      <div key={i} className="relative group">
        <SkeletonCard />
      </div>
    ))}
  </div>
);

export const SkeletonDetail = () => (
  <div className="min-h-screen bg-bg-primary pb-12" aria-hidden="true">
    <div className="relative w-full min-h-0 md:min-h-[76svh] xl:min-h-[82svh] 2xl:max-h-[1080px] flex items-start md:items-center pt-20 pb-8 md:pt-32 md:pb-16 2xl:pt-40 2xl:pb-24 overflow-hidden bg-bg-primary">
      <div className="relative z-10 w-full max-w-[1680px] 2xl:max-w-[1960px] min-[2200px]:max-w-[2240px] mx-auto px-4 sm:px-6 md:px-10 lg:px-12 2xl:px-20">
        <div className="flex flex-col md:flex-row gap-6 md:gap-10 lg:gap-14 2xl:gap-20 items-stretch md:items-start">
          {/* Desktop Poster Skeleton */}
          <div className="shrink-0 w-50 md:w-64 lg:w-72 xl:w-80 2xl:w-96 hidden md:block">
            <div className="w-full rounded-lg skeleton-shimmer" style={{ aspectRatio: '2/3' }} />
          </div>

          {/* Details Skeleton */}
          <div className="flex flex-col flex-1 w-full max-w-3xl 2xl:max-w-4xl min-[2200px]:max-w-5xl text-left pt-2 md:pt-6">
            {/* Mobile Compact Poster + Title/Meta Row */}
            <div className="order-1 flex items-end md:block gap-4 mb-4 md:mb-0">
              <div className="md:hidden shrink-0 w-24 aspect-2/3 rounded-lg skeleton-shimmer" />

              <div className="flex-1 min-w-0">
                <div className="h-9 sm:h-12 md:h-16 2xl:h-20 w-4/5 max-w-lg rounded-xl skeleton-shimmer mb-2 md:mb-4" />
                <div className="hidden md:block h-6 w-1/2 rounded skeleton-shimmer mb-8" />

                <div className="flex flex-wrap items-center gap-2 md:gap-4 md:mb-10 w-full">
                  <div className="w-9 h-9 md:w-11 md:h-11 rounded-full skeleton-shimmer" />
                  <div className="h-5 md:h-6 w-16 md:w-20 rounded-full skeleton-shimmer" />
                  <div className="h-4 w-32 md:w-44 rounded skeleton-shimmer" />
                </div>
              </div>
            </div>

            {/* Island Actions (above overview on mobile) */}
            <div className="order-2 md:order-3 mt-3 mb-6 md:mt-8 md:mb-12 flex flex-wrap items-center gap-2.5 sm:gap-4">
              <div className="h-12 md:h-14 w-36 rounded-full skeleton-shimmer" />
              <div className="h-12 md:h-14 w-32 rounded-full skeleton-shimmer" />
              <div className="h-12 md:h-14 w-32 rounded-full skeleton-shimmer" />
            </div>

            {/* Overview */}
            <div className="order-3 md:order-2 w-full space-y-2.5 mb-4">
              <div className="h-5 w-24 rounded skeleton-shimmer mb-3" />
              <div className="h-4 w-full max-w-3xl 2xl:max-w-4xl rounded skeleton-shimmer" />
              <div className="h-4 w-5/6 max-w-2xl rounded skeleton-shimmer" />
              <div className="h-4 w-2/3 max-w-xl rounded skeleton-shimmer" />
            </div>
          </div>
        </div>
      </div>
    </div>

    {/* Cast Row Skeleton matching CastCarousel */}
    <div className="max-w-[1680px] 2xl:max-w-[1960px] min-[2200px]:max-w-[2240px] mx-auto py-8 px-4 sm:px-6 md:px-10 lg:px-12 2xl:px-20">
      <div className="h-6 md:h-7 w-28 rounded-lg skeleton-shimmer mb-4" />
      <div className="flex gap-6 md:gap-8 overflow-hidden pt-2 pb-4">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
          <div key={i} className="shrink-0 w-25 md:w-30 flex flex-col items-center">
            <div className="w-24 h-24 md:w-28 md:h-28 rounded-full skeleton-shimmer mb-4" />
            <div className="h-3.5 w-20 rounded skeleton-shimmer mb-1.5" />
            <div className="h-3 w-14 rounded skeleton-shimmer" />
          </div>
        ))}
      </div>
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
    <div className="pt-16 sm:pt-24 pb-2.5 sm:pb-4 px-3 sm:px-6 lg:px-10 xl:px-12 2xl:px-16 max-w-[1680px] 2xl:max-w-[1960px] min-[2200px]:max-w-[2280px] mx-auto w-full flex items-center">
      <div className="h-8 w-36 rounded-full skeleton-shimmer" />
    </div>

    <div className="max-w-[1680px] 2xl:max-w-[1960px] min-[2200px]:max-w-[2280px] mx-auto px-3 sm:px-6 lg:px-10 xl:px-12 2xl:px-16 space-y-8 2xl:space-y-12">
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 lg:gap-8 2xl:gap-10 items-start">
        {/* Edge-to-Edge Player */}
        <div className="order-2 xl:order-none xl:col-span-8 xl:col-start-1 xl:row-start-1 xl:row-span-2 -mx-3 sm:mx-0">
          <div className="aspect-video w-full rounded-none sm:rounded-2xl skeleton-shimmer" />
        </div>

        {/* Title & Synopsis (first on mobile, top-right on xl) */}
        <div className="order-1 xl:order-none xl:col-span-4 xl:col-start-9 xl:row-start-1 pt-1 xl:border-l xl:border-white/8 xl:pl-7 2xl:pl-10 space-y-4">
          <div className="flex items-start gap-4">
            <div className="w-16 sm:w-20 2xl:w-24 shrink-0 rounded-lg aspect-2/3 skeleton-shimmer" />
            <div className="flex-1 space-y-2.5 pt-1">
              <div className="h-9 sm:h-11 w-48 max-w-full rounded-lg skeleton-shimmer" />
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

        {/* Server Pill Bar */}
        <div className="order-3 xl:order-none xl:col-span-4 xl:col-start-9 xl:row-start-2 xl:border-l xl:border-white/8 xl:pl-7 2xl:pl-10">
          <div className="border-t border-white/8 pt-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="h-3.5 w-20 rounded skeleton-shimmer" />
              <div className="h-3 w-16 rounded skeleton-shimmer" />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {Array.from({ length: 8 }, (_, i) => (
                <div key={i} className="h-7 w-16 rounded-full skeleton-shimmer" />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
);

export const SkeletonWatchTV = () => (
  <div className="min-h-screen bg-bg-primary pb-12" aria-hidden="true">
    <div className="pt-16 sm:pt-24 pb-2.5 sm:pb-4 px-3 sm:px-6 lg:px-10 xl:px-12 2xl:px-16 max-w-[1680px] 2xl:max-w-[1960px] min-[2200px]:max-w-[2280px] mx-auto w-full flex items-center">
      <div className="h-8 w-36 rounded-full skeleton-shimmer" />
    </div>

    <div className="max-w-[1680px] 2xl:max-w-[1960px] min-[2200px]:max-w-[2280px] mx-auto px-3 sm:px-6 lg:px-10 xl:px-12 2xl:px-16 space-y-6 lg:space-y-8 2xl:space-y-12">
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 lg:gap-8 2xl:gap-10 items-start">
        {/* Edge-to-Edge Player */}
        <div className="order-2 xl:order-none xl:col-span-8 xl:col-start-1 xl:row-start-1 -mx-3 sm:mx-0">
          <div className="aspect-video w-full rounded-none sm:rounded-2xl skeleton-shimmer" />
        </div>

        {/* Episodes Rail */}
        <div className="order-3 xl:order-none xl:col-span-4 xl:col-start-9 xl:row-start-1 xl:self-stretch xl:relative border-t border-white/8 pt-4 xl:border-t-0 xl:pt-0 xl:border-l xl:border-white/8 xl:pl-6 2xl:pl-10">
          <div className="relative flex flex-col overflow-hidden max-h-[50svh] xl:max-h-none xl:absolute xl:inset-0">
            <div className="shrink-0 border-b border-white/10 px-0 pt-0 pb-3 space-y-3">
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
            <div className="flex-1 min-h-0 overflow-hidden px-0 py-2.5 space-y-2">
              {Array.from({ length: 6 }, (_, i) => (
                <SkeletonEpisode key={i} />
              ))}
            </div>
          </div>
        </div>

        {/* Title & Synopsis */}
        <div className="order-1 xl:order-none xl:col-span-8 xl:col-start-1 xl:row-start-2 pt-1 space-y-4">
          <div className="flex items-start gap-4">
            <div className="w-16 sm:w-20 2xl:w-24 shrink-0 rounded-lg aspect-2/3 skeleton-shimmer" />
            <div className="flex-1 space-y-2.5 pt-1">
              <div className="h-9 sm:h-11 w-52 max-w-full rounded-lg skeleton-shimmer" />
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

        {/* Server Pill Bar */}
        <div className="order-4 xl:order-none xl:col-span-4 xl:col-start-9 xl:row-start-2 xl:border-l xl:border-white/8 xl:pl-6 2xl:pl-10">
          <div className="border-t border-white/8 pt-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="h-3.5 w-20 rounded skeleton-shimmer" />
              <div className="h-3 w-16 rounded skeleton-shimmer" />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {Array.from({ length: 8 }, (_, i) => (
                <div key={i} className="h-7 w-16 rounded-full skeleton-shimmer" />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Discussion */}
      <div className="pt-2">
        <div className="h-44 w-full rounded-2xl skeleton-shimmer" />
      </div>
    </div>
  </div>
);
