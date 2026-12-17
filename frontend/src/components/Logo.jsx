import React from 'react';
import logoImg from '../assets/logo.webp';

export const Logo = ({ size = 'md', className = '' }) => {
  const sizeMap = {
    sm: 'w-8 h-8 rounded-xl',
    md: 'w-10 h-10 sm:w-11 sm:h-11 rounded-2xl',
    lg: 'w-24 h-24 rounded-3xl',
    xl: 'w-32 h-32 rounded-3xl',
  };

  const sizeClass = sizeMap[size] || sizeMap.md;

  return (
    <div
      className={`group relative inline-flex items-center justify-center select-none overflow-hidden shadow-lg border border-white/20 transition-all duration-300 hover:scale-105 hover:-translate-y-0.5 hover:shadow-glow cursor-pointer ${sizeClass} ${className}`}
    >
      <img
        src={logoImg}
        alt="oxro Logo"
        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
      />
      {/* Dynamic light sheen reflection on hover */}
      <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/35 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700 pointer-events-none" />
    </div>
  );
};

export default Logo;
