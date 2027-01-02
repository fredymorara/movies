import { SkeletonCard } from '@/components/SkeletonLoader';

export default function Loading() {
  return (
    <div className="relative min-h-screen w-full overflow-x-clip" aria-hidden="true">
      <div className="relative z-10 mx-auto max-w-[1680px] px-4 pt-20 pb-12 sm:px-6 md:pt-24 lg:px-10 xl:px-12">
        <div className="mb-6 md:mb-10 flex flex-col justify-between gap-4 md:gap-6 border-b border-white/10 pb-4 md:pb-6 md:flex-row md:items-end">
          <div className="space-y-3">
            <div className="h-9 w-48 rounded-xl skeleton-shimmer md:h-12 md:w-64" />
            <div className="h-4 w-72 max-w-full rounded skeleton-shimmer" />
          </div>
          <div className="h-11 w-full sm:w-52 rounded-full skeleton-shimmer" />
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3.5 md:grid-cols-4 md:gap-5 lg:grid-cols-6 2xl:grid-cols-7">
          {Array.from({ length: 24 }, (_, index) => (
            <SkeletonCard key={index} />
          ))}
        </div>
      </div>
    </div>
  );
}
