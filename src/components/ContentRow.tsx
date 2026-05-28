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

  return (
    <div className="py-6 group relative">
      <h2 className="text-xl md:text-2xl font-outfit font-bold text-white mb-4 pl-4 md:pl-8 border-l-4 border-accent-red">
        {title}
      </h2>
      
      <div className="relative">
        {/* Left Arrow */}
        {showLeftArrow && (
          <button 
            onClick={() => scroll('left')}
            className="absolute left-0 top-1/2 -translate-y-1/2 z-20 h-full w-12 bg-gradient-to-r from-bg-primary via-bg-primary/80 to-transparent flex items-center justify-start pl-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
            aria-label="Scroll left"
          >
            <div className="bg-bg-secondary/80 backdrop-blur-sm p-2 rounded-full border border-border hover:border-accent-red hover:bg-accent-red hover:text-white text-zinc-300 transition-colors glow-red">
              <ChevronLeft size={24} />
            </div>
          </button>
        )}

        {/* Scroll Container */}
        <div 
          ref={rowRef}
          onScroll={handleScroll}
          className="flex overflow-x-auto gap-4 px-4 md:px-8 pb-4 scroll-smooth snap-x snap-mandatory no-scrollbar"
        >
          {React.Children.map(children, (child) => (
            <div className="flex-shrink-0 snap-start w-[140px] sm:w-[160px] md:w-[180px] lg:w-[200px]">
              {child}
            </div>
          ))}
        </div>

        {/* Right Arrow */}
        {showRightArrow && (
          <button 
            onClick={() => scroll('right')}
            className="absolute right-0 top-1/2 -translate-y-1/2 z-20 h-full w-12 bg-gradient-to-l from-bg-primary via-bg-primary/80 to-transparent flex items-center justify-end pr-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
            aria-label="Scroll right"
          >
            <div className="bg-bg-secondary/80 backdrop-blur-sm p-2 rounded-full border border-border hover:border-accent-red hover:bg-accent-red hover:text-white text-zinc-300 transition-colors glow-red">
              <ChevronRight size={24} />
            </div>
          </button>
        )}
      </div>
    </div>
  );
};
