export default function Loading() {
  return (
    <div className="relative min-h-screen overflow-x-clip" aria-hidden="true">
      <div className="relative z-10 mx-auto max-w-420 px-4 pt-24 pb-16 sm:px-6 lg:px-10 xl:px-12">
        <div className="mx-auto mb-12 h-10 w-64 rounded-xl skeleton-shimmer md:h-12 md:w-80" />

        {[1, 2].map((section) => (
          <div key={section} className="mb-14 last:mb-0">
            <div className="mb-6 h-7 w-44 rounded-lg skeleton-shimmer md:h-8" />
            <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4 md:gap-5 xl:grid-cols-5">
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
