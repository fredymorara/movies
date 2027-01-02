export default function Loading() {
  return (
    <div className="w-full bg-bg-primary" aria-hidden="true">
      {/* Hero Skeleton matching HeroSection */}
      <div className="relative w-full h-[68svh] sm:h-[74svh] md:h-[84svh] lg:h-[94svh] min-h-[440px] sm:min-h-[520px] max-h-[1040px] bg-bg-primary overflow-hidden flex flex-col justify-end pt-20 pb-10 sm:pb-14 md:pt-24 md:pb-[15svh] lg:pb-[18svh]">
        <div className="w-full px-4 sm:px-8 md:px-12 lg:px-16 2xl:px-20">
          <div className="max-w-2xl lg:max-w-3xl space-y-3 sm:space-y-4">
            <div className="h-14 sm:h-20 md:h-24 w-3/4 max-w-lg rounded-xl skeleton-shimmer" />
            <div className="flex items-center gap-2.5">
              <div className="h-4 w-32 rounded skeleton-shimmer" />
              <div className="h-4 w-12 rounded skeleton-shimmer" />
              <div className="h-5 w-14 rounded-full skeleton-shimmer" />
            </div>
            <div className="space-y-2 max-w-[55ch]">
              <div className="h-4 w-full rounded skeleton-shimmer" />
              <div className="h-4 w-4/5 rounded skeleton-shimmer" />
            </div>
            <div className="grid grid-cols-2 gap-2.5 sm:flex sm:items-center sm:gap-3 pt-1">
              <div className="h-11 sm:w-28 rounded-full skeleton-shimmer" />
              <div className="h-11 sm:w-28 rounded-full skeleton-shimmer" />
            </div>
            <div className="flex md:hidden items-center gap-1.5 pt-1.5">
              <div className="h-1.5 w-5 rounded-full skeleton-shimmer" />
              <div className="h-1.5 w-1.5 rounded-full skeleton-shimmer" />
              <div className="h-1.5 w-1.5 rounded-full skeleton-shimmer" />
              <div className="h-1.5 w-1.5 rounded-full skeleton-shimmer" />
            </div>
          </div>
        </div>
      </div>

      {/* Overlapping Top Swimlanes Skeleton (2 landscape + 2 poster) */}
      <div className="relative z-20 -mt-4 sm:-mt-8 md:-mt-[11svh] lg:-mt-[13svh] space-y-6 md:space-y-8">
        {[0, 1].map((row) => (
          <div key={`land-${row}`} className="py-1 md:py-1.5">
            <div className="flex items-center gap-2.5 mb-2.5 px-4 sm:px-6 md:px-10 lg:px-12 2xl:px-20">
              <span className="h-5 w-1 rounded-full bg-white/10" />
              <div className="h-5 md:h-6 w-44 rounded-md skeleton-shimmer" />
            </div>
            <div className="flex overflow-hidden gap-2.5 sm:gap-3.5 md:gap-4 2xl:gap-5 px-4 sm:px-6 md:px-10 lg:px-12 2xl:px-20 pb-3 pt-1.5 md:pb-4 md:pt-2">
              {[1, 2, 3, 4, 5].map((card) => (
                <div
                  key={card}
                  className="shrink-0 w-[72vw] sm:w-72 md:w-80 lg:w-[21rem] 2xl:w-[25rem] aspect-video rounded-xl skeleton-shimmer"
                />
              ))}
            </div>
          </div>
        ))}

        {[0, 1].map((row) => (
          <div key={`post-${row}`} className="py-1 md:py-1.5">
            <div className="flex items-center gap-2.5 mb-2.5 px-4 sm:px-6 md:px-10 lg:px-12 2xl:px-20">
              <span className="h-5 w-1 rounded-full bg-white/10" />
              <div className="h-5 md:h-6 w-40 rounded-md skeleton-shimmer" />
            </div>
            <div className="flex overflow-hidden gap-2.5 sm:gap-3.5 md:gap-4 2xl:gap-5 px-4 sm:px-6 md:px-10 lg:px-12 2xl:px-20 pb-3 pt-1.5 md:pb-4 md:pt-2">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((card) => (
                <div
                  key={card}
                  className="shrink-0 w-[37vw] sm:w-40 md:w-44 lg:w-48 2xl:w-56 rounded-xl skeleton-shimmer"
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
