'use client';

import React, { useRef, useState, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface ContentRowProps {
  title: string;
  children: React.ReactNode;
}

export const ContentRow: React.FC<ContentRowProps> = ({ title, children }) => {
  const rowRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const [showLeftArrow, setShowLeftArrow] = useState(false);
  const [showRightArrow, setShowRightArrow] = useState(true);

  const updateScrollArrows = useCallback(() => {
    const el = rowRef.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    const nextLeft = scrollLeft > 1;
    const nextRight = Math.ceil(scrollLeft + clientWidth) < scrollWidth - 1;
    setShowLeftArrow((prev) => (prev !== nextLeft ? nextLeft : prev));
    setShowRightArrow((prev) => (prev !== nextRight ? nextRight : prev));
  }, []);

  const handleScroll = useCallback(() => {
    if (rafRef.current !== null) return;
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null;
      updateScrollArrows();
    });
  }, [updateScrollArrows]);

  useEffect(() => {
    updateScrollArrows();
    window.addEventListener('resize', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('resize', handleScroll);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, [children, handleScroll, updateScrollArrows]);

  const scroll = (direction: 'left' | 'right') => {
    if (!rowRef.current) return;
    const { clientWidth } = rowRef.current;
    const scrollAmount = direction === 'left' ? -clientWidth + 100 : clientWidth - 100;
    rowRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
  };

  const memoizedChildren = React.useMemo(() => {
    return React.Children.map(children, (child) => (
      <div className="shrink-0 snap-start w-35 sm:w-40 md:w-45 lg:w-50 2xl:w-64">
        {child}
      </div>
    ));
  }, [children]);

  return (
    <div className="py-2 group/row relative [content-visibility:auto] [contain-intrinsic-size:auto_340px]">
      <div className="flex items-end justify-between mb-3 px-5 md:px-12 2xl:px-20">
        <h2 className="flex items-center gap-3 text-xl md:text-2xl 2xl:text-3xl font-outfit font-black text-white tracking-[-0.03em] leading-none">
          <span className="h-6 w-1 bg-accent-red shadow-[0_0_14px_rgba(225,29,72,0.65)]" aria-hidden="true" />
          {title}
        </h2>
        
        {/* Navigation Buttons */}
        <div className="flex items-center gap-2">
          <button 
            onClick={() => scroll('left')}
            disabled={!showLeftArrow}
            className={`w-11 h-11 rounded-full flex items-center justify-center transition-all duration-300 ease-spring border ${
              showLeftArrow 
                ? 'bg-white/5 border-white/10 hover:bg-white/10 text-white cursor-pointer active:scale-95 hover:shadow-[0_4px_20px_rgba(255,255,255,0.1)]' 
                : 'bg-transparent border-white/5 text-white/20 cursor-not-allowed'
            }`}
            aria-label="Scroll left"
          >
            <ChevronLeft size={20} className="pr-0.5" />
          </button>
          <button 
            onClick={() => scroll('right')}
            disabled={!showRightArrow}
            className={`w-11 h-11 rounded-full flex items-center justify-center transition-all duration-300 ease-spring border ${
              showRightArrow 
                ? 'bg-white/5 border-white/10 hover:bg-white/10 text-white cursor-pointer active:scale-95 hover:shadow-[0_4px_20px_rgba(255,255,255,0.1)]' 
                : 'bg-transparent border-white/5 text-white/20 cursor-not-allowed'
            }`}
            aria-label="Scroll right"
          >
            <ChevronRight size={20} className="pl-0.5" />
          </button>
        </div>
      </div>
      
      <div className="relative">
        {/* Left Fade Mask */}
        <div className={`absolute left-0 top-0 bottom-0 w-8 md:w-16 bg-linear-to-r from-bg-primary to-transparent pointer-events-none transition-opacity duration-500 z-10 ${showLeftArrow ? 'opacity-100' : 'opacity-0'}`} />

        {/* Scroll Container */}
        <div 
          ref={rowRef}
          onScroll={handleScroll}
          className="flex overflow-x-auto gap-3.5 md:gap-5 2xl:gap-6 px-5 md:px-12 2xl:px-20 pb-5 pt-3 no-scrollbar"
        >
          {memoizedChildren}
        </div>

        {/* Right Fade Mask */}
        <div className={`absolute right-0 top-0 bottom-0 w-8 md:w-16 bg-linear-to-l from-bg-primary to-transparent pointer-events-none transition-opacity duration-500 z-10 ${showRightArrow ? 'opacity-100' : 'opacity-0'}`} />
      </div>
    </div>
  );
};
