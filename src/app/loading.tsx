import React from 'react';

export default function Loading() {
  return (
    <div className="w-full bg-bg-primary min-h-screen">
      {/* Hero Skeleton */}
      <div className="relative w-full h-[75vh] lg:h-[85vh] min-h-[500px] lg:min-h-[600px] flex flex-col justify-end pb-16 md:pb-24 pt-32 px-6 md:px-12 overflow-hidden">
        {/* Abstract Bloom Approximation */}
        <div className="absolute inset-0 z-0 bg-linear-to-br from-bg-primary via-bg-primary to-bg-primary opacity-50" />
        
        <div className="relative z-10 w-full max-w-[1400px] mx-auto space-y-6">
          {/* Eyebrow */}
          <div className="w-32 h-6 bg-white/10 rounded-full" />
          {/* Title */}
          <div className="w-3/4 h-16 md:h-24 bg-white/5 rounded-2xl animate-pulse" />
          <div className="w-1/2 h-16 md:h-24 bg-white/5 rounded-2xl animate-pulse" />
          {/* Overview */}
          <div className="w-full h-4 bg-white/5 rounded-full mt-8" />
          <div className="w-5/6 h-4 bg-white/5 rounded-full" />
          <div className="w-2/3 h-4 bg-white/5 rounded-full" />
          {/* Buttons */}
          <div className="flex gap-4 mt-8">
            <div className="w-40 h-14 bg-white/10 rounded-full" />
            <div className="w-40 h-14 bg-white/10 rounded-full" />
          </div>
        </div>
      </div>

      {/* Grid Skeletons */}
      <div className="py-8 space-y-10 md:space-y-12 overflow-hidden relative z-20">
        {[1, 2, 3].map((row) => (
          <div key={row} className="w-full relative py-2">
            <div className="flex items-center justify-between mb-4 px-4 md:px-12">
              <div className="w-48 md:w-64 h-8 md:h-10 bg-white/10 rounded-xl animate-pulse" />
              {/* Navigation Buttons Skeleton */}
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-white/5 animate-pulse" />
                <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-white/5 animate-pulse" />
              </div>
            </div>
            
            {/* Horizontal Swimlane Skeleton */}
            <div className="flex overflow-hidden gap-4 md:gap-6 px-4 md:px-12 pb-4 pt-2">
              {[1, 2, 3, 4, 5, 6, 7].map((card) => (
                <div 
                  key={card} 
                  className="w-[140px] sm:w-[160px] md:w-[180px] lg:w-[200px] shrink-0 bg-white/5 rounded-[1.625rem] animate-pulse border border-white/5"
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
