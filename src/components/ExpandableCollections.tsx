'use client';

import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

interface ExpandableCollectionsProps {
  collectionLabels?: string[];
  children: React.ReactNode;
}

export const ExpandableCollections: React.FC<ExpandableCollectionsProps> = ({
  collectionLabels = [],
  children,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const subtitle =
    collectionLabels.length > 0
      ? collectionLabels.join(' · ')
      : 'Comedy, crime, animation, documentaries, box office and classics';

  return (
    <section className="relative z-10 pb-10 md:pb-12">
      <div className="px-4 sm:px-6 md:px-10 lg:px-12 2xl:px-20">
        <button
          type="button"
          aria-expanded={isExpanded}
          aria-controls="more-collections"
          onClick={() => setIsExpanded((expanded) => !expanded)}
          className="flex w-full items-center justify-between gap-4 rounded-2xl glass-acrylic px-5 py-4 text-left transition-all duration-200 ease-spring hover:border-white/20 hover:bg-white/[0.06] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-red-light"
        >
          <span className="flex flex-col gap-1 min-w-0">
            <span className="font-outfit text-sm font-semibold text-white md:text-base">
              {isExpanded ? 'Show fewer collections' : 'Explore more collections'}
            </span>
            <span className="text-xs text-zinc-400 md:text-sm truncate">
              {subtitle}
            </span>
          </span>
          <ChevronDown
            size={20}
            className={`shrink-0 text-zinc-400 transition-transform duration-200 ${
              isExpanded ? 'rotate-180 text-white' : ''
            }`}
            aria-hidden="true"
          />
        </button>
      </div>

      {isExpanded && (
        <div id="more-collections" className="mt-6 md:mt-8 animate-fade-in">
          {children}
        </div>
      )}
    </section>
  );
};
