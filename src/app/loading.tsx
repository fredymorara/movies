import React from 'react';

export default function Loading() {
  return (
    <div className="w-full bg-[#050505] min-h-screen">
      {/* Hero Skeleton (100vh) */}
      <div className="relative w-full h-[100dvh] flex flex-col justify-end pb-16 md:pb-24 pt-32 px-6 md:px-12 animate-pulse">
        {/* Abstract Bloom Approximation */}
        <div className="absolute inset-0 z-0 bg-gradient-to-br from-zinc-900 via-black to-zinc-900 opacity-50" />
        
        <div className="relative z-10 w-full max-w-3xl space-y-6">
          {/* Eyebrow */}
          <div className="w-32 h-6 bg-zinc-800/80 rounded-full" />
          {/* Title */}
          <div className="w-3/4 h-16 md:h-24 bg-zinc-800/80 rounded-2xl" />
          <div className="w-1/2 h-16 md:h-24 bg-zinc-800/80 rounded-2xl" />
          {/* Overview */}
          <div className="w-full h-4 bg-zinc-800/60 rounded-full mt-8" />
          <div className="w-5/6 h-4 bg-zinc-800/60 rounded-full" />
          <div className="w-2/3 h-4 bg-zinc-800/60 rounded-full" />
          {/* Buttons */}
          <div className="flex gap-4 mt-8">
            <div className="w-40 h-14 bg-zinc-800 rounded-full" />
            <div className="w-40 h-14 bg-zinc-800 rounded-full" />
          </div>
        </div>
      </div>

      {/* Grid Skeletons */}
      <div className="py-12 space-y-16 overflow-hidden">
        {[1, 2, 3].map((row) => (
          <div key={row} className="w-full relative px-4 md:px-12">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-1.5 h-8 md:h-10 bg-zinc-800 rounded-full" />
              <div className="w-64 h-10 bg-zinc-800 rounded-xl" />
            </div>
            
            {/* Horizontal Swimlane Skeleton */}
            <div className="flex overflow-hidden gap-4 md:gap-6">
              {[1, 2, 3, 4, 5, 6, 7].map((card) => (
                <div 
                  key={card} 
                  className="w-[140px] sm:w-[160px] md:w-[180px] lg:w-[200px] shrink-0 aspect-2/3 bg-zinc-900/80 rounded-3xl animate-pulse border border-white/5"
                  style={{ animationDelay: `${card * 100}ms` }}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
