import React from 'react';

interface LogoProps {
  className?: string;
  showText?: boolean;
}

export const Logo: React.FC<LogoProps> = ({ className = "", showText = true }) => {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {/* Abstract 'F' / Play Icon Logo */}
      <div className="relative flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-br from-accent-red to-red-900 shadow-[0_0_15px_rgba(225,29,72,0.3)] border border-white/20 shrink-0">
        <svg 
          width="16" 
          height="16" 
          viewBox="0 0 24 24" 
          fill="none" 
          xmlns="http://www.w3.org/2000/svg"
          className="text-white drop-shadow-md"
        >
          {/* A sleek abstract F built from geometric shapes */}
          <path 
            d="M7 3H18C18.5523 3 19 3.44772 19 4V7C19 7.55228 18.5523 8 18 8H12V11H16.5C17.0523 11 17.5 11.4477 17.5 12V15C17.5 15.5523 17.0523 16 16.5 16H12V20C12 20.5523 11.5523 21 11 21H8C7.44772 21 7 20.5523 7 20V3Z" 
            fill="currentColor"
          />
        </svg>
      </div>
      
      {showText && (
        <span className="font-outfit font-black text-xl tracking-tight text-white whitespace-nowrap drop-shadow-sm">
          Flic
          <span className="text-accent-red ml-1">Movies</span>
        </span>
      )}
    </div>
  );
};
