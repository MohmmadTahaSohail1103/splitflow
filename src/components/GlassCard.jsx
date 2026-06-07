import React from 'react';
import { motion } from 'framer-motion';

export const GlassCard = ({
  children,
  className = '',
  animate = false,
  hoverScale = false,
  onClick
}) => {
  const baseClasses = 'glass-card border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.02)] backdrop-blur-md shadow-2xl p-6 transition-all duration-300';
  
  if (animate) {
    return (
      <motion.div
        onClick={onClick}
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -15 }}
        whileHover={hoverScale ? { scale: 1.02, translateY: -4 } : undefined}
        className={`${baseClasses} ${onClick ? 'cursor-pointer' : ''} ${className}`}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <div
      onClick={onClick}
      className={`${baseClasses} ${onClick ? 'cursor-pointer hover:translate-y-[-4px]' : ''} ${className}`}
    >
      {children}
    </div>
  );
};
