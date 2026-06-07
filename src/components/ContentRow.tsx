'use client';

import React, { useRef, useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface ContentRowProps {
  title: string;
  children: React.ReactNode;
}

export const ContentRow: React.FC<ContentRowProps> = ({ title, children }) => {
  const rowRef = useRef<HTMLDivElement>(null);
  const [showLeftArrow, setShowLeftArrow] = useState(false);
  const [showRightArrow, setShowRightArrow] = useState(true);

  const handleScroll = () => {
    if (!rowRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = rowRef.current;
    setShowLeftArrow(scrollLeft > 0);
    setShowRightArrow(Math.ceil(scrollLeft + clientWidth) < scrollWidth);
  };

  useEffect(() => {
    // Initial check
    handleScroll();
    // Re-check on window resize
    window.addEventListener('resize', handleScroll);
    return () => window.removeEventListener('resize', handleScroll);
  }, [children]);

  const scroll = (direction: 'left' | 'right') => {
    if (!rowRef.current) return;
    const { clientWidth } = rowRef.current;
    const scrollAmount = direction === 'left' ? -clientWidth + 100 : clientWidth - 100;
    rowRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
  };

  const memoizedChildren = React.useMemo(() => {
    return React.Children.map(children, (child) => (
      <div className="flex-shrink-0 snap-start w-[160px] sm:w-[180px] md:w-[220px] lg:w-[260px]">
        {child}
      </div>
    ));
  }, [children]);

  return (
    <div className="py-2 group relative">
      <h2 className="text-2xl md:text-3xl font-outfit font-black text-white mb-4 pl-6 md:pl-12 tracking-tight">
        {title}
      </h2>
      
      <div className="relative">
        {/* Left Arrow */}
        {showLeftArrow && (
          <button 
            onClick={() => scroll('left')}
            className="absolute left-4 top-1/2 -translate-y-1/2 z-20 w-14 h-14 bg-white/5 backdrop-blur-xl border border-white/10 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-500 ease-[var(--ease-spring)] hover:scale-110 hover:bg-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.5)] active:scale-95"
            aria-label="Scroll left"
          >
            <ChevronLeft size={28} className="text-white pr-1" />
          </button>
        )}

        {/* Left Fade Mask */}
        <div className={`absolute left-0 top-0 bottom-0 w-8 md:w-16 bg-gradient-to-r from-[#030305] to-transparent pointer-events-none transition-opacity duration-500 z-10 ${showLeftArrow ? 'opacity-100' : 'opacity-0'}`} />

        {/* Scroll Container */}
        <div 
          ref={rowRef}
          onScroll={handleScroll}
          className="flex overflow-x-auto gap-6 px-6 md:px-12 pb-4 pt-2 scroll-smooth snap-x snap-mandatory no-scrollbar"
        >
          {memoizedChildren}
        </div>

        {/* Right Fade Mask */}
        <div className={`absolute right-0 top-0 bottom-0 w-8 md:w-16 bg-gradient-to-l from-[#030305] to-transparent pointer-events-none transition-opacity duration-500 z-10 ${showRightArrow ? 'opacity-100' : 'opacity-0'}`} />

        {/* Right Arrow */}
        {showRightArrow && (
          <button 
            onClick={() => scroll('right')}
            className="absolute right-4 top-1/2 -translate-y-1/2 z-20 w-14 h-14 bg-white/5 backdrop-blur-xl border border-white/10 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-500 ease-[var(--ease-spring)] hover:scale-110 hover:bg-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.5)] active:scale-95"
            aria-label="Scroll right"
          >
            <ChevronRight size={28} className="text-white pl-1" />
          </button>
        )}
      </div>
    </div>
  );
};
