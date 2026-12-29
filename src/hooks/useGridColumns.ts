'use client';

import { useState, useEffect } from 'react';

interface GridConfig {
  columns: number;
  rows: number;
  pageSize: number;
  isReady: boolean;
}

const DEFAULT_COLUMNS = 6;
const DEFAULT_ROWS = 4;

function getGridMetricsForWidth(): { columns: number; rows: number } {
  if (typeof window === 'undefined') {
    return { columns: DEFAULT_COLUMNS, rows: DEFAULT_ROWS };
  }
  if (window.matchMedia('(min-width: 1536px)').matches) {
    return { columns: 7, rows: 4 }; // 28
  }
  if (window.matchMedia('(min-width: 1024px)').matches) {
    return { columns: 6, rows: 4 }; // 24
  }
  if (window.matchMedia('(min-width: 768px)').matches) {
    return { columns: 4, rows: 5 }; // 20
  }
  if (window.matchMedia('(min-width: 640px)').matches) {
    return { columns: 3, rows: 6 }; // 18
  }
  return { columns: 2, rows: 8 }; // 16
}

/**
 * Computes responsive column count and a row-aligned page size matching the
 * standard media grid: `grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 2xl:grid-cols-7`.
 */
export function useGridColumns(): GridConfig {
  const [config, setConfig] = useState<GridConfig>({
    columns: DEFAULT_COLUMNS,
    rows: DEFAULT_ROWS,
    pageSize: DEFAULT_COLUMNS * DEFAULT_ROWS,
    isReady: false,
  });

  useEffect(() => {
    const queries = [
      '(min-width: 1536px)',
      '(min-width: 1024px)',
      '(min-width: 768px)',
      '(min-width: 640px)',
    ].map((query) => window.matchMedia(query));

    const update = () => {
      const { columns, rows } = getGridMetricsForWidth();
      setConfig((prev) =>
        prev.isReady && prev.columns === columns && prev.rows === rows
          ? prev
          : { columns, rows, pageSize: columns * rows, isReady: true }
      );
    };

    update();
    queries.forEach((mq) => mq.addEventListener('change', update));
    return () => {
      queries.forEach((mq) => mq.removeEventListener('change', update));
    };
  }, []);

  return config;
}
