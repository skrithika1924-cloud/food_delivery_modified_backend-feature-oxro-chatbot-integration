import React from 'react';

/**
 * Elegant animated floating food background for the home page.
 * Uses 100% clean SVG vector line-art (NO emojis).
 * Runs on a pure white background with subtle, organic floating micro-animations.
 */
export const FoodBackgroundAnimation = () => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none"
    >
      {/* 1. Burger (Top Left) */}
      <div className="absolute top-[5%] left-[3%] w-14 h-14 text-blue-400/25 animate-float-slow">
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-full h-full">
          {/* Top Bun */}
          <path d="M12 28 C12 16, 52 16, 52 28 Z" fill="currentColor" fillOpacity="0.08" />
          {/* Sesame seeds */}
          <circle cx="24" cy="21" r="1" fill="currentColor" />
          <circle cx="32" cy="19" r="1" fill="currentColor" />
          <circle cx="40" cy="22" r="1" fill="currentColor" />
          {/* Lettuce */}
          <path d="M10 32 Q16 29 22 32 T34 32 T46 32 T54 32" strokeWidth="2.2" />
          {/* Cheese */}
          <path d="M14 36 L48 36 L44 42 Z" fill="currentColor" fillOpacity="0.12" />
          {/* Patty */}
          <rect x="12" y="38" width="40" height="6" rx="3" fill="currentColor" fillOpacity="0.1" />
          {/* Bottom Bun */}
          <path d="M14 46 C14 52, 50 52, 50 46 Z" fill="currentColor" fillOpacity="0.08" />
        </svg>
      </div>

      {/* 2. Pizza Slice (Top Right) */}
      <div className="absolute top-[8%] right-[4%] w-14 h-14 text-amber-500/25 animate-float-drift">
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-full h-full">
          {/* Crust */}
          <path d="M18 14 Q32 10 46 14" strokeWidth="3.5" />
          {/* Slice Body */}
          <path d="M18 14 L32 54 L46 14 Z" fill="currentColor" fillOpacity="0.08" />
          {/* Pepperoni dots */}
          <circle cx="32" cy="26" r="3" fill="currentColor" fillOpacity="0.2" />
          <circle cx="26" cy="38" r="2.5" fill="currentColor" fillOpacity="0.2" />
          <circle cx="38" cy="34" r="2.5" fill="currentColor" fillOpacity="0.2" />
          {/* Cheese drip */}
          <path d="M28 42 Q30 46 32 44" strokeWidth="1.8" />
        </svg>
      </div>

      {/* 3. Steaming Noodles / Ramen Bowl (Mid Left - near Categories) */}
      <div className="absolute top-[22%] left-[4%] w-16 h-16 text-rose-400/25 animate-float-reverse">
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-full h-full">
          {/* Steam wisps */}
          <path d="M24 16 Q26 10 24 6" strokeWidth="1.8" />
          <path d="M32 14 Q34 8 32 4" strokeWidth="1.8" />
          <path d="M40 16 Q42 10 40 6" strokeWidth="1.8" />
          {/* Chopsticks */}
          <line x1="16" y1="20" x2="52" y2="14" strokeWidth="2" />
          {/* Bowl */}
          <path d="M14 28 C14 46, 50 46, 50 28 Z" fill="currentColor" fillOpacity="0.08" />
          {/* Bowl Rim */}
          <ellipse cx="32" cy="28" rx="18" ry="3.5" />
          {/* Bowl Base */}
          <line x1="26" y1="48" x2="38" y2="48" strokeWidth="3" />
        </svg>
      </div>

      {/* 4. Refreshing Drink / Boba Cup with Straw (Mid Right) */}
      <div className="absolute top-[26%] right-[3%] w-14 h-14 text-emerald-500/20 animate-float-slow">
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-full h-full">
          {/* Straw */}
          <line x1="38" y1="6" x2="28" y2="46" strokeWidth="2.5" />
          {/* Lid */}
          <path d="M18 20 Q32 16 46 20" strokeWidth="3" />
          {/* Cup Body */}
          <path d="M20 20 L24 54 Q32 56 40 54 L44 20 Z" fill="currentColor" fillOpacity="0.08" />
          {/* Boba pearls */}
          <circle cx="28" cy="46" r="2.2" fill="currentColor" fillOpacity="0.3" />
          <circle cx="35" cy="48" r="2.2" fill="currentColor" fillOpacity="0.3" />
          <circle cx="32" cy="42" r="2" fill="currentColor" fillOpacity="0.3" />
        </svg>
      </div>

      {/* 5. Cloche / Chef Serving Platter (Center - Subtle Floating) */}
      <div className="absolute top-[38%] left-[2%] w-16 h-16 text-blue-400/20 animate-float-drift">
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-full h-full">
          {/* Handle */}
          <circle cx="32" cy="20" r="3" fill="currentColor" fillOpacity="0.15" />
          {/* Dome */}
          <path d="M14 42 C14 26, 50 26, 50 42 Z" fill="currentColor" fillOpacity="0.08" />
          {/* Platter base */}
          <line x1="10" y1="46" x2="54" y2="46" strokeWidth="3.5" />
        </svg>
      </div>

      {/* 6. Traditional Dum Biryani Pot / Handi (Right Mid) */}
      <div className="absolute top-[42%] right-[5%] w-16 h-16 text-amber-500/25 animate-float-slow">
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-full h-full">
          {/* Steam */}
          <path d="M30 14 Q32 8 30 5" strokeWidth="1.8" />
          <path d="M36 12 Q38 6 36 3" strokeWidth="1.8" />
          {/* Pot Lid */}
          <path d="M22 24 Q32 20 42 24" strokeWidth="3" />
          <circle cx="32" cy="18" r="2.5" fill="currentColor" />
          {/* Pot Belly */}
          <path d="M18 26 C12 34, 14 50, 32 50 C50 50, 52 34, 46 26 Z" fill="currentColor" fillOpacity="0.08" />
          {/* Handles */}
          <path d="M16 32 C12 32, 12 38, 16 38" />
          <path d="M48 32 C52 32, 52 38, 48 38" />
        </svg>
      </div>

      {/* 7. Coffee / Tea Cup with Saucer (Food Section Left) */}
      <div className="absolute top-[56%] left-[4%] w-14 h-14 text-blue-400/25 animate-float-reverse">
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-full h-full">
          {/* Steam */}
          <path d="M26 18 Q28 12 26 8" strokeWidth="1.8" />
          <path d="M34 16 Q36 10 34 6" strokeWidth="1.8" />
          {/* Cup */}
          <path d="M18 24 L20 44 C20 48, 42 48, 42 44 L44 24 Z" fill="currentColor" fillOpacity="0.08" />
          {/* Handle */}
          <path d="M44 28 C50 28, 50 38, 44 38" strokeWidth="2.2" />
          {/* Saucer */}
          <line x1="14" y1="52" x2="48" y2="52" strokeWidth="3" />
        </svg>
      </div>

      {/* 8. Croissant / Flaky Bakery Pastry (Food Section Right) */}
      <div className="absolute top-[60%] right-[3%] w-14 h-14 text-amber-500/25 animate-float-drift">
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-full h-full">
          <path
            d="M14 44 C12 32, 22 20, 32 20 C42 20, 52 32, 50 44 C42 40, 40 32, 32 32 C24 32, 22 40, 14 44 Z"
            fill="currentColor"
            fillOpacity="0.08"
          />
          {/* Pastry fold lines */}
          <path d="M24 24 Q30 32 24 40" strokeWidth="2" />
          <path d="M40 24 Q34 32 40 40" strokeWidth="2" />
        </svg>
      </div>

      {/* 9. Minimalist Taco / Wrap (Dineout Section Left) */}
      <div className="absolute top-[75%] left-[3%] w-14 h-14 text-blue-400/20 animate-float-slow">
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-full h-full">
          {/* Taco Shell */}
          <path d="M12 42 C12 24, 52 24, 52 42 Z" fill="currentColor" fillOpacity="0.08" />
          {/* Shell crease */}
          <line x1="12" y1="42" x2="52" y2="42" strokeWidth="3" />
          {/* Fillings */}
          <circle cx="26" cy="30" r="2.5" fill="currentColor" fillOpacity="0.2" />
          <circle cx="36" cy="28" r="2.5" fill="currentColor" fillOpacity="0.2" />
          <path d="M20 34 Q24 28 28 34" strokeWidth="1.8" />
          <path d="M34 34 Q38 28 42 34" strokeWidth="1.8" />
        </svg>
      </div>

      {/* 10. Crossed Chef Cutlery / Fork & Spoon (Dineout Section Right) */}
      <div className="absolute top-[80%] right-[4%] w-14 h-14 text-rose-400/20 animate-float-reverse">
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-full h-full">
          {/* Fork */}
          <path d="M16 16 L22 28 L38 52" strokeWidth="2.2" />
          <line x1="14" y1="18" x2="20" y2="24" strokeWidth="1.8" />
          <line x1="18" y1="14" x2="24" y2="20" strokeWidth="1.8" />
          {/* Spoon */}
          <ellipse cx="46" cy="18" rx="6" ry="8" transform="rotate(30 46 18)" fill="currentColor" fillOpacity="0.08" />
          <line x1="42" y1="24" x2="26" y2="52" strokeWidth="2.2" />
        </svg>
      </div>

      {/* 11. Glazed Sprinkled Donut (Lower Bottom Center Left) */}
      <div className="absolute top-[90%] left-[8%] w-12 h-12 text-amber-500/20 animate-float-drift">
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-full h-full">
          {/* Outer ring */}
          <circle cx="32" cy="32" r="20" fill="currentColor" fillOpacity="0.06" />
          {/* Inner hole */}
          <circle cx="32" cy="32" r="8" fill="#FFFFFF" />
          {/* Sprinkles */}
          <line x1="24" y1="20" x2="28" y2="22" strokeWidth="2" />
          <line x1="38" y1="22" x2="42" y2="20" strokeWidth="2" />
          <line x1="22" y1="36" x2="24" y2="40" strokeWidth="2" />
          <line x1="38" y1="38" x2="42" y2="36" strokeWidth="2" />
        </svg>
      </div>

      {/* 12. Soft Swirl Ice Cream Cone (Lower Bottom Center Right) */}
      <div className="absolute top-[92%] right-[8%] w-12 h-12 text-blue-400/20 animate-float-slow">
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-full h-full">
          {/* Ice Cream Swirl */}
          <circle cx="32" cy="22" r="10" fill="currentColor" fillOpacity="0.08" />
          <circle cx="32" cy="14" r="3" fill="currentColor" fillOpacity="0.15" />
          {/* Cone */}
          <path d="M22 28 L32 54 L42 28 Z" fill="currentColor" fillOpacity="0.06" />
          {/* Waffle pattern */}
          <line x1="26" y1="34" x2="38" y2="42" strokeWidth="1.5" />
          <line x1="38" y1="34" x2="26" y2="42" strokeWidth="1.5" />
        </svg>
      </div>

      {/* Subtle organic light gradient orbs for depth on white background */}
      <div className="absolute top-[15%] left-[25%] w-[420px] h-[420px] rounded-full bg-gradient-to-tr from-blue-100/35 to-amber-100/25 blur-3xl" />
      <div className="absolute top-[55%] right-[20%] w-[480px] h-[480px] rounded-full bg-gradient-to-bl from-rose-100/30 to-blue-100/25 blur-3xl" />
      <div className="absolute top-[85%] left-[30%] w-[380px] h-[380px] rounded-full bg-gradient-to-br from-amber-100/30 to-yellow-100/20 blur-3xl" />
    </div>
  );
};

export default FoodBackgroundAnimation;
