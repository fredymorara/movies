import React, { useRef, useState, useEffect, useMemo, useCallback } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface SeasonSelectorProps {
  seasons: {
    id: number;
    name: string;
    season_number: number;
    episode_count: number;
    air_date: string | null;
    poster_path: string | null;
  }[];
  selectedSeason: number;
  onSelectSeason: (num: number) => void;
}

export const SeasonSelector: React.FC<SeasonSelectorProps> = ({
  seasons,
  selectedSeason,
  onSelectSeason,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [showLeft, setShowLeft] = useState(false);
  const [showRight, setShowRight] = useState(false);

  // Filter out specials (season 0) by default unless it's the only season
  const validSeasons = useMemo(
    () => seasons.filter(s => s.season_number > 0 || seasons.length === 1),
    [seasons],
  );

  const handleScroll = useCallback(() => {
    if (scrollContainerRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
      setShowLeft(scrollLeft > 0);
      setShowRight(scrollLeft < scrollWidth - clientWidth - 1); // -1 for sub-pixel rounding
    }
  }, []);

  useEffect(() => {
    handleScroll();
    window.addEventListener('resize', handleScroll);
    return () => window.removeEventListener('resize', handleScroll);
  }, [handleScroll, validSeasons]);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const scrollAmount = 200;
      scrollContainerRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  if (validSeasons.length === 0) return null;

  return (
    <div className="relative w-full group">
      {/* Left Scroll Indicator & Button */}
      {showLeft && (
        <div className="absolute left-0 top-0 bottom-0 w-16 bg-linear-to-r from-bg-primary via-bg-primary/80 to-transparent z-10 flex items-center justify-start pointer-events-none">
          <button 
            onClick={() => scroll('left')}
            aria-label="Scroll left"
            className="w-8 h-8 rounded-full bg-bg-tertiary border border-white/10 text-white flex items-center justify-center pointer-events-auto hover:bg-white/20 transition-colors shadow-lg"
          >
            <ChevronLeft size={16} />
          </button>
        </div>
      )}

      {/* Horizontally Scrolling List */}
      <div 
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="flex overflow-x-auto no-scrollbar gap-2 pb-2 relative scroll-smooth"
      >
        {validSeasons.map((season) => (
          <button
            key={season.id}
            type="button"
            aria-pressed={selectedSeason === season.season_number}
            onClick={() => onSelectSeason(season.season_number)}
            className={`shrink-0 rounded-full border px-5 py-2.5 text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-red
              ${selectedSeason === season.season_number
                ? 'bg-accent-red text-white border-accent-red glow-red'
                : 'bg-white/5 text-zinc-300 border-white/10 hover:bg-white/10 hover:border-zinc-500 hover:text-white'
              }`}
          >
            Sn {season.season_number} <span className="ml-2 opacity-70">({season.episode_count})</span>
          </button>
        ))}
      </div>

      {/* Right Scroll Indicator & Button */}
      {showRight && (
        <div className="absolute right-0 top-0 bottom-0 w-16 bg-linear-to-l from-bg-primary via-bg-primary/80 to-transparent z-10 flex items-center justify-end pointer-events-none">
          <button 
            onClick={() => scroll('right')}
            aria-label="Scroll right"
            className="w-8 h-8 rounded-full bg-bg-tertiary border border-white/10 text-white flex items-center justify-center pointer-events-auto hover:bg-white/20 transition-colors shadow-lg"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      )}
    </div>
  );
};
