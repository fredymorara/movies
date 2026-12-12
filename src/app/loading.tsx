export default function Loading() {
  return (
    <div className="w-full bg-bg-primary" aria-hidden="true">
      {/* Hero Skeleton matching HeroSection */}
      <div className="relative w-full h-[72vh] lg:h-[82vh] min-h-130 lg:min-h-150 bg-bg-primary overflow-hidden flex flex-col justify-center">
        <div className="w-full px-5 sm:px-8 md:px-12 lg:px-16">
          <div className="max-w-3xl">
            {/* Rating & Media Type Badges */}
            <div className="flex items-center gap-3 mb-5">
              <div className="w-9 h-9 rounded-full skeleton-shimmer" />
              <div className="h-6 w-20 rounded-full skeleton-shimmer" />
              <div className="h-3 w-10 rounded skeleton-shimmer" />
            </div>

            {/* Title */}
            <div className="h-12 sm:h-16 md:h-20 w-4/5 max-w-2xl rounded-xl skeleton-shimmer mb-5" />

            {/* Overview */}
            <div className="min-h-12 md:min-h-20 lg:min-h-24 mb-8 space-y-2.5">
              <div className="h-4 w-full max-w-[65ch] rounded skeleton-shimmer" />
              <div className="h-4 w-5/6 max-w-[55ch] rounded skeleton-shimmer" />
            </div>

            {/* Single Watch Now CTA */}
            <div className="h-14 w-44 rounded-full skeleton-shimmer" />
          </div>
        </div>

        {/* Carousel Navigation Controls */}
        <div className="absolute bottom-6 md:bottom-10 right-5 md:right-12 flex items-center gap-2">
          <div className="w-12 h-12 md:w-14 md:h-14 rounded-full skeleton-shimmer" />
          <div className="w-12 h-12 md:w-14 md:h-14 rounded-full skeleton-shimmer" />
        </div>
      </div>

      {/* 4 Swimlanes matching page.tsx + ContentRow + MediaCard */}
      <div className="relative z-20 space-y-8 md:space-y-10">
        {[1, 2, 3, 4].map((row) => (
          <div key={row} className="py-2">
            <div className="flex items-end justify-between mb-3 px-5 md:px-12">
              <div className="flex items-center gap-3">
                <span className="h-6 w-1 bg-white/10" />
                <div className="h-6 md:h-7 w-44 md:w-56 rounded-lg skeleton-shimmer" />
              </div>
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 md:w-9 md:h-9 rounded-full skeleton-shimmer" />
                <div className="w-10 h-10 md:w-9 md:h-9 rounded-full skeleton-shimmer" />
              </div>
            </div>

            <div className="flex overflow-hidden gap-3.5 md:gap-5 px-5 md:px-12 pb-5 pt-3">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((card) => (
                <div
                  key={card}
                  className="shrink-0 w-35 sm:w-40 md:w-45 lg:w-50 rounded-lg skeleton-shimmer"
                  style={{ aspectRatio: '2/3' }}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
