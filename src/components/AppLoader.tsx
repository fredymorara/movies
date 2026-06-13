'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence, Variants } from 'framer-motion';

const FlicWord = "Flic".split("").map((l, i) => ({ letter: l, id: `f-${i}` }));
const MoviesWord = "Movies".split("").map((l, i) => ({ letter: l, id: `m-${i}` }));

export const AppLoader = () => {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Cinematic initial load sequence
    const timer = setTimeout(() => {
      setLoading(false);
    }, 3000);
    return () => clearTimeout(timer);
  }, []);

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08,
        delayChildren: 0.4,
      }
    }
  };

  const letterVariants: Variants = {
    hidden: { opacity: 0, y: 40, rotateX: -90 },
    visible: { 
      opacity: 1, 
      y: 0, 
      rotateX: 0,
      transition: {
        type: "spring",
        damping: 12,
        stiffness: 100
      }
    }
  };

  return (
    <AnimatePresence>
      {loading && (
        <motion.div
          key="app-loader"
          initial={{ opacity: 1 }}
          exit={{ 
            opacity: 0, 
            scale: 1.1, 
            filter: 'blur(20px)',
            transition: { duration: 0.8, ease: [0.76, 0, 0.24, 1] } 
          }}
          className="fixed inset-0 z-100 flex flex-col items-center justify-center bg-[#050505] overflow-hidden"
        >
          {/* Animated Background Glow */}
          <motion.div 
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: [0, 1.5, 1.2], opacity: [0, 0.15, 0] }}
            transition={{ duration: 2.5, ease: "easeInOut" }}
            className="absolute w-[600px] md:w-[800px] h-[600px] md:h-[800px] bg-accent-red/30 rounded-full blur-[120px] pointer-events-none"
          />

          <div className="flex flex-col items-center z-10 perspective-1000">
            {/* The abstract F Logo animated */}
            <motion.div 
              initial={{ scale: 0, rotate: -180, opacity: 0 }}
              animate={{ scale: 1, rotate: 0, opacity: 1 }}
              transition={{ duration: 1.2, type: "spring", bounce: 0.4 }}
              className="relative flex items-center justify-center w-20 h-20 md:w-24 md:h-24 rounded-full bg-linear-to-br from-accent-red to-red-900 shadow-[0_0_40px_rgba(239,68,68,0.5)] border border-white/20 mb-10"
            >
              <svg 
                width="40" 
                height="40" 
                viewBox="0 0 24 24" 
                fill="none" 
                xmlns="http://www.w3.org/2000/svg"
                className="text-white drop-shadow-md w-10 h-10 md:w-12 md:h-12"
              >
                <motion.path 
                  initial={{ pathLength: 0, fillOpacity: 0 }}
                  animate={{ pathLength: 1, fillOpacity: 1 }}
                  transition={{ 
                    pathLength: { duration: 1.5, ease: "easeInOut", delay: 0.5 },
                    fillOpacity: { duration: 1, ease: "easeIn", delay: 1.2 }
                  }}
                  d="M7 3H18C18.5523 3 19 3.44772 19 4V7C19 7.55228 18.5523 8 18 8H12V11H16.5C17.0523 11 17.5 11.4477 17.5 12V15C17.5 15.5523 17.0523 16 16.5 16H12V20C12 20.5523 11.5523 21 11 21H8C7.44772 21 7 20.5523 7 20V3Z" 
                  fill="currentColor"
                  stroke="currentColor"
                  strokeWidth="0.5"
                />
              </svg>
              
              {/* Expanding Rings */}
              <motion.div 
                initial={{ scale: 1, opacity: 0.5 }}
                animate={{ scale: 2.5, opacity: 0 }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeOut", delay: 0.5 }}
                className="absolute inset-0 rounded-full border-2 border-accent-red/50"
              />
            </motion.div>

            {/* Staggered Text Reveal */}
            <motion.div 
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="flex items-center gap-3 md:gap-5 text-5xl md:text-7xl lg:text-[5.5rem] font-outfit font-black tracking-tighter"
            >
              <div className="flex text-white drop-shadow-[0_0_15px_rgba(255,255,255,0.2)]">
                {FlicWord.map((item) => (
                  <motion.span key={item.id} variants={letterVariants} className="inline-block" style={{ transformStyle: 'preserve-3d' }}>
                    {item.letter}
                  </motion.span>
                ))}
              </div>
              <div className="flex text-accent-red drop-shadow-[0_0_15px_rgba(239,68,68,0.4)]">
                {MoviesWord.map((item) => (
                  <motion.span key={item.id} variants={letterVariants} className="inline-block" style={{ transformStyle: 'preserve-3d' }}>
                    {item.letter}
                  </motion.span>
                ))}
              </div>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
