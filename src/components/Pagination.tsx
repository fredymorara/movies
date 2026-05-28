'use client';

import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export const Pagination: React.FC<PaginationProps> = ({ currentPage, totalPages, onPageChange }) => {
  // Cap at 500 pages since TMDB limits pagination
  const maxPages = Math.min(totalPages, 500);
  
  if (maxPages <= 1) return null;

  const getPageNumbers = () => {
    const pages = [];
    const maxVisiblePages = 5;
    
    if (maxPages <= maxVisiblePages) {
      for (let i = 1; i <= maxPages; i++) pages.push(i);
    } else {
      if (currentPage <= 3) {
        pages.push(1, 2, 3, 4, '...', maxPages);
      } else if (currentPage >= maxPages - 2) {
        pages.push(1, '...', maxPages - 3, maxPages - 2, maxPages - 1, maxPages);
      } else {
        pages.push(1, '...', currentPage - 1, currentPage, currentPage + 1, '...', maxPages);
      }
    }
    return pages;
  };

  return (
    <div className="flex items-center justify-center space-x-2 my-8">
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className="p-2 rounded-full bg-bg-secondary hover:bg-bg-hover disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        <ChevronLeft className="w-5 h-5 text-white" />
      </button>

      {getPageNumbers().map((page, index) => (
        <React.Fragment key={index}>
          {page === '...' ? (
            <span className="px-2 text-zinc-500">...</span>
          ) : (
            <button
              onClick={() => typeof page === 'number' && onPageChange(page)}
              className={`w-10 h-10 rounded-full flex items-center justify-center font-medium transition-colors
                ${currentPage === page 
                  ? 'bg-accent-red text-white' 
                  : 'bg-bg-secondary text-zinc-300 hover:bg-bg-hover hover:text-white'
                }`}
            >
              {page}
            </button>
          )}
        </React.Fragment>
      ))}

      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === maxPages}
        className="p-2 rounded-full bg-bg-secondary hover:bg-bg-hover disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        <ChevronRight className="w-5 h-5 text-white" />
      </button>
    </div>
  );
};
