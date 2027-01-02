export default function Loading() {
  return (
    <div className="relative min-h-screen overflow-x-clip" aria-hidden="true">
      <div className="relative z-10 mx-auto max-w-[1680px] px-4 pt-20 pb-12 sm:px-6 md:pt-24 md:pb-16 lg:px-10 xl:px-12">
        <div className="md:mx-auto mb-6 md:mb-12 h-9 w-56 rounded-xl skeleton-shimmer md:h-12 md:w-80" />

        {[1, 2].map((section) => (
          <div key={section} className="mb-10 md:mb-14 last:mb-0">
            <div className="mb-6 h-7 w-44 rounded-lg skeleton-shimmer md:h-8" />
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3.5 md:gap-5 xl:grid-cols-5">
              {Array.from({ length: 10 }, (_, i) => (
                <div key={i} className="aspect-video w-full rounded-xl skeleton-shimmer" />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
