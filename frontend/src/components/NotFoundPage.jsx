import React, { useEffect } from 'react';

/**
 * NotFoundPage - 100% Pure React + Vector SVG & CSS
 * Faithfully matches the user's design reference with zero external image files.
 * Elegant, responsive, high-definition vector graphics.
 */
export const NotFoundPage = ({ onGoHome, onBack }) => {
  // Scroll to top on mount
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else if (window.history.length > 1) {
      window.history.back();
    } else if (onGoHome) {
      onGoHome();
    }
  };

  return (
    <main
      className="min-h-screen w-full bg-[#FFF0F2] bg-[radial-gradient(ellipse_at_top_right,rgba(255,225,230,0.8)_0%,rgba(255,240,242,0.95)_50%,rgba(255,235,238,0.7)_100%)] flex flex-col justify-between relative overflow-hidden select-none"
      role="main"
      aria-labelledby="not-found-heading"
    >
      {/* ===================== FLOATING AMBIENT DOODLES (TOP LEFT) ===================== */}
      <div className="absolute top-4 left-4 sm:top-8 sm:left-10 pointer-events-none z-0 opacity-80" aria-hidden="true">
        {/* Paper Airplane (Folded origami vector) */}
        <div className="transform -rotate-12 animate-[floatSlow_6s_ease-in-out_infinite] origin-bottom-left">
          <svg className="w-12 h-12 sm:w-16 sm:h-16 text-rose-300 drop-shadow-sm" viewBox="0 0 64 64" fill="none">
            <path
              d="M8 32 L56 12 L38 52 L28 36 Z"
              fill="rgba(255, 255, 255, 0.75)"
              stroke="#F472B6"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path
              d="M56 12 L28 36"
              stroke="#F472B6"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M28 36 L24 46 L34 40"
              fill="#FBCFE8"
              stroke="#F472B6"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        {/* Playful Pink Sparkle & Question Mark */}
        <div className="ml-8 -mt-2 flex items-center gap-1.5 animate-pulse" style={{ animationDuration: '3.5s' }}>
          <span className="text-xl sm:text-2xl font-black text-[#E11D48] select-none">?</span>
          <svg className="w-4 h-4 text-[#FB7185] fill-current" viewBox="0 0 24 24">
            <path d="M12 0 L14.5 9.5 L24 12 L14.5 14.5 L12 24 L9.5 14.5 L0 12 L9.5 9.5 Z" />
          </svg>
          <div className="w-1.5 h-1.5 rounded-full bg-[#FB7185]" />
        </div>
      </div>

      {/* Subtle Top Brand Header */}
      <header className="w-full max-w-7xl mx-auto px-6 pt-6 sm:pt-8 flex items-center justify-between relative z-10">
        <button
          onClick={onGoHome}
          className="flex items-center gap-2 group transition active:scale-95 cursor-pointer"
          aria-label="Home"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#0A2540] to-[#1E3A8A] flex items-center justify-center text-white shadow-md shadow-rose-400/30">
            <span className="font-black text-lg">O</span>
          </div>
          <span className="text-lg font-black tracking-tight text-gray-900 group-hover:text-rose-600 transition">
            oxro
          </span>
        </button>

        <button
          onClick={onGoHome}
          className="text-xs font-bold text-gray-600 hover:text-rose-600 px-3.5 py-1.5 rounded-full bg-white/70 hover:bg-white border border-rose-200/60 shadow-xs transition cursor-pointer"
        >
          Return to Menu
        </button>
      </header>

      {/* ===================== MAIN 2-COLUMN STAGE ===================== */}
      <div className="w-full max-w-6xl mx-auto px-4 sm:px-8 py-8 sm:py-14 flex-1 flex items-center justify-center relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center w-full max-w-5xl">
          
          {/* ================= LEFT COLUMN: CUTE CHEF & CLOCHE ILLUSTRATION (Pure Vector SVG) ================= */}
          <div className="lg:col-span-6 flex justify-center items-center">
            <div className="relative w-full max-w-[420px] sm:max-w-[460px] aspect-[1.08/1] flex items-center justify-center">
              
              {/* Soft Pink Background Glow Oval */}
              <div
                className="absolute inset-4 rounded-full bg-gradient-to-br from-rose-200/50 via-rose-100/30 to-pink-200/40 blur-2xl transform scale-95 pointer-events-none"
                aria-hidden="true"
              />

              {/* The Masterpiece Vector Chef Illustration */}
              <svg
                viewBox="0 0 500 460"
                className="w-full h-full drop-shadow-[0_20px_35px_rgba(225,29,72,0.12)] transition-transform duration-500 hover:scale-[1.02]"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                role="img"
                aria-label="Cute Chef wondering where the dish went with Page Not Found signboard"
              >
                <defs>
                  {/* Hat & Jacket Gradients */}
                  <linearGradient id="hatMain" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#FFFFFF" />
                    <stop offset="70%" stopColor="#F8FAFC" />
                    <stop offset="100%" stopColor="#E2E8F0" />
                  </linearGradient>
                  <linearGradient id="hatShadow" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#E2E8F0" stopOpacity="0" />
                    <stop offset="100%" stopColor="#CBD5E1" stopOpacity="0.7" />
                  </linearGradient>

                  {/* Skin Tone Gradient */}
                  <linearGradient id="skin" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#FFF1E8" />
                    <stop offset="100%" stopColor="#FBD5BE" />
                  </linearGradient>

                  {/* Cloche Metallic Silver Gradient */}
                  <linearGradient id="clocheMetal" x1="15%" y1="15%" x2="85%" y2="85%">
                    <stop offset="0%" stopColor="#FFFFFF" />
                    <stop offset="25%" stopColor="#E2E8F0" />
                    <stop offset="55%" stopColor="#CBD5E1" />
                    <stop offset="80%" stopColor="#94A3B8" />
                    <stop offset="100%" stopColor="#64748B" />
                  </linearGradient>
                  <linearGradient id="clochePlatter" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#94A3B8" />
                    <stop offset="20%" stopColor="#F1F5F9" />
                    <stop offset="50%" stopColor="#FFFFFF" />
                    <stop offset="80%" stopColor="#E2E8F0" />
                    <stop offset="100%" stopColor="#94A3B8" />
                  </linearGradient>

                  {/* Wood Board Gradients */}
                  <linearGradient id="woodBoard" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#E8BE84" />
                    <stop offset="35%" stopColor="#DCA86A" />
                    <stop offset="100%" stopColor="#BE8544" />
                  </linearGradient>
                  <linearGradient id="woodBorder" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#9B662E" />
                    <stop offset="100%" stopColor="#784B1A" />
                  </linearGradient>

                  {/* Tomato Red Radial Gradient */}
                  <radialGradient id="tomato1" cx="35%" cy="30%" r="70%">
                    <stop offset="0%" stopColor="#FF6B81" />
                    <stop offset="40%" stopColor="#EE1D52" />
                    <stop offset="90%" stopColor="#B30938" />
                    <stop offset="100%" stopColor="#800020" />
                  </radialGradient>
                  <radialGradient id="peaGreen" cx="35%" cy="30%" r="65%">
                    <stop offset="0%" stopColor="#4ADE80" />
                    <stop offset="50%" stopColor="#16A34A" />
                    <stop offset="100%" stopColor="#14532D" />
                  </radialGradient>

                  {/* Drop Shadow Filter */}
                  <filter id="softGlow" x="-10%" y="-10%" width="120%" height="120%">
                    <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#000" floodOpacity="0.12" />
                  </filter>
                </defs>

                {/* --- 1. Soft Backdrop Halo Behind Chef --- */}
                <ellipse cx="270" cy="235" rx="190" ry="175" fill="#FFE2E7" opacity="0.6" />

                {/* --- 2. The Chef Character --- */}
                <g id="chef-group">
                  {/* Chef Hair (Behind face) */}
                  <path
                    d="M 235 170 C 235 150 335 150 335 170 C 345 185 348 220 340 235 C 335 210 325 190 310 185 C 290 190 280 190 260 185 C 245 190 238 210 232 235 C 226 215 228 185 235 170 Z"
                    fill="#5A2E16"
                  />

                  {/* Chef Head / Face */}
                  <ellipse cx="285" cy="200" rx="54" ry="46" fill="url(#skin)" />

                  {/* Cute Ears */}
                  <circle cx="230" cy="202" r="11" fill="url(#skin)" />
                  <circle cx="230" cy="202" r="6" fill="#F8B49B" opacity="0.6" />
                  <circle cx="340" cy="202" r="11" fill="url(#skin)" />
                  <circle cx="340" cy="202" r="6" fill="#F8B49B" opacity="0.6" />

                  {/* Brown Hair Bangs (Framing forehead) */}
                  <path
                    d="M 235 182 C 248 168 270 178 285 172 C 300 178 322 168 335 182 C 330 172 315 162 285 162 C 255 162 240 172 235 182 Z"
                    fill="#5A2E16"
                  />
                  <path d="M 265 172 Q 275 185 285 172" fill="#5A2E16" />

                  {/* Rosy Cheeks */}
                  <ellipse cx="250" cy="214" rx="10" ry="6" fill="#F472B6" opacity="0.5" />
                  <ellipse cx="320" cy="214" rx="10" ry="6" fill="#F472B6" opacity="0.5" />

                  {/* Cute Eyebrows */}
                  <path d="M 250 188 Q 260 184 268 188" stroke="#5A2E16" strokeWidth="2.5" strokeLinecap="round" />
                  <path d="M 302 188 Q 310 184 320 188" stroke="#5A2E16" strokeWidth="2.5" strokeLinecap="round" />

                  {/* Big Sparkling Chibi Eyes */}
                  {/* Left Eye */}
                  <ellipse cx="259" cy="199" rx="6.5" ry="8" fill="#1E1B2E" />
                  <circle cx="257" cy="196" r="2.8" fill="#FFFFFF" />
                  <circle cx="262" cy="202" r="1.4" fill="#FFFFFF" />
                  {/* Right Eye */}
                  <ellipse cx="311" cy="199" rx="6.5" ry="8" fill="#1E1B2E" />
                  <circle cx="309" cy="196" r="2.8" fill="#FFFFFF" />
                  <circle cx="314" cy="202" r="1.4" fill="#FFFFFF" />

                  {/* Cute Mouth (Worried/Puzzled) */}
                  <path d="M 280 220 Q 285 217 290 220" stroke="#5A2E16" strokeWidth="2.5" strokeLinecap="round" fill="none" />

                  {/* --- Chef Uniform / Body --- */}
                  <path
                    d="M 244 242 C 230 255 215 285 210 330 L 360 330 C 355 285 340 255 326 242 Z"
                    fill="url(#hatMain)"
                  />
                  {/* Uniform Shadow & Fold lines */}
                  <path d="M 285 250 L 285 330" stroke="#CBD5E1" strokeWidth="2" strokeDasharray="3 3" />

                  {/* Red Neckerchief / Collar Tie */}
                  <path
                    d="M 270 242 L 285 258 L 300 242 L 285 246 Z"
                    fill="#E11D48"
                  />
                  <circle cx="285" cy="249" r="4" fill="#BE123C" />

                  {/* Double Row of Chef Jacket Buttons */}
                  <circle cx="270" cy="275" r="3.2" fill="#334155" />
                  <circle cx="300" cy="275" r="3.2" fill="#334155" />
                  <circle cx="270" cy="298" r="3.2" fill="#334155" />
                  <circle cx="300" cy="298" r="3.2" fill="#334155" />

                  {/* --- Chef Puffy Hat (Toque Blanche) --- */}
                  <g id="chef-hat" filter="url(#softGlow)">
                    {/* Billowy Hat Puffs */}
                    <path
                      d="M 232 152 
                         C 205 145 195 100 225 80 
                         C 230 52 270 42 288 62 
                         C 305 40 348 50 352 82 
                         C 378 100 368 145 338 152 
                         Z"
                      fill="url(#hatMain)"
                    />
                    {/* Hat Creases / Folds */}
                    <path d="M 245 150 C 242 118 248 95 258 78" stroke="#CBD5E1" strokeWidth="3" strokeLinecap="round" fill="none" />
                    <path d="M 286 150 C 286 110 287 85 288 65" stroke="#CBD5E1" strokeWidth="3" strokeLinecap="round" fill="none" />
                    <path d="M 325 150 C 328 118 322 95 315 78" stroke="#CBD5E1" strokeWidth="3" strokeLinecap="round" fill="none" />

                    {/* Red Headband at Base of Chef Hat */}
                    <path
                      d="M 226 152 C 226 148 344 148 344 152 L 340 168 C 340 172 230 172 230 168 Z"
                      fill="#E11D48"
                    />
                    {/* Red Band Highlights */}
                    <path d="M 234 156 L 336 156" stroke="#FB7185" strokeWidth="1.5" strokeLinecap="round" />
                  </g>
                </g>

                {/* --- 3. The Metallic Serving Cloche (Platter Cover) --- */}
                <g id="cloche-dish" filter="url(#softGlow)">
                  {/* Silver Platter Base */}
                  <ellipse cx="165" cy="328" rx="85" ry="16" fill="url(#clochePlatter)" stroke="#94A3B8" strokeWidth="2" />
                  <ellipse cx="165" cy="326" rx="76" ry="12" fill="#E2E8F0" />

                  {/* Chrome Cloche Dome */}
                  <path
                    d="M 95 324 C 95 235 235 235 235 324 Z"
                    fill="url(#clocheMetal)"
                  />
                  {/* Glossy Specular Arc Highlight */}
                  <path
                    d="M 120 315 C 120 255 170 242 195 242"
                    stroke="#FFFFFF"
                    strokeWidth="7"
                    strokeLinecap="round"
                    opacity="0.85"
                  />
                  <path
                    d="M 115 318 C 115 280 135 258 150 252"
                    stroke="#FFFFFF"
                    strokeWidth="3"
                    strokeLinecap="round"
                    opacity="0.6"
                  />

                  {/* Cloche Dome Knob Handle */}
                  <circle cx="165" cy="228" r="9" fill="url(#clochePlatter)" stroke="#64748B" strokeWidth="2" />
                  <circle cx="163" cy="225" r="3" fill="#FFFFFF" />
                  {/* Lower Rim Ring */}
                  <path d="M 93 322 C 125 330 205 330 237 322" stroke="#64748B" strokeWidth="3" fill="none" />
                </g>

                {/* --- 4. The Wooden Signboard ("PAGE NOT FOUND") --- */}
                <g id="wooden-sign" filter="url(#softGlow)">
                  {/* Drop Shadow underneath the board */}
                  <rect x="142" y="278" width="154" height="88" rx="14" fill="#000000" opacity="0.18" />

                  {/* Outer Beveled Wood Frame */}
                  <rect
                    x="140"
                    y="272"
                    width="154"
                    height="88"
                    rx="14"
                    fill="url(#woodBorder)"
                    stroke="#633910"
                    strokeWidth="2.5"
                  />

                  {/* Inner Wood Plaque Board */}
                  <rect
                    x="145"
                    y="277"
                    width="144"
                    height="78"
                    rx="10"
                    fill="url(#woodBoard)"
                  />

                  {/* Subtle Wood Grain Lines */}
                  <path d="M 152 295 Q 210 293 282 296" stroke="#C28744" strokeWidth="1.5" strokeLinecap="round" fill="none" />
                  <path d="M 148 322 Q 220 324 285 320" stroke="#C28744" strokeWidth="1.5" strokeLinecap="round" fill="none" />
                  <path d="M 154 340 Q 200 342 278 339" stroke="#C28744" strokeWidth="1.5" strokeLinecap="round" fill="none" />

                  {/* Corner Rivet Screws */}
                  <circle cx="152" cy="284" r="2.8" fill="#693D15" />
                  <circle cx="152" cy="284" r="1.2" fill="#DCA86A" />
                  <circle cx="282" cy="284" r="2.8" fill="#693D15" />
                  <circle cx="282" cy="284" r="1.2" fill="#DCA86A" />
                  <circle cx="152" cy="348" r="2.8" fill="#693D15" />
                  <circle cx="152" cy="348" r="1.2" fill="#DCA86A" />
                  <circle cx="282" cy="348" r="2.8" fill="#693D15" />
                  <circle cx="282" cy="348" r="1.2" fill="#DCA86A" />

                  {/* Bold Wooden Signboard Typography */}
                  <text
                    x="217"
                    y="309"
                    textAnchor="middle"
                    fill="#261708"
                    fontSize="17"
                    fontFamily="system-ui, -apple-system, sans-serif"
                    fontWeight="900"
                    letterSpacing="1.2"
                  >
                    PAGE
                  </text>
                  <text
                    x="217"
                    y="333"
                    textAnchor="middle"
                    fill="#261708"
                    fontSize="17"
                    fontFamily="system-ui, -apple-system, sans-serif"
                    fontWeight="900"
                    letterSpacing="1.2"
                  >
                    NOT FOUND
                  </text>
                </g>

                {/* --- 5. Fresh Tomatoes & Peas in Foreground --- */}
                <g id="tomatoes-and-garnish">
                  {/* Left Tomato */}
                  <ellipse cx="114" cy="348" rx="20" ry="19" fill="url(#tomato1)" />
                  {/* Tomato Specular Glow */}
                  <ellipse cx="108" cy="340" rx="6" ry="4" fill="#FFFFFF" opacity="0.65" transform="rotate(-25 108 340)" />
                  {/* Green Stem Calyx */}
                  <path
                    d="M 114 330 L 111 336 L 105 334 L 110 338 L 107 344 L 113 340 L 118 343 L 116 338 L 122 336 L 116 335 Z"
                    fill="#15803D"
                  />
                  <path d="M 114 330 Q 116 325 119 324" stroke="#166534" strokeWidth="2" strokeLinecap="round" fill="none" />

                  {/* Right Tomato */}
                  <ellipse cx="140" cy="354" rx="19" ry="18" fill="url(#tomato1)" />
                  <ellipse cx="134" cy="346" rx="5.5" ry="3.5" fill="#FFFFFF" opacity="0.65" transform="rotate(-25 134 346)" />
                  <path
                    d="M 140 337 L 138 342 L 132 340 L 136 344 L 133 350 L 139 346 L 144 349 L 142 344 L 148 342 L 142 341 Z"
                    fill="#15803D"
                  />
                  <path d="M 140 337 Q 142 332 145 331" stroke="#166534" strokeWidth="2" strokeLinecap="round" fill="none" />

                  {/* Fresh Green Peas / Garnish Balls */}
                  <circle cx="280" cy="358" r="14" fill="url(#peaGreen)" />
                  <circle cx="276" cy="353" r="4" fill="#FFFFFF" opacity="0.6" />

                  <circle cx="304" cy="362" r="11" fill="url(#peaGreen)" />
                  <circle cx="301" cy="358" r="3" fill="#FFFFFF" opacity="0.6" />
                </g>
              </svg>
            </div>
          </div>

          {/* ================= RIGHT COLUMN: "4 [PLATE] 4" & TEXT CONTENT ================= */}
          <div className="lg:col-span-6 flex flex-col items-center lg:items-start text-center lg:text-left space-y-6">
            
            {/* 1. THE 4 🍽️ 4 EMBLEM WITH BURST RAYS & CROSSED CUTLERY */}
            <div className="relative select-none flex items-center justify-center lg:justify-start">
              <svg
                viewBox="0 0 380 160"
                className="w-72 sm:w-80 md:w-96 h-auto overflow-visible"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <defs>
                  {/* 3D Radiant 4 Gradients */}
                  <linearGradient id="num4Front" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#FF3366" />
                    <stop offset="50%" stopColor="#E11D48" />
                    <stop offset="100%" stopColor="#BE123C" />
                  </linearGradient>
                  <linearGradient id="num4Shadow" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#9F1239" />
                    <stop offset="100%" stopColor="#4C0519" />
                  </linearGradient>

                  {/* Porcelain Ceramic Plate Gradients */}
                  <radialGradient id="plateRim" cx="50%" cy="45%" r="55%">
                    <stop offset="0%" stopColor="#FFFFFF" />
                    <stop offset="70%" stopColor="#FFF1F3" />
                    <stop offset="90%" stopColor="#FFE4E8" />
                    <stop offset="100%" stopColor="#F472B6" stopOpacity="0.4" />
                  </radialGradient>
                  <radialGradient id="plateCenter" cx="50%" cy="45%" r="50%">
                    <stop offset="0%" stopColor="#FFFFFF" />
                    <stop offset="85%" stopColor="#FFF9FA" />
                    <stop offset="100%" stopColor="#FED7E2" />
                  </radialGradient>

                  {/* Cutlery Red Gradient */}
                  <linearGradient id="cutleryRed" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#FF2A5F" />
                    <stop offset="100%" stopColor="#BE123C" />
                  </linearGradient>
                </defs>

                {/* --- Burst / Radiance Rays Around 404 --- */}
                {/* Left rays (around first 4) */}
                <line x1="28" y1="36" x2="16" y2="28" stroke="#FB7185" strokeWidth="3.5" strokeLinecap="round" />
                <line x1="44" y1="24" x2="40" y2="10" stroke="#FB7185" strokeWidth="3.5" strokeLinecap="round" />
                <line x1="62" y1="26" x2="68" y2="14" stroke="#FB7185" strokeWidth="3.5" strokeLinecap="round" />

                {/* Center rays (above plate) */}
                <line x1="180" y1="24" x2="174" y2="12" stroke="#FB7185" strokeWidth="3.5" strokeLinecap="round" />
                <line x1="200" y1="24" x2="206" y2="12" stroke="#FB7185" strokeWidth="3.5" strokeLinecap="round" />

                {/* Right rays (around second 4) */}
                <line x1="318" y1="26" x2="312" y2="14" stroke="#FB7185" strokeWidth="3.5" strokeLinecap="round" />
                <line x1="336" y1="24" x2="340" y2="10" stroke="#FB7185" strokeWidth="3.5" strokeLinecap="round" />
                <line x1="352" y1="36" x2="364" y2="28" stroke="#FB7185" strokeWidth="3.5" strokeLinecap="round" />

                {/* --- Left Digit "4" --- */}
                {/* 3D Depth Extrusion Bottom */}
                <path
                  d="M 68 34 L 18 108 L 72 108 L 72 138 L 94 138 L 94 108 L 112 108 L 112 88 L 94 88 L 94 34 Z"
                  fill="url(#num4Shadow)"
                  transform="translate(4, 8)"
                />
                {/* Front Face of Left 4 */}
                <path
                  d="M 68 34 L 18 108 L 72 108 L 72 138 L 94 138 L 94 108 L 112 108 L 112 88 L 94 88 L 94 34 Z"
                  fill="url(#num4Front)"
                />
                {/* Cutout Hole inside 4 */}
                <path
                  d="M 68 58 L 40 94 L 72 94 L 72 58 Z"
                  fill="#FFF0F2"
                />

                {/* --- Center Ceramic Plate (Representing the "0") --- */}
                <g id="emblem-plate">
                  {/* Plate Ambient Glow */}
                  <circle cx="190" cy="86" r="62" fill="#FB7185" opacity="0.25" filter="blur(6px)" />

                  {/* Outer Plate Rim */}
                  <circle cx="190" cy="86" r="54" fill="url(#plateRim)" stroke="#FBCFE8" strokeWidth="3" />
                  
                  {/* Subtle 3D Plate Ridge */}
                  <circle cx="190" cy="86" r="45" fill="none" stroke="#F472B6" strokeWidth="1.5" strokeOpacity="0.4" strokeDasharray="3 3" />
                  
                  {/* Inner Plate Dish Well */}
                  <circle cx="190" cy="86" r="39" fill="url(#plateCenter)" />

                  {/* Crossed Cutlery in Center */}
                  {/* Fork (Tilted Left) */}
                  <g transform="translate(190, 86) rotate(-45) translate(-190, -86)">
                    {/* Fork Stem */}
                    <rect x="187" y="80" width="6" height="28" rx="3" fill="url(#cutleryRed)" />
                    {/* Fork Head Base */}
                    <path d="M 183 72 C 183 78 197 78 197 72 L 197 68 L 183 68 Z" fill="url(#cutleryRed)" />
                    {/* Fork 4 Tines */}
                    <rect x="183" y="58" width="2.4" height="12" rx="1.2" fill="url(#cutleryRed)" />
                    <rect x="187.2" y="58" width="2.4" height="12" rx="1.2" fill="url(#cutleryRed)" />
                    <rect x="190.8" y="58" width="2.4" height="12" rx="1.2" fill="url(#cutleryRed)" />
                    <rect x="194.6" y="58" width="2.4" height="12" rx="1.2" fill="url(#cutleryRed)" />
                  </g>

                  {/* Spoon (Tilted Right) */}
                  <g transform="translate(190, 86) rotate(45) translate(-190, -86)">
                    {/* Spoon Stem */}
                    <rect x="187" y="80" width="6" height="28" rx="3" fill="url(#cutleryRed)" />
                    {/* Spoon Oval Bowl */}
                    <ellipse cx="190" cy="67" rx="8" ry="12" fill="url(#cutleryRed)" />
                    {/* Spoon Bowl Inner Shadow */}
                    <ellipse cx="190" cy="67" rx="5" ry="9" fill="#9F1239" opacity="0.3" />
                  </g>
                </g>

                {/* --- Right Digit "4" --- */}
                {/* 3D Depth Extrusion Bottom */}
                <path
                  d="M 318 34 L 268 108 L 322 108 L 322 138 L 344 138 L 344 108 L 362 108 L 362 88 L 344 88 L 344 34 Z"
                  fill="url(#num4Shadow)"
                  transform="translate(4, 8)"
                />
                {/* Front Face of Right 4 */}
                <path
                  d="M 318 34 L 268 108 L 322 108 L 322 138 L 344 138 L 344 108 L 362 108 L 362 88 L 344 88 L 344 34 Z"
                  fill="url(#num4Front)"
                />
                {/* Cutout Hole inside 4 */}
                <path
                  d="M 318 58 L 290 94 L 322 94 L 322 58 Z"
                  fill="#FFF0F2"
                />
              </svg>
            </div>

            {/* 2. CRISP, ELEGANT HEADINGS */}
            <div className="space-y-3">
              <h1
                id="not-found-heading"
                className="text-3xl sm:text-4xl lg:text-[44px] font-black text-[#1E1B2E] tracking-tight leading-tight"
              >
                Oops! Page Not Found
              </h1>
              <p className="text-sm sm:text-base text-gray-500 font-medium leading-relaxed max-w-md mx-auto lg:mx-0">
                The page you’re looking for might have been moved, removed, or doesn’t exist.
              </p>
            </div>

            {/* 3. CALL-TO-ACTION BUTTONS */}
            <div className="pt-2 flex flex-col items-center lg:items-start gap-4 w-full sm:w-auto">
              
              {/* Primary Action Button: "Go to Home" */}
              <button
                type="button"
                onClick={onGoHome}
                className="w-full sm:w-auto min-w-[200px] px-8 py-3.5 rounded-full bg-gradient-to-r from-[#E11D48] via-[#E62852] to-[#EE1D52] hover:from-[#BE123C] hover:to-[#E11D48] text-white font-bold text-base shadow-[0_10px_25px_rgba(225,29,72,0.38)] hover:shadow-[0_14px_30px_rgba(225,29,72,0.5)] transform hover:-translate-y-0.5 active:translate-y-0 active:scale-95 transition-all duration-200 cursor-pointer flex items-center justify-center gap-2.5"
                aria-label="Go to Home"
              >
                {/* House/Home Line Icon matching reference */}
                <svg
                  className="w-5 h-5 text-white"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M3 10.5 L12 3 L21 10.5" />
                  <path d="M5 9.5 V20 A1 1 0 0 0 6 21 H18 A1 1 0 0 0 19 20 V9.5" />
                  <path d="M9 21 V14 H15 V21" />
                </svg>
                <span className="tracking-wide">Go to Home</span>
              </button>

              {/* Secondary Link: "Back to Previous Page" */}
              <button
                type="button"
                onClick={handleBack}
                className="group inline-flex items-center gap-2 text-sm font-bold text-[#E11D48] hover:text-[#9F1239] transition-colors cursor-pointer py-1"
                aria-label="Back to Previous Page"
              >
                <span className="transform group-hover:-translate-x-1 transition-transform duration-150">
                  ←
                </span>
                <span className="underline underline-offset-4 decoration-1 hover:decoration-2">
                  Back to Previous Page
                </span>
              </button>
            </div>

          </div>

        </div>
      </div>

      {/* ===================== MINIMALIST FOOTER ===================== */}
      <footer className="w-full text-center py-4 text-xs font-semibold text-rose-800/50 relative z-10">
        <p>© 2026 Oxro Food Delivery. All rights reserved.</p>
      </footer>
    </main>
  );
};

export default NotFoundPage;
