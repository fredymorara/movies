export default function Loading() {
  return (
    <div className="min-h-screen bg-bg-primary px-4 pb-20 pt-28 md:px-8 md:pt-36" aria-hidden="true">
      <div className="w-full space-y-10">
        <div className="max-w-3xl space-y-4">
          <div className="h-4 w-28 rounded skeleton-shimmer" />
          <div className="h-10 md:h-14 w-72 rounded-xl skeleton-shimmer" />
        </div>
        <div className="flex gap-2 overflow-hidden">
          {Array.from({ length: 7 }, (_, i) => (
            <div key={i} className="h-14 w-24 shrink-0 rounded-xl skeleton-shimmer" />
          ))}
        </div>
        <div className="space-y-3">
          {Array.from({ length: 5 }, (_, i) => (
            <div key={i} className="h-20 w-full rounded-2xl skeleton-shimmer" />
          ))}
        </div>
      </div>
    </div>
  );
}
