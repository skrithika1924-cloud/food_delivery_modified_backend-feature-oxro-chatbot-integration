import React, { useState } from 'react';
import Logo from './Logo';
import { Star, Zap, Sparkles } from 'lucide-react';

export const AppDownloadSection = () => {
  const [tilt, setTilt] = useState({ x: 0, y: 0, active: false });

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = ((y - centerY) / centerY) * -9;
    const rotateY = ((x - centerX) / centerX) * 9;
    setTilt({ x: rotateX, y: rotateY, active: true });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0, active: false });
  };
  return (
    <section className="py-6 sm:py-14 max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 w-full overflow-hidden">
      {/* App Download Promo Banner */}
      <div className="p-4 xs:p-5 sm:p-8 md:p-10 lg:p-12 rounded-2xl sm:rounded-[36px] bg-gradient-to-br from-[#0A2540] via-[#1E3A8A] to-[#1E40AF] relative overflow-hidden shadow-2xl border border-white/20">
        
        {/* Ambient Lighting & Particle Effects */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {/* Glowing sunbursts */}
          <div className="absolute -top-20 -right-20 w-60 sm:w-80 h-60 sm:h-80 bg-[#1E3A8A]/30 rounded-full blur-3xl animate-pulse-subtle" />
          <div className="absolute -bottom-24 -left-20 w-60 sm:w-80 h-60 sm:h-80 bg-[#1D4ED8]/35 rounded-full blur-3xl" />
          
          {/* Subtle dot pattern */}
          <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fff_1.5px,transparent_1.5px)] [background-size:20px_20px]" />

          {/* Micro floating sparkles */}
          <div className="absolute top-8 left-[35%] w-3 h-3 rounded-full bg-amber-200 blur-[0.5px] animate-float opacity-75 hidden sm:block" />
          <div className="absolute bottom-10 left-[48%] w-2.5 h-2.5 rounded-full bg-white blur-[0.5px] animate-float-slow opacity-80 hidden sm:block" />
          <div className="absolute top-14 right-[25%] w-3.5 h-3.5 rounded-full bg-amber-300 blur-[0.5px] animate-pulse-subtle opacity-70 hidden sm:block" />
        </div>

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-10 items-center">
          
          {/* Left Content Column */}
          <div className="lg:col-span-7 space-y-3.5 sm:space-y-4 text-center lg:text-left">
            
            {/* Badge with animated live dot */}
            <div className="inline-flex items-center gap-2 px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-white text-[11px] sm:text-xs font-black uppercase tracking-wider shadow-sm">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-300 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-300" />
              </span>
              <span>OXRO MOBILE APP</span>
            </div>

            {/* Bold Title */}
            <h3 className="text-2xl sm:text-4xl lg:text-5xl font-black text-white font-display tracking-tight leading-[1.15]">
              For Better Experience, <br className="hidden sm:inline" />
              <span className="text-[#93C5FD]">Download The oxro App</span>
            </h3>

            {/* Description */}
            <p className="text-white/95 text-xs sm:text-base max-w-xl mx-auto lg:mx-0 font-medium leading-relaxed">
              Enjoy live GPS order tracking, app-only lightning deals up to 50% OFF, and premier restaurant dining right in your pocket.
            </p>

            {/* Feature Chips */}
            <div className="pt-1 flex flex-wrap items-center justify-center lg:justify-start gap-2 sm:gap-3 text-[11px] sm:text-xs font-bold text-white">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-full bg-white/15 backdrop-blur-sm border border-white/20">
                <Star className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-amber-300 text-amber-300" />
                4.9 App Rating
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-full bg-white/15 backdrop-blur-sm border border-white/20">
                <Zap className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-300" />
                18-Min Express
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-full bg-white/15 backdrop-blur-sm border border-white/20">
                <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-300" />
                Flash ₹150 Off
              </span>
            </div>

            {/* Store Download Buttons */}
            <div className="pt-2 sm:pt-3 flex flex-col xs:flex-row items-stretch xs:items-center justify-center lg:justify-start gap-2.5 sm:gap-4">
              {/* Apple App Store */}
              <a
                href="#"
                className="group flex items-center justify-center xs:justify-start gap-3 px-4 sm:px-5 py-2.5 sm:py-3 rounded-xl sm:rounded-2xl bg-black/90 hover:bg-black text-white text-left transition-all duration-300 shadow-xl border border-white/20 hover:border-white/50 active:scale-95"
              >
                <svg className="w-6 h-6 sm:w-7 sm:h-7 fill-white group-hover:scale-110 transition-transform shrink-0" viewBox="0 0 24 24">
                  <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.37c.63-.77 1.06-1.85.94-2.92-1 .04-2.15.65-2.81 1.42-.58.67-1.1 1.76-.96 2.81 1.11.09 2.2-.54 2.83-1.31z" />
                </svg>
                <div>
                  <span className="text-[9px] sm:text-[10px] uppercase font-bold text-gray-400 block tracking-wider leading-none">
                    Download on the
                  </span>
                  <span className="text-sm sm:text-base font-black leading-tight text-white">
                    App Store
                  </span>
                </div>
              </a>

              {/* Google Play Store */}
              <a
                href="#"
                className="group flex items-center justify-center xs:justify-start gap-3 px-4 sm:px-5 py-2.5 sm:py-3 rounded-xl sm:rounded-2xl bg-black/90 hover:bg-black text-white text-left transition-all duration-300 shadow-xl border border-white/20 hover:border-white/50 active:scale-95"
              >
                <svg className="w-6 h-6 sm:w-7 sm:h-7 group-hover:scale-110 transition-transform shrink-0" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M3.6 2.4c-.4.4-.6 1-.6 1.7v15.8c0 .7.2 1.3.6 1.7l.1.1 8.9-8.9v-.2L3.7 2.3l-.1.1z" />
                  <path fill="#34A853" d="M15.6 15.6l-3-3v-.2l3-3 .1.1 3.5 2c1 .6 1 1.5 0 2.1l-3.6 2z" />
                  <path fill="#FBBC04" d="M12.6 12.5l-9 9c.5.5 1.3.6 2.1.1l9.9-5.6-3-3.5z" />
                  <path fill="#EA4335" d="M12.6 12.3l3-3.5-9.9-5.6c-.8-.5-1.6-.4-2.1.1l9 9z" />
                </svg>
                <div>
                  <span className="text-[9px] sm:text-[10px] uppercase font-bold text-gray-400 block tracking-wider leading-none">
                    Get it on
                  </span>
                  <span className="text-sm sm:text-base font-black leading-tight text-white">
                    Google Play
                  </span>
                </div>
              </a>
            </div>

          </div>

          {/* Right Side: Ultra-Unique 3D Mobile App Visual Showcase */}
          <div
            className="lg:col-span-5 relative flex items-center justify-center pt-4 lg:pt-0"
            style={{ perspective: '1000px' }}
          >
            {/* Ambient Radiant Backdrop Glow with breathing pulse */}
            <div className="absolute inset-0 m-auto w-64 sm:w-80 h-64 sm:h-80 rounded-full bg-gradient-to-tr from-amber-400/35 to-rose-500/30 blur-3xl pointer-events-none animate-app-glow" />

            {/* Outer Floating Levitation Wrapper */}
            <div
              className={`relative w-full max-w-[240px] xs:max-w-[300px] sm:max-w-[380px] md:max-w-[420px] aspect-square ${
                !tilt.active ? 'animate-app-float' : ''
              }`}
            >
              {/* Floating Micro Feature Chip 1 (Top-Right Orbit) */}
              <div className="absolute -top-2.5 -right-1 xs:-top-3 xs:-right-2 sm:-top-4 sm:-right-3 z-20 animate-badge-a pointer-events-none">
                <div className="flex items-center gap-1 xs:gap-1.5 px-2 xs:px-3 py-1 xs:py-1.5 rounded-xl xs:rounded-2xl bg-black/75 backdrop-blur-md border border-white/25 text-white shadow-xl text-[9px] xs:text-[10px] sm:text-xs font-black">
                  <Zap className="w-3 h-3 xs:w-3.5 xs:h-3.5 text-amber-400 fill-amber-400 animate-pulse" />
                  <span>15-Min Express</span>
                </div>
              </div>

              {/* Floating Micro Feature Chip 2 (Bottom-Left Orbit) */}
              <div className="absolute -bottom-2.5 -left-1 xs:-bottom-3 xs:-left-2 sm:-bottom-4 sm:-left-3 z-20 animate-badge-b pointer-events-none">
                <div className="flex items-center gap-1 xs:gap-1.5 px-2 xs:px-3 py-1 xs:py-1.5 rounded-xl xs:rounded-2xl bg-black/75 backdrop-blur-md border border-white/25 text-white shadow-xl text-[9px] xs:text-[10px] sm:text-xs font-black">
                  <Star className="w-3 h-3 xs:w-3.5 xs:h-3.5 text-amber-400 fill-amber-400" />
                  <span>4.9 ★★★★★</span>
                </div>
              </div>

              {/* 3D Showcase Portal Window with Tilt */}
              <div
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
                style={{
                  transform: tilt.active
                    ? `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) scale3d(1.03, 1.03, 1.03)`
                    : 'rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)',
                  transition: tilt.active
                    ? 'transform 0.12s ease-out'
                    : 'transform 0.7s cubic-bezier(0.34, 1.56, 0.64, 1)',
                  transformStyle: 'preserve-3d',
                }}
                className="relative w-full h-full rounded-2xl sm:rounded-[36px] overflow-hidden shadow-2xl border-2 border-white/30 group cursor-pointer bg-gradient-to-br from-[#0A2540] to-[#172554]"
              >
                {/* 3D Commercial Art Image */}
                <img
                  src="/app-promo-orange.webp"
                  alt="oxro Mobile App 3D Showcase"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 select-none"
                  loading="lazy"
                />

                {/* Glossy diagonal sheen reflection sweep */}
                <div className="pointer-events-none absolute inset-0 w-[60%] h-full bg-gradient-to-r from-transparent via-white/25 to-transparent animate-glass-sheen" />

                {/* Subtle vignette shadow gradient */}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/25" />

                {/* Top-Left Floating Brand Glass Pill */}
                <div className="absolute top-3 left-3 sm:top-4 sm:left-4 z-10 flex items-center gap-1.5 sm:gap-2 bg-black/60 backdrop-blur-md px-3 sm:px-3.5 py-1.5 rounded-full border border-white/25 text-white shadow-xl group-hover:border-amber-300/60 transition-colors">
                  <Logo size="sm" />
                  <span className="text-[11px] sm:text-xs font-black lowercase tracking-tight font-display">oxro</span>
                  <span className="text-[9px] sm:text-[10px] font-black text-amber-300 uppercase tracking-widest pl-0.5 sm:pl-1">APP</span>
                </div>

                {/* Bottom-Right Live Indicator Glass Pill */}
                <div className="absolute bottom-3 right-3 sm:bottom-4 sm:right-4 z-10 flex items-center gap-2 bg-black/70 backdrop-blur-md px-3 sm:px-3.5 py-1.5 rounded-full border border-white/25 text-white text-[11px] sm:text-xs font-bold shadow-xl">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
                  </span>
                  <span className="tracking-wide">Express Delivery 3.0</span>
                </div>

              </div>

            </div>

          </div>

        </div>

      </div>
    </section>
  );
};

export default AppDownloadSection;
