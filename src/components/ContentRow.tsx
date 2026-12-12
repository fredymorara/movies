'use client';

import React, { useRef, useState, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface ContentRowProps {
  title: string;
  children: React.ReactNode;
}

export const ContentRow: React.FC<ContentRowProps> = ({ title, children }) => {
  const rowRef = useRef<HTMLDivElement>(null);
  const scrollRafRef = useRef<number | null>(null);
  const glideRafRef = useRef<number | null>(null);
  const dragStateRef = useRef({
    active: false,
    startX: 0,
    startScrollLeft: 0,
    lastX: 0,
    lastTime: 0,
    velocity: 0,
    didDrag: false,
  });
  const [isDragging, setIsDragging] = useState(false);
  const [showLeftArrow, setShowLeftArrow] = useState(false);
  const [showRightArrow, setShowRightArrow] = useState(true);

  const stopGlide = useCallback(() => {
    if (glideRafRef.current !== null) {
      window.cancelAnimationFrame(glideRafRef.current);
      glideRafRef.current = null;
    }
  }, []);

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
    if (scrollRafRef.current !== null) return;
    scrollRafRef.current = window.requestAnimationFrame(() => {
      scrollRafRef.current = null;
      updateScrollArrows();
    });
  }, [updateScrollArrows]);

  useEffect(() => {
    updateScrollArrows();
    window.addEventListener('resize', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('resize', handleScroll);
      if (scrollRafRef.current !== null) {
        window.cancelAnimationFrame(scrollRafRef.current);
      }
      stopGlide();
    };
  }, [children, handleScroll, stopGlide, updateScrollArrows]);

  /** Smoothly animate horizontal scroll using rAF locked to display refresh rate (60/120fps). */
  const glideTo = useCallback((targetLeft: number, duration = 420) => {
    const el = rowRef.current;
    if (!el) return;
    stopGlide();

    const maxScroll = el.scrollWidth - el.clientWidth;
    const clampedTarget = Math.max(0, Math.min(maxScroll, targetLeft));
    const startLeft = el.scrollLeft;
    const distance = clampedTarget - startLeft;

    if (Math.abs(distance) < 1) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.scrollLeft = clampedTarget;
      return;
    }

    const startTime = performance.now();
    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.scrollLeft = startLeft + distance * eased;

      if (progress < 1) {
        glideRafRef.current = window.requestAnimationFrame(step);
      } else {
        glideRafRef.current = null;
      }
    };

    glideRafRef.current = window.requestAnimationFrame(step);
  }, [stopGlide]);

  /** Decay mouse-drag velocity smoothly across any refresh rate (60Hz / 120Hz / 144Hz). */
  const startMomentumGlide = useCallback((initialVelocity: number) => {
    const el = rowRef.current;
    if (!el || Math.abs(initialVelocity) < 0.08) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    stopGlide();
    let velocity = initialVelocity;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min(32, now - lastTime);
      lastTime = now;

      el.scrollLeft += velocity * dt;
      velocity *= Math.pow(0.94, dt / 16.667);

      const atEdge = el.scrollLeft <= 0 || el.scrollLeft >= el.scrollWidth - el.clientWidth;
      if (Math.abs(velocity) > 0.04 && !atEdge) {
        glideRafRef.current = window.requestAnimationFrame(step);
      } else {
        glideRafRef.current = null;
      }
    };

    glideRafRef.current = window.requestAnimationFrame(step);
  }, [stopGlide]);

  const scroll = (direction: 'left' | 'right') => {
    const el = rowRef.current;
    if (!el) return;
    const scrollAmount = direction === 'left' ? -(el.clientWidth - 100) : el.clientWidth - 100;
    glideTo(el.scrollLeft + scrollAmount);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Only use custom drag-glide for mouse; let touch/pen use native hardware momentum.
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    const el = rowRef.current;
    if (!el) return;

    stopGlide();
    const now = performance.now();
    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      startScrollLeft: el.scrollLeft,
      lastX: e.clientX,
      lastTime: now,
      velocity: 0,
      didDrag: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    const el = rowRef.current;
    if (!drag.active || !el) return;

    const dx = e.clientX - drag.startX;
    if (!drag.didDrag && Math.abs(dx) > 5) {
      drag.didDrag = true;
      setIsDragging(true);
      el.setPointerCapture(e.pointerId);
    }
    if (!drag.didDrag) return;

    const now = performance.now();
    const dt = Math.max(1, now - drag.lastTime);
    const instantVelocity = (drag.lastX - e.clientX) / dt;
    // Exponential moving average smooths noisy mouse polling into a steady release velocity.
    drag.velocity = drag.velocity * 0.65 + instantVelocity * 0.35;
    drag.lastX = e.clientX;
    drag.lastTime = now;

    el.scrollLeft = drag.startScrollLeft - dx;
  };

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    if (!drag.active) return;
    drag.active = false;

    const el = rowRef.current;
    if (el && el.hasPointerCapture(e.pointerId)) {
      el.releasePointerCapture(e.pointerId);
    }

    if (drag.didDrag) {
      setIsDragging(false);
      // Only coast if the pointer was still moving recently (< 60ms before release).
      if (performance.now() - drag.lastTime < 60) {
        startMomentumGlide(drag.velocity);
      }
      // Reset didDrag after the click event phase completes.
      window.requestAnimationFrame(() => {
        dragStateRef.current.didDrag = false;
      });
    }
  };

  const handleClickCapture = (e: React.MouseEvent<HTMLDivElement>) => {
    if (dragStateRef.current.didDrag) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  const memoizedChildren = React.useMemo(() => {
    return React.Children.map(children, (child) => (
      <div className="shrink-0 w-35 sm:w-40 md:w-45 lg:w-50 2xl:w-64">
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
          onWheel={stopGlide}
          onTouchStart={stopGlide}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onClickCapture={handleClickCapture}
          className={`flex overflow-x-auto overscroll-x-contain will-change-scroll gap-3.5 md:gap-5 2xl:gap-6 px-5 md:px-12 2xl:px-20 pb-5 pt-3 no-scrollbar ${
            isDragging ? 'cursor-grabbing select-none [&>*]:pointer-events-none' : 'md:cursor-grab'
          }`}
        >
          {memoizedChildren}
        </div>

        {/* Right Fade Mask */}
        <div className={`absolute right-0 top-0 bottom-0 w-8 md:w-16 bg-linear-to-l from-bg-primary to-transparent pointer-events-none transition-opacity duration-500 z-10 ${showRightArrow ? 'opacity-100' : 'opacity-0'}`} />
      </div>
    </div>
  );
};
