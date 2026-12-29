import React from 'react';
import { Home, Headphones, Store, Smartphone, Truck, ShieldCheck, Users, X, Clock, Heart, Award } from 'lucide-react';
import Logo from './Logo';

/**
 * Footer Component
 * Accurately implements the reference design with real React components,
 * interactive links, 3D character art, gourmet food photography,
 * layered ocean blue wave transition, and value proposition trust bar.
 */
export const Footer = ({
  onOpen404,
  onGoHome,
  onOpenRestaurants,
  onOpenCuisines,
  onOpenOffers,
  onOpenDineout,
  onOpenAboutUs,
  onOpenTerms,
  onOpenAIChat,
  onNavigate,
  // About / Foundation modal state is owned by App rather than local state so
  // that /about and /foundation behave like real, reloadable routes. The
  // setters are passed straight through so the handlers below are unchanged.
  isAboutModalOpen,
  setIsAboutModalOpen,
  isFoundationModalOpen,
  setIsFoundationModalOpen,
}) => {
  const handleOpenTermsPage = (secId = 1) => {
    if (onOpenTerms) {
      onOpenTerms(secId);
    }
  };

  /** Navigate to a path listed in routes.js from a plain link. */
  const go = (path) => {
    if (onNavigate) onNavigate(path);
  };
  return (
    <footer className="w-full bg-gray-200 relative overflow-hidden text-black selection:bg-blue-900 selection:text-white border-t border-gray-300">
      
      {/* ===================== ANIMATED FOOD ICONS BACKGROUND (PURE VECTOR SVGs) ===================== */}
      <div className="footer-food-icons absolute inset-0 pointer-events-none overflow-hidden z-0 select-none">
        
        {/* 1. Pizza Slice (Top Left) */}
        <div
          className="absolute top-[10%] left-[3%] text-amber-500/20 animate-float-slow transition-transform"
          style={{ animationDelay: '0s' }}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="w-10 h-10 -rotate-12">
            <path d="M12 2L2 20a17.8 17.8 0 0 0 20 0L12 2z" />
            <circle cx="12" cy="11" r="1.5" fill="currentColor" fillOpacity="0.25" />
            <circle cx="9" cy="16" r="1.5" fill="currentColor" fillOpacity="0.25" />
            <circle cx="15" cy="16" r="1.5" fill="currentColor" fillOpacity="0.25" />
          </svg>
        </div>

        {/* 2. Burger (Lower Left) */}
        <div
          className="absolute top-[58%] left-[8%] text-blue-800/20 animate-float-reverse"
          style={{ animationDelay: '1.2s' }}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="w-11 h-11 rotate-6">
            <path d="M4 11a8 8 0 0 1 16 0H4z" />
            <path d="M3 15h18" />
            <path d="M5 19a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-1H5v1z" />
            <path d="M7 11v1" />
            <path d="M11 11v1" />
            <path d="M15 11v1" />
            <path d="M4 15c1 1 2 1 3 0s2-1 3 0 2 1 3 0 2-1 3 0 2 1 3 0" />
          </svg>
        </div>

        {/* 3. Coffee Cup (Top Left-Center) */}
        <div
          className="absolute top-[6%] left-[26%] text-blue-900/20 animate-float-drift"
          style={{ animationDelay: '2.5s' }}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="w-9 h-9 rotate-3">
            <path d="M18 8h1a4 4 0 0 1 0 8h-1" />
            <path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z" />
            <line x1="6" y1="1" x2="6" y2="4" />
            <line x1="10" y1="1" x2="10" y2="4" />
            <line x1="14" y1="1" x2="14" y2="4" />
          </svg>
        </div>

        {/* 4. Ramen Bowl with Chopsticks (Lower Left-Center) */}
        <div
          className="absolute top-[64%] left-[30%] text-amber-600/20 animate-float-slow"
          style={{ animationDelay: '3.8s' }}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="w-10 h-10 -rotate-6">
            <path d="M3 11c0 5 4 9 9 9s9-4 9-9H3z" />
            <line x1="2" y1="6" x2="21" y2="3" />
            <line x1="4" y1="7" x2="22" y2="5" />
            <path d="M7 11c0-2 1-3 2-3s2 1 2 3" />
            <path d="M13 11c0-2 1-3 2-3s2 1 2 3" />
            <line x1="8" y1="20" x2="16" y2="20" />
          </svg>
        </div>

        {/* 5. Ice Cream (Top Mid-Center) */}
        <div
          className="absolute top-[8%] left-[48%] text-rose-500/20 animate-float-reverse"
          style={{ animationDelay: '1.8s' }}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="w-9 h-9 rotate-12">
            <path d="M7 11l5 11 5-11" />
            <path d="M12 2a5 5 0 0 0-5 5c0 1.2.4 2.3 1 3.2h8c.6-.9 1-2 1-3.2a5 5 0 0 0-5-5z" />
            <line x1="9" y1="15" x2="15" y2="15" />
          </svg>
        </div>

        {/* 6. Donut with Sprinkles (Lower Mid-Center) */}
        <div
          className="absolute top-[66%] left-[51%] text-purple-500/20 animate-float-drift"
          style={{ animationDelay: '4.2s' }}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="w-10 h-10 -rotate-12">
            <circle cx="12" cy="12" r="9" />
            <circle cx="12" cy="12" r="3.5" />
            <line x1="7.5" y1="7.5" x2="8.5" y2="8.5" />
            <line x1="16" y1="7" x2="15" y2="8.5" />
            <line x1="6.5" y1="14" x2="8" y2="14" />
            <line x1="16.5" y1="15" x2="15.5" y2="16" />
          </svg>
        </div>

        {/* 7. Cocktail / Drink with Straw (Top Right-Center) */}
        <div
          className="absolute top-[10%] left-[67%] text-cyan-600/20 animate-float-slow"
          style={{ animationDelay: '2.1s' }}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="w-9 h-9 rotate-6">
            <path d="M6 3h12l-2 12a3 3 0 0 1-3 3h-2a3 3 0 0 1-3-3L6 3z" />
            <line x1="4" y1="3" x2="20" y2="3" />
            <line x1="15" y1="1" x2="11" y2="9" />
            <circle cx="17" cy="5" r="2.5" />
          </svg>
        </div>

        {/* 8. Chef Hat (Lower Right-Center) */}
        <div
          className="absolute top-[62%] left-[70%] text-blue-800/20 animate-float-reverse"
          style={{ animationDelay: '3.1s' }}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="w-10 h-10 -rotate-3">
            <path d="M6 18h12v3H6v-3z" />
            <path d="M6 18c-2 0-3-1.5-3-3.5 0-1.8 1.2-3.3 2.8-3.5A5 5 0 0 1 12 6a5 5 0 0 1 6.2 5c1.6.2 2.8 1.7 2.8 3.5 0 2-1 3.5-3 3.5" />
          </svg>
        </div>

        {/* 9. Sandwich (Top Right) */}
        <div
          className="absolute top-[12%] right-[14%] text-emerald-600/20 animate-float-drift"
          style={{ animationDelay: '0.8s' }}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="w-9 h-9 rotate-12">
            <path d="M3 11l17-7a2 2 0 0 1 2.6 1.2l.4 1a2 2 0 0 1-1.2 2.6L4.8 15.8a2 2 0 0 1-2.6-1.2l-.4-1A2 2 0 0 1 3 11z" />
            <path d="M4 14l15-6" />
            <path d="M5 17l14-5.5a2 2 0 0 1 2.6 1.2l.2.6a2 2 0 0 1-1.2 2.6L7.6 21.9a2 2 0 0 1-2.6-1.2l-.2-.6A2 2 0 0 1 5 17z" />
          </svg>
        </div>

        {/* 10. Cutlery Fork & Spoon (Lower Right) */}
        <div
          className="absolute top-[65%] right-[15%] text-indigo-500/20 animate-float-slow"
          style={{ animationDelay: '4.8s' }}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="w-9 h-9 -rotate-12">
            <path d="M4 2v6a2 2 0 0 0 2 2v12h2V10a2 2 0 0 0 2-2V2" />
            <path d="M7 2v5" />
            <path d="M17 2a3 3 0 0 0-3 3c0 2 2 4 2 5v12h2V10c0-1 2-3 2-5a3 3 0 0 0-3-3z" />
          </svg>
        </div>

        {/* 11. Cupcake (Far Right Top) */}
        <div
          className="absolute top-[6%] right-[3%] text-pink-500/20 animate-float-reverse"
          style={{ animationDelay: '2.8s' }}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="w-9 h-9 rotate-6">
            <path d="M5 12l2 9h10l2-9H5z" />
            <path d="M4 12a4 4 0 0 1 4-4 4.5 4.5 0 0 1 8 0 4 4 0 0 1 4 4H4z" />
            <circle cx="12" cy="4" r="1.5" fill="currentColor" />
            <path d="M12 5.5v2" />
          </svg>
        </div>

        {/* 12. Apple / Fruit (Far Right Mid) */}
        <div
          className="absolute top-[52%] right-[3%] text-red-500/20 animate-float-drift"
          style={{ animationDelay: '1.5s' }}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8 -rotate-6">
            <path d="M12 20.5c-4.5 0-7-3.5-7-8.5 0-3.5 2-6 5-6 1.5 0 2.5.8 2 1.8-.5-1 1-1.8 2.5-1.8 3 0 5 2.5 5 6 0 5-2.5 8.5-7.5 8.5z" />
            <path d="M12 6c0-2 1-3.5 2.5-4" />
          </svg>
        </div>

      </div>

      {/* ===================== TOP WHITE CONTENT SECTION ===================== */}
      <div className="w-full max-w-7xl mx-auto px-3 xs:px-4 sm:px-6 lg:px-8 pt-14 xs:pt-18 sm:pt-32 pb-6 sm:pb-8 relative z-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-12 gap-8 lg:gap-8 items-start">
          
          {/* ================= 1. BRAND COLUMN (4 cols on lg) ================= */}
          <div className="lg:col-span-4 space-y-4 pr-0 lg:pr-4">
            {/* Logo: User's Official Logo + "oxro" */}
            <div className="flex items-center gap-3">
              <Logo size="md" className="shrink-0" />
              <div>
                <span className="text-2xl sm:text-[28px] font-black tracking-tight text-gray-900 leading-none block font-display lowercase flex items-center gap-1.5">
                  oxro
                  <span className="inline-block w-2 h-2 rounded-full bg-[#1E3A8A] animate-ping" />
                </span>
                <span className="text-xs font-semibold text-black block mt-1 tracking-wide">
                  Crave It. Tap It. Love It.
                </span>
              </div>
            </div>

            {/* Description */}
            <p className="text-xs sm:text-sm text-black font-normal leading-relaxed max-w-sm">
              Discover amazing restaurants, delicious cuisines, and unforgettable dining experiences — always with you.
            </p>

            {/* Social Media Buttons */}
            <div className="flex items-center gap-3 pt-1">
              {/* Facebook */}
              <a
                href="#"
                className="w-8 h-8 rounded-full bg-[#1877F2] text-white flex items-center justify-center shadow-sm hover:scale-110 hover:shadow-md transition-transform"
                aria-label="Facebook"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
              </a>

              {/* Instagram */}
              <a
                href="#"
                className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] text-white flex items-center justify-center shadow-sm hover:scale-110 hover:shadow-md transition-transform"
                aria-label="Instagram"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                </svg>
              </a>

              {/* LinkedIn */}
              <a
                href="#"
                className="w-8 h-8 rounded-full bg-[#0A66C2] text-white flex items-center justify-center shadow-sm hover:scale-110 hover:shadow-md transition-transform"
                aria-label="LinkedIn"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.761-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                </svg>
              </a>

              {/* YouTube */}
              <a
                href="#"
                className="w-8 h-8 rounded-full bg-[#FF0000] text-white flex items-center justify-center shadow-sm hover:scale-110 hover:shadow-md transition-transform"
                aria-label="YouTube"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                </svg>
              </a>
            </div>
          </div>

          {/* ================= 2. QUICK LINKS COLUMN (2 cols) ================= */}
          <div className="lg:col-span-2 space-y-3.5">
            <h4 className="flex items-center gap-2 text-sm sm:text-base font-bold text-black tracking-tight">
              <Home className="w-4 h-4 text-[#0062E0]" />
              <span>Quick Links</span>
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm text-black font-normal">
              <li>
                <button
                  type="button"
                  onClick={() => {
                    if (onGoHome) onGoHome();
                    else window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="hover:text-[#0062E0] transition-colors text-left"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    if (onOpenRestaurants) onOpenRestaurants();
                    else {
                      const el = document.getElementById('food-section');
                      if (el) el.scrollIntoView({ behavior: 'smooth' });
                    }
                  }}
                  className="hover:text-[#0062E0] transition-colors text-left"
                >
                  Restaurants
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    if (onOpenCuisines) onOpenCuisines();
                  }}
                  className="hover:text-[#0062E0] transition-colors text-left"
                >
                  Cuisines
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    if (onOpenOffers) onOpenOffers();
                  }}
                  className="hover:text-[#0062E0] transition-colors text-left"
                >
                  Offers & Deals
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    if (onOpenDineout) onOpenDineout();
                    else {
                      const el = document.getElementById('dineout-section');
                      if (el) el.scrollIntoView({ behavior: 'smooth' });
                    }
                  }}
                  className="hover:text-[#0062E0] transition-colors text-left"
                >
                  Reserve a Table
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    if (onOpenAboutUs) onOpenAboutUs();
                    setIsAboutModalOpen(true);
                  }}
                  className="hover:text-[#0062E0] transition-colors text-left"
                >
                  About Us
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setIsFoundationModalOpen(true)}
                  className="hover:text-[#0062E0] transition-colors text-left"
                >
                  OXRO Foundation
                </button>
              </li>
            </ul>
          </div>

          {/* ================= 3. HELP & SUPPORT COLUMN (2 cols) ================= */}
          <div className="lg:col-span-2 space-y-3.5">
            <h4 className="flex items-center gap-2 text-sm sm:text-base font-bold text-black tracking-tight">
              <Headphones className="w-4 h-4 text-[#0062E0]" />
              <span>Help & Support</span>
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm text-black font-normal">
              <li>
                <button
                  type="button"
                  onClick={() => onOpenAIChat?.()}
                  className="hover:text-[#0062E0] transition-colors cursor-pointer text-left"
                >
                  Help Center
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleOpenTermsPage(1)}
                  className="hover:text-[#0062E0] transition-colors cursor-pointer text-left"
                >
                  Terms &amp; Conditions
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleOpenTermsPage(13)}
                  className="hover:text-[#0062E0] transition-colors cursor-pointer text-left"
                >
                  Privacy Policy
                </button>
              </li>
            </ul>
          </div>

          {/* ================= 4. FOR RESTAURANTS COLUMN (2 cols) ================= */}
          <div className="lg:col-span-2 space-y-3.5">
            <h4 className="flex items-center gap-2 text-sm sm:text-base font-bold text-black tracking-tight">
              <Store className="w-4 h-4 text-[#0062E0]" />
              <span>For Restaurants</span>
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm text-black font-normal">
              <li>
                <button
                  type="button"
                  onClick={() => go('/restaurant-partner')}
                  className="hover:text-[#0062E0] transition-colors text-left"
                >
                  Partner with Us
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => go('/restaurant-partner')}
                  className="hover:text-[#0062E0] transition-colors text-left"
                >
                  Restaurant Login
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => go('/business-solutions')}
                  className="hover:text-[#0062E0] transition-colors text-left"
                >
                  Business Solutions
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => go('/support')}
                  className="hover:text-[#0062E0] transition-colors text-left"
                >
                  Restaurant Support
                </button>
              </li>
            </ul>
          </div>

          {/* ================= 5. DOWNLOAD OUR APP COLUMN (2 cols) ================= */}
          <div className="lg:col-span-2 space-y-3.5">
            <h4 className="flex items-center gap-2 text-sm sm:text-base font-bold text-black tracking-tight">
              <Smartphone className="w-4 h-4 text-[#0062E0]" />
              <span>Download Our App</span>
            </h4>
            <p className="text-xs text-black font-normal leading-relaxed">
              Get the best food delivery experience on the go.
            </p>

            {/* Official Store Buttons (Pure SVG vector badges) */}
            <div className="space-y-2.5 pt-1">
              {/* Google Play Button */}
              <a
                href="#"
                className="w-full max-w-[150px] bg-black hover:bg-neutral-900 text-white px-3 py-1.5 rounded-lg flex items-center gap-2.5 shadow-sm transition active:scale-95 cursor-pointer"
                aria-label="Get it on Google Play"
              >
                {/* Google Play Color Triangle */}
                <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M3.6 2.3l10.3 10.3-10.3 10.3c-.4-.4-.6-1-.6-1.7V3.9c0-.6.2-1.2.6-1.6z" />
                  <path fill="#FBBC04" d="M16.9 15.6L13.9 12.6 3.6 22.9c.4.2.9.3 1.4.1l11.9-7.4z" />
                  <path fill="#34A853" d="M16.9 8.4L5 1c-.5-.2-1-.1-1.4.1l10.3 10.3 3-3z" />
                  <path fill="#EA4335" d="M20.6 10.7l-3.7-2.3-3 3 3 3 3.7-2.3c.7-.4 1.1-1 1.1-1.7s-.4-1.3-1.1-1.7z" />
                </svg>
                <div className="text-left leading-tight">
                  <span className="block text-[8px] uppercase tracking-wider text-gray-300 font-medium">GET IT ON</span>
                  <span className="block text-xs font-bold text-white tracking-tight">Google Play</span>
                </div>
              </a>

              {/* Apple App Store Button */}
              <a
                href="#"
                className="w-full max-w-[150px] bg-black hover:bg-neutral-900 text-white px-3 py-1.5 rounded-lg flex items-center gap-2.5 shadow-sm transition active:scale-95 cursor-pointer"
                aria-label="Download on the App Store"
              >
                {/* Apple Vector Logo */}
                <svg className="w-5 h-5 fill-current text-white shrink-0" viewBox="0 0 24 24">
                  <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.37c.62-.76 1.04-1.82.93-2.87-.9.04-1.99.6-2.64 1.36-.57.65-1.07 1.73-.93 2.76 1 .08 2.02-.49 2.64-1.25z" />
                </svg>
                <div className="text-left leading-tight">
                  <span className="block text-[8px] tracking-tight text-gray-300 font-medium">Download on the</span>
                  <span className="block text-xs font-bold text-white tracking-tight">App Store</span>
                </div>
              </a>
            </div>
          </div>

        </div>
      </div>

      {/* ===================== ELEGANT WAVE DIVIDER (CUSTOM HEIGHT & CONTOUR) ===================== */}
      <div className="w-full relative select-none overflow-hidden -mb-[1px]">
        {/* Layered Oceanic Blue Wave Curves matching the exact requested height and crests */}
        <svg
          viewBox="0 0 1440 280"
          preserveAspectRatio="none"
          className="w-full h-28 sm:h-36 md:h-48 lg:h-56 block"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Top Sky Blue Accent Wave */}
          <path
            d="M0,65 C140,60 220,150 380,150 C520,150 620,35 760,35 C900,35 980,165 1100,165 C1200,165 1240,18 1360,18 C1400,18 1425,30 1440,35 L1440,281 L0,281 Z"
            fill="#1D4ED8"
            fillOpacity="0.45"
          />
          {/* Mid Royal Blue Wave */}
          <path
            d="M0,50 C120,45 200,165 360,165 C500,165 600,50 740,50 C880,50 960,180 1080,180 C1180,180 1220,30 1340,30 C1390,30 1420,42 1440,48 L1440,281 L0,281 Z"
            fill="#1E40AF"
            fillOpacity="0.78"
          />
          {/* Front Deep Logo Blue Wave */}
          <path
            d="M0,35 C100,30 180,180 340,180 C480,180 580,65 720,65 C860,65 940,195 1060,195 C1160,195 1200,45 1320,45 C1380,45 1420,55 1440,60 L1440,281 L0,281 Z"
            fill="#0A2540"
          />
        </svg>
      </div>

      {/* ===================== DEEP LOGO BLUE BOTTOM BAR ===================== */}
      <div className="w-full bg-[#0A2540] text-white py-4 px-4 sm:px-6 lg:px-8 relative z-30">
        <div className="w-full max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          
          {/* Copyright Text */}
          <p className="text-blue-100 font-medium text-center sm:text-left">
            &copy; 2026 OXRO Private Limited. All rights reserved.
          </p>

          {/* Payment Methods */}
          <div className="flex items-center gap-2 flex-wrap justify-center">
            <span className="text-blue-200/90 text-xs font-medium mr-1">
              We Accept
            </span>

            {/* VISA */}
            <div className="payment-method-badge bg-white px-2.5 py-0.5 rounded shadow-2xs flex items-center justify-center h-6 min-w-[40px]">
              <span className="font-black text-xs italic tracking-tighter text-[#1A1F71]">
                VISA
              </span>
            </div>

            {/* Mastercard */}
            <div className="payment-method-badge bg-white px-2 py-0.5 rounded shadow-2xs flex items-center justify-center h-6 min-w-[38px]">
              <div className="flex items-center -space-x-1.5">
                <div className="w-3.5 h-3.5 rounded-full bg-[#EB001B]" />
                <div className="w-3.5 h-3.5 rounded-full bg-[#F79E1B] opacity-90" />
              </div>
            </div>

            {/* UPI */}
            <div className="payment-method-badge bg-white px-2 py-0.5 rounded shadow-2xs flex items-center justify-center h-6 min-w-[40px]">
              <span className="font-black text-[10px] text-gray-800 tracking-tight">
                UPI
              </span>
            </div>

            {/* Paytm */}
            <div className="payment-method-badge bg-white px-2 py-0.5 rounded shadow-2xs flex items-center justify-center h-6 min-w-[42px]">
              <span className="font-black text-[10px] text-[#002E6E] tracking-tighter">
                Pay<span className="text-[#00BAF2]">tm</span>
              </span>
            </div>
          </div>

        </div>
      </div>

      {/* ===================== ABOUT US MODAL ===================== */}
      {isAboutModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in text-gray-900">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-gray-100 overflow-hidden relative animate-scale-up">
            {/* Header Banner */}
            <div className="bg-gradient-to-r from-brand-orange via-blue-950 to-rose-600 p-6 text-white relative">
              <button
                type="button"
                onClick={() => setIsAboutModalOpen(false)}
                className="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/20 hover:bg-black/40 text-white flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="mb-2">
                <Logo variant="light" />
              </div>
              <h3 className="text-2xl font-black font-display tracking-tight text-white">
                Crave It. Tap It. Love It.
              </h3>
              <p className="text-xs text-white/90 mt-1 max-w-sm">
                Oxro connects you to Bengaluru’s best cloud kitchens, gourmet dine-in restaurants, and exclusive dining deals.
              </p>
            </div>

            {/* Body */}
            <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-3 text-left">
                <div className="p-3 rounded-2xl bg-blue-50 border border-blue-100/60">
                  <Clock className="w-5 h-5 text-brand-orange mb-1.5" />
                  <h4 className="font-extrabold text-xs text-gray-900">30-Min Delivery</h4>
                  <p className="text-[11px] text-gray-600 mt-0.5">Hyperlocal courier routing with live temperature-controlled packing.</p>
                </div>
                <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-100/60">
                  <ShieldCheck className="w-5 h-5 text-emerald-600 mb-1.5" />
                  <h4 className="font-extrabold text-xs text-gray-900">Hygiene First</h4>
                  <p className="text-[11px] text-gray-600 mt-0.5">Every kitchen is audited for certified food preparation standards.</p>
                </div>
                <div className="p-3 rounded-2xl bg-rose-50 border border-rose-100/60">
                  <Heart className="w-5 h-5 text-rose-600 mb-1.5" />
                  <h4 className="font-extrabold text-xs text-gray-900">Zero-Fee Dineout</h4>
                  <p className="text-[11px] text-gray-600 mt-0.5">Reserve premium lounge and terrace tables at ₹0 booking charge.</p>
                </div>
                <div className="p-3 rounded-2xl bg-blue-50 border border-blue-100/60">
                  <Award className="w-5 h-5 text-[#0062E0] mb-1.5" />
                  <h4 className="font-extrabold text-xs text-gray-900">Member Privileges</h4>
                  <p className="text-[11px] text-gray-600 mt-0.5">Flat discounts, chef surprises, and 1+1 offers on food and drinks.</p>
                </div>
              </div>

              <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100 text-xs text-gray-600 space-y-1.5 text-left">
                <p className="font-bold text-gray-900 text-sm">About Oxro</p>
                <p className="leading-relaxed">
                  Founded with a passion for great taste, Oxro empowers diners to enjoy delicious food wherever they are. Whether you crave a late-night biryani, artisanal pizza, or a scenic rooftop table reservation, we have got you covered.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsAboutModalOpen(false)}
                className="w-full py-3 rounded-2xl bg-gray-900 hover:bg-black text-white font-extrabold text-xs transition cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================== OXRO FOUNDATION MODAL ===================== */}
      {isFoundationModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm animate-fade-in text-gray-900">
          <div className="bg-white w-full max-w-xl max-h-[calc(100dvh-1.5rem)] sm:max-h-[calc(100dvh-2rem)] rounded-3xl shadow-2xl border border-gray-100 overflow-hidden relative animate-scale-up flex flex-col">
            {/* Header Banner */}
            <div className="bg-gradient-to-r from-blue-900 via-blue-950 to-[#1E3A8A] p-4 sm:p-5 text-white relative shrink-0">
              <button
                type="button"
                onClick={() => setIsFoundationModalOpen(false)}
                className="absolute top-3 right-3 sm:top-4 sm:right-4 w-9 h-9 rounded-full bg-black/20 hover:bg-black/40 text-white flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="flex items-center gap-2 mb-1.5 pr-10">
                <Heart className="w-5 h-5 fill-white text-white" />
                <span className="text-xs uppercase font-extrabold tracking-wider bg-white/20 px-2 py-0.5 rounded-full">
                  Community Initiative
                </span>
              </div>
              <h3 className="text-xl sm:text-2xl font-black font-display tracking-tight text-white">
                OXRO Foundation
              </h3>
              <p className="text-sm font-extrabold text-amber-300 mt-0.5 font-display tracking-tight">
                Good Food. Brighter Futures.
              </p>
              <p className="text-xs sm:text-sm text-white/90 mt-1 max-w-md leading-relaxed">
                Nourishing young minds and combating child hunger across India.
              </p>
            </div>

            {/* Body */}
            <div className="p-4 sm:p-5 space-y-3 sm:space-y-4 overflow-y-auto min-h-0">
              {/* Featured Illustration */}
              <div className="w-full aspect-[2.69/1] max-h-52 rounded-2xl overflow-hidden bg-blue-50 border border-blue-100">
                <img
                  src="/oxro-foundation-school-meals.webp"
                  alt="OXRO school meal program delivering fresh, nutritious meals to students"
                  className="h-full w-full object-contain"
                  loading="lazy"
                />
              </div>

              {/* Impact Pillars */}
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-2 sm:p-2.5 rounded-xl sm:rounded-2xl bg-blue-50/80 border border-blue-100">
                  <span className="block text-sm sm:text-base font-black text-[#1E3A8A]">100K+</span>
                  <span className="text-[9px] sm:text-[10px] text-gray-600 font-bold block mt-0.5">Nutritious Meals</span>
                </div>
                <div className="p-2 sm:p-2.5 rounded-xl sm:rounded-2xl bg-blue-50/80 border border-blue-100">
                  <span className="block text-sm sm:text-base font-black text-[#1E3A8A]">50+</span>
                  <span className="text-[9px] sm:text-[10px] text-gray-600 font-bold block mt-0.5">Partner Schools</span>
                </div>
                <div className="p-2 sm:p-2.5 rounded-xl sm:rounded-2xl bg-blue-50/80 border border-blue-100">
                  <span className="block text-sm sm:text-base font-black text-[#1E3A8A]">100%</span>
                  <span className="text-[9px] sm:text-[10px] text-gray-600 font-bold block mt-0.5">Direct Impact</span>
                </div>
              </div>

              {/* Description */}
              <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100 text-xs text-gray-600 space-y-1.5 text-left">
                <p className="font-bold text-gray-900 text-sm">Our Mission</p>
                <p className="leading-relaxed">
                  OXRO Foundation works with grassroots partners to deliver freshly prepared, wholesome meals to underprivileged school children and rural communities. Every rupee contributed through the checkout cart directly funds nutritious meals.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsFoundationModalOpen(false)}
                className="w-full py-2.5 sm:py-3 rounded-xl sm:rounded-2xl bg-[#1E3A8A] hover:bg-blue-950 text-white font-extrabold text-xs transition cursor-pointer shadow-md shrink-0"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

    </footer>
  );
};

export default Footer;
