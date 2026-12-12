export default function Loading() {
  return (
    <div className="min-h-screen bg-bg-primary pt-28 pb-12 px-4 md:px-10" aria-hidden="true">
      <div className="max-w-7xl mx-auto space-y-12">
        {[1, 2].map((section) => (
          <div key={section}>
            <div className="h-8 w-48 rounded-lg skeleton-shimmer mb-6" />
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              {Array.from({ length: 8 }, (_, i) => (
                <div key={i} className="h-32 md:h-40 rounded-xl skeleton-shimmer" />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
