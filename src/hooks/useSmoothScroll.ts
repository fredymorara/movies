'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';

interface UseSmoothScrollOptions {
  axis: 'x' | 'y';
  refreshKey?: unknown;
}

export function useSmoothScroll<T extends HTMLElement = HTMLDivElement>({
  axis,
  refreshKey,
}: UseSmoothScrollOptions) {
  const containerRef = useRef<T>(null);
  const scrollRafRef = useRef<number | null>(null);
  const glideRafRef = useRef<number | null>(null);
  const dragStateRef = useRef({
    active: false,
    startPos: 0,
    startScroll: 0,
    lastPos: 0,
    lastTime: 0,
    velocity: 0,
    didDrag: false,
  });

  const [isDragging, setIsDragging] = useState(false);
  const [showStart, setShowStart] = useState(false);
  const [showEnd, setShowEnd] = useState(false);

  const stopGlide = useCallback(() => {
    if (glideRafRef.current !== null) {
      window.cancelAnimationFrame(glideRafRef.current);
      glideRafRef.current = null;
    }
  }, []);

  const updateEdges = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;

    const scrollPos = axis === 'x' ? el.scrollLeft : el.scrollTop;
    const clientSize = axis === 'x' ? el.clientWidth : el.clientHeight;
    const scrollSize = axis === 'x' ? el.scrollWidth : el.scrollHeight;

    const nextStart = scrollPos > 1;
    const nextEnd = Math.ceil(scrollPos + clientSize) < scrollSize - 1;

    setShowStart((prev) => (prev !== nextStart ? nextStart : prev));
    setShowEnd((prev) => (prev !== nextEnd ? nextEnd : prev));
  }, [axis]);

  const handleScroll = useCallback(() => {
    if (scrollRafRef.current !== null) return;
    scrollRafRef.current = window.requestAnimationFrame(() => {
      scrollRafRef.current = null;
      updateEdges();
    });
  }, [updateEdges]);

  useEffect(() => {
    const initRaf = window.requestAnimationFrame(() => {
      updateEdges();
    });
    window.addEventListener('resize', handleScroll, { passive: true });
    return () => {
      window.cancelAnimationFrame(initRaf);
      window.removeEventListener('resize', handleScroll);
      if (scrollRafRef.current !== null) {
        window.cancelAnimationFrame(scrollRafRef.current);
        scrollRafRef.current = null;
      }
      stopGlide();
    };
  }, [refreshKey, handleScroll, stopGlide, updateEdges]);

  const glideTo = useCallback(
    (target: number, duration = 420) => {
      const el = containerRef.current;
      if (!el) return;
      stopGlide();

      const clientSize = axis === 'x' ? el.clientWidth : el.clientHeight;
      const scrollSize = axis === 'x' ? el.scrollWidth : el.scrollHeight;
      const maxScroll = Math.max(0, scrollSize - clientSize);
      const clampedTarget = Math.max(0, Math.min(maxScroll, target));
      const startPos = axis === 'x' ? el.scrollLeft : el.scrollTop;
      const distance = clampedTarget - startPos;

      if (Math.abs(distance) < 1) return;

      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        if (axis === 'x') {
          el.scrollLeft = clampedTarget;
        } else {
          el.scrollTop = clampedTarget;
        }
        return;
      }

      const startTime = performance.now();
      const step = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        const nextPos = startPos + distance * eased;

        if (axis === 'x') {
          el.scrollLeft = nextPos;
        } else {
          el.scrollTop = nextPos;
        }

        if (progress < 1) {
          glideRafRef.current = window.requestAnimationFrame(step);
        } else {
          glideRafRef.current = null;
        }
      };

      glideRafRef.current = window.requestAnimationFrame(step);
    },
    [axis, stopGlide]
  );

  const scrollByAmount = useCallback(
    (delta: number, duration = 420) => {
      const el = containerRef.current;
      if (!el) return;
      const current = axis === 'x' ? el.scrollLeft : el.scrollTop;
      glideTo(current + delta, duration);
    },
    [axis, glideTo]
  );

  const startMomentumGlide = useCallback(
    (initialVelocity: number) => {
      const el = containerRef.current;
      if (!el || Math.abs(initialVelocity) < 0.08) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      stopGlide();
      let velocity = initialVelocity;
      let lastTime = performance.now();

      const step = (now: number) => {
        const dt = Math.min(32, now - lastTime);
        lastTime = now;

        if (axis === 'x') {
          el.scrollLeft += velocity * dt;
        } else {
          el.scrollTop += velocity * dt;
        }
        velocity *= Math.pow(0.94, dt / 16.667);

        const pos = axis === 'x' ? el.scrollLeft : el.scrollTop;
        const clientSize = axis === 'x' ? el.clientWidth : el.clientHeight;
        const scrollSize = axis === 'x' ? el.scrollWidth : el.scrollHeight;
        const atEdge = pos <= 0 || pos >= scrollSize - clientSize;

        if (Math.abs(velocity) > 0.04 && !atEdge) {
          glideRafRef.current = window.requestAnimationFrame(step);
        } else {
          glideRafRef.current = null;
        }
      };

      glideRafRef.current = window.requestAnimationFrame(step);
    },
    [axis, stopGlide]
  );

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<T>) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      const el = containerRef.current;
      if (!el) return;

      stopGlide();
      const pointerPos = axis === 'x' ? e.clientX : e.clientY;
      const currentScroll = axis === 'x' ? el.scrollLeft : el.scrollTop;
      const now = performance.now();

      dragStateRef.current = {
        active: true,
        startPos: pointerPos,
        startScroll: currentScroll,
        lastPos: pointerPos,
        lastTime: now,
        velocity: 0,
        didDrag: false,
      };
    },
    [axis, stopGlide]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<T>) => {
      const drag = dragStateRef.current;
      const el = containerRef.current;
      if (!drag.active || !el) return;

      const pointerPos = axis === 'x' ? e.clientX : e.clientY;
      const delta = pointerPos - drag.startPos;

      if (!drag.didDrag && Math.abs(delta) > 5) {
        drag.didDrag = true;
        setIsDragging(true);
        el.setPointerCapture(e.pointerId);
      }
      if (!drag.didDrag) return;

      const now = performance.now();
      const dt = Math.max(1, now - drag.lastTime);
      const instantVelocity = (drag.lastPos - pointerPos) / dt;
      drag.velocity = drag.velocity * 0.65 + instantVelocity * 0.35;
      drag.lastPos = pointerPos;
      drag.lastTime = now;

      if (axis === 'x') {
        el.scrollLeft = drag.startScroll - delta;
      } else {
        el.scrollTop = drag.startScroll - delta;
      }
    },
    [axis]
  );

  const endDrag = useCallback(
    (e: React.PointerEvent<T>) => {
      const drag = dragStateRef.current;
      if (!drag.active) return;
      drag.active = false;

      const el = containerRef.current;
      if (el && el.hasPointerCapture(e.pointerId)) {
        el.releasePointerCapture(e.pointerId);
      }

      if (drag.didDrag) {
        setIsDragging(false);
        if (performance.now() - drag.lastTime < 60) {
          startMomentumGlide(drag.velocity);
        }
        window.requestAnimationFrame(() => {
          dragStateRef.current.didDrag = false;
        });
      }
    },
    [startMomentumGlide]
  );

  const handleClickCapture = useCallback((e: React.MouseEvent<T>) => {
    if (dragStateRef.current.didDrag) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, []);

  return {
    containerRef,
    isDragging,
    showStart,
    showEnd,
    stopGlide,
    glideTo,
    scrollByAmount,
    scrollProps: {
      onScroll: handleScroll,
      onWheel: stopGlide,
      onTouchStart: stopGlide,
      onPointerDown: handlePointerDown,
      onPointerMove: handlePointerMove,
      onPointerUp: endDrag,
      onPointerCancel: endDrag,
      onClickCapture: handleClickCapture,
    },
  };
}
