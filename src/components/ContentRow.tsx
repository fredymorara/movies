'use client';

import React, { useRef, useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export type ContentRowVariant = 'poster' | 'landscape' | 'ranked' | 'tile';

interface ContentRowProps {
  title: string;
  children: React.ReactNode;
  variant?: ContentRowVariant;
  href?: string;
}

const ITEM_WIDTH_BY_VARIANT: Record<ContentRowVariant, string> = {
  poster: 'shrink-0 w-[37vw] sm:w-40 md:w-44 lg:w-48 2xl:w-56',
  landscape: 'shrink-0 w-[72vw] sm:w-72 md:w-80 lg:w-[21rem] 2xl:w-[25rem]',
  ranked: 'shrink-0 w-[72vw] sm:w-72 md:w-80 lg:w-[21rem] 2xl:w-[25rem]',
  tile: 'shrink-0 w-[68vw] sm:w-64 md:w-72 lg:w-80 2xl:w-96',
};

export const ContentRow: React.FC<ContentRowProps> = ({
  title,
  children,
  variant = 'poster',
  href,
}) => {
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

  const itemWidthClass = ITEM_WIDTH_BY_VARIANT[variant];

  const memoizedChildren = React.useMemo(() => {
    return React.Children.map(children, (child) => (
      <div className={`${itemWidthClass} snap-start md:snap-align-none`}>
        {child}
      </div>
    ));
  }, [children, itemWidthClass]);

  const titleContent = (
    <h2 className="inline-flex items-center gap-2.5 text-lg md:text-xl 2xl:text-2xl font-outfit font-bold text-white tracking-[-0.02em] leading-none">
      <span className="h-5 w-1 rounded-full bg-accent-red shadow-[0_0_12px_rgba(225,29,72,0.65)]" aria-hidden="true" />
      <span>{title}</span>
      {href && (
        <ChevronRight
          size={18}
          className="text-zinc-400 transition-transform duration-200 group-hover/title:translate-x-1 group-hover/title:text-white"
          aria-hidden="true"
        />
      )}
    </h2>
  );

  return (
    <section className="py-1 md:py-1.5 group/row relative [content-visibility:auto] [contain-intrinsic-size:auto_280px]">
      <div className="flex items-center justify-between mb-2.5 px-4 sm:px-6 md:px-10 lg:px-12 2xl:px-20">
        {href ? (
          <Link
            href={href}
            className="group/title inline-flex items-center rounded-md"
          >
            {titleContent}
          </Link>
        ) : (
          titleContent
        )}
      </div>

      <div className="relative">
        {/* Desktop Hover Edge Buttons */}
        <button
          type="button"
          onClick={() => scroll('left')}
          disabled={!showLeftArrow}
          aria-label={`Scroll ${title} left`}
          className={`hidden md:flex absolute left-3 lg:left-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full items-center justify-center glass-acrylic text-white transition-[opacity,transform,border-color,color] duration-200 ease-spring active:scale-95 ${
            showLeftArrow
              ? 'opacity-0 group-hover/row:opacity-100 focus-visible:opacity-100 hover:border-accent-red/50 hover:text-accent-red-light cursor-pointer'
              : 'opacity-0 pointer-events-none'
          }`}
        >
          <ChevronLeft size={20} className="pr-0.5" />
        </button>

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
          className={`flex overflow-x-auto overscroll-x-contain snap-x snap-proximity md:snap-none gap-2.5 sm:gap-3.5 md:gap-4 2xl:gap-5 px-4 sm:px-6 md:px-10 lg:px-12 2xl:px-20 pb-3 pt-1.5 md:pb-4 md:pt-2 no-scrollbar ${
            isDragging ? 'cursor-grabbing select-none [&>*]:pointer-events-none' : 'md:cursor-grab'
          }`}
        >
          {memoizedChildren}
        </div>

        <button
          type="button"
          onClick={() => scroll('right')}
          disabled={!showRightArrow}
          aria-label={`Scroll ${title} right`}
          className={`hidden md:flex absolute right-3 lg:right-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full items-center justify-center glass-acrylic text-white transition-[opacity,transform,border-color,color] duration-200 ease-spring active:scale-95 ${
            showRightArrow
              ? 'opacity-0 group-hover/row:opacity-100 focus-visible:opacity-100 hover:border-accent-red/50 hover:text-accent-red-light cursor-pointer'
              : 'opacity-0 pointer-events-none'
          }`}
        >
          <ChevronRight size={20} className="pl-0.5" />
        </button>
      </div>
    </section>
  );
};
