export default function Loading() {
  return (
    <div
      className="min-h-screen bg-bg-primary px-4 pb-16 pt-20 sm:px-6 md:px-10 md:pb-20 md:pt-28 lg:px-14"
      aria-hidden="true"
    >
      <div className="mx-auto max-w-360 space-y-6 md:space-y-9">
        <div className="space-y-2">
          <div className="h-8 w-56 rounded-lg skeleton-shimmer md:h-9 md:w-64" />
          <div className="h-4 w-72 rounded skeleton-shimmer" />
        </div>

        <div className="flex items-center gap-2 overflow-hidden pb-2">
          {Array.from({ length: 10 }, (_, i) => (
            <div key={i} className="h-9 w-28 shrink-0 rounded-full skeleton-shimmer" />
          ))}
        </div>

        {[1, 2].map((section) => (
          <div key={section} className="space-y-4">
            <div className="flex items-center justify-between border-b border-white/6 pb-2.5">
              <div className="h-4 w-32 rounded skeleton-shimmer" />
              <div className="h-3.5 w-16 rounded skeleton-shimmer" />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 4 }, (_, i) => (
                <div key={i} className="h-30 w-full rounded-xl skeleton-shimmer" />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
