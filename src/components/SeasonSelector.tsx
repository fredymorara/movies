'use client';

import React from 'react';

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
  // Filter out specials (season 0) by default unless it's the only season
  const validSeasons = seasons.filter(s => s.season_number > 0 || seasons.length === 1);

  if (validSeasons.length === 0) return null;

  return (
    <div className="py-4 border-b border-border">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="flex overflow-x-auto no-scrollbar gap-2">
          {validSeasons.map((season) => (
            <button
              key={season.id}
              onClick={() => onSelectSeason(season.season_number)}
              className={`flex-shrink-0 px-6 py-3 rounded-full font-medium transition-colors text-sm whitespace-nowrap border
                ${selectedSeason === season.season_number
                  ? 'bg-accent-red text-white border-accent-red glow-red'
                  : 'bg-bg-secondary text-zinc-300 border-border hover:bg-bg-tertiary hover:border-zinc-500 hover:text-white'
                }`}
            >
              {season.name} <span className="ml-2 opacity-70">({season.episode_count})</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
