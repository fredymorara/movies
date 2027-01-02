import React from 'react';

interface RatingBadgeProps {
  rating: number;
  size?: 'sm' | 'md' | 'lg';
  showRing?: boolean;
}

export const RatingBadge: React.FC<RatingBadgeProps> = ({ rating, size = 'sm', showRing = false }) => {
  const formattedRating = rating ? rating.toFixed(1) : 'NR';
  const numRating = rating || 0;
  
  let colorClass = 'text-accent-red';
  let strokeColor = '#EF4444';
  let bgClass = 'bg-accent-red/20';
  
  if (numRating >= 7) {
    colorClass = 'text-accent-green';
    strokeColor = '#10B981';
    bgClass = 'bg-accent-green/20';
  } else if (numRating >= 5) {
    colorClass = 'text-yellow-500';
    strokeColor = '#EAB308';
    bgClass = 'bg-yellow-500/20';
  }

  const sizeClasses = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-12 h-12 text-sm',
    lg: 'w-16 h-16 text-lg',
  };

  if (!showRing) {
    return (
      <div className={`flex items-center justify-center rounded px-2 py-1 font-bold ${bgClass} ${colorClass} ${size === 'sm' ? 'text-xs' : size === 'md' ? 'text-sm' : 'text-base'}`}>
        {formattedRating}
      </div>
    );
  }

  const radius = size === 'sm' ? 14 : size === 'md' ? 20 : 28;
  const strokeWidth = size === 'sm' ? 2 : size === 'md' ? 3 : 4;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (numRating / 10) * circumference;

  return (
    <div className={`relative flex items-center justify-center rounded-full bg-bg-primary/92 ${sizeClasses[size]}`}>
      <svg className="absolute inset-0 w-full h-full transform -rotate-90">
        <circle
          cx="50%"
          cy="50%"
          r={radius}
          fill="none"
          stroke="#27272A"
          strokeWidth={strokeWidth}
        />
        <circle
          cx="50%"
          cy="50%"
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          className="transition-[stroke-dashoffset] duration-1000 ease-out"
        />
      </svg>
      <span className={`font-bold ${colorClass}`}>
        {formattedRating}
      </span>
    </div>
  );
};
