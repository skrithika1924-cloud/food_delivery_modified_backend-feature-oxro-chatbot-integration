import React, { useState, useEffect, useRef } from 'react';
import { MapPin, Search, ChevronDown, Utensils, ShoppingBasket, Soup, ArrowRight, Sparkles, Mic } from 'lucide-react';
import Logo from './Logo';
import { localImages } from '../assets/images';

const HERO_PLACEHOLDER_SUGGESTIONS = [
  'Search for "Biryani"',
  'Search for "Dosa"',
  'Search for "Burger"',
  'Search for "Pizza"',
  'Search for "Chicken Biryani"',
  'Search for "Paneer Butter Masala"',
  'Search for "Ice cream"',
  'Search for "Cakes & Desserts"',
  'Search for "Rolls & Wraps"'
];

export const HeroSection = ({
  searchQuery,
  setSearchQuery,
  selectedLocation,
  onOpenLocationModal,
  onSelectService,
  activeService,
}) => {
  const [placeholderIndex, setPlaceholderIndex] = useState(0);
  const [animState, setAnimState] = useState('in');
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef(null);

  // Animated placeholder cycle
  useEffect(() => {
    if (searchQuery || isListening) return;
    const interval = setInterval(() => {
      setAnimState('out');
      setTimeout(() => {
        setPlaceholderIndex((prev) => (prev + 1) % HERO_PLACEHOLDER_SUGGESTIONS.length);
        setAnimState('in');
      }, 250);
    }, 2800);
    return () => clearInterval(interval);
  }, [searchQuery, isListening]);

  // Voice Search Handler
  const handleVoiceSearch = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Voice search is not supported in this browser. Please try Chrome, Edge, or Safari.');
      return;
    }

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = 'en-IN';
      recognition.continuous = false;
      recognition.interimResults = false;

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          const cleanText = transcript.replace(/[.,!?]+$/, '').trim();
          setSearchQuery(cleanText);
        }
        setIsListening(false);
      };

      recognition.onerror = () => {
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err) {
      console.warn('Speech recognition start error:', err);
      setIsListening(false);
    }
  };
  return (
    <section className="relative overflow-hidden pt-24 pb-14 sm:pt-28 sm:pb-16 lg:pt-36 lg:pb-24 hero-gradient text-white select-none w-full">
      
      {/* Background Decorative Ambient Elements */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* Radiant top-right sunburst glow */}
        <div className="absolute -top-32 -right-32 w-[450px] sm:w-[650px] h-[450px] sm:h-[650px] bg-[#1E3A8A]/25 rounded-full blur-[100px] sm:blur-[120px]" />
        <div className="absolute top-1/2 -left-40 w-[350px] sm:w-[500px] h-[350px] sm:h-[500px] bg-[#1D4ED8]/30 rounded-full blur-[80px] sm:blur-[100px]" />

        {/* Floating basil leaves & tomato accent micro-decorations */}
        <div className="absolute top-24 left-[8%] w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-emerald-500/80 blur-[0.5px] rotate-45 animate-float opacity-70" />
        <div className="absolute top-48 left-[45%] w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-red-500/90 shadow-md animate-float-slow opacity-80" />
        <div className="absolute top-16 right-[25%] sm:right-[35%] w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-emerald-600/70 rotate-12 animate-float opacity-65" />
        <div className="absolute bottom-20 left-[25%] sm:left-[30%] w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full bg-red-400/70 animate-pulse-subtle opacity-60" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          
          {/* Left Column: Headlines, Search & Service Badges */}
          <div className="lg:col-span-7 space-y-5 sm:space-y-7 text-left">
            
            {/* Top Subtitle */}
            <div className="inline-flex items-center gap-2">
              <span className="text-[11px] sm:text-xs md:text-sm font-extrabold uppercase tracking-[0.2em] sm:tracking-[0.25em] text-white/90 drop-shadow-sm">
                YOUR EVERYDAY FOOD PARTNER
              </span>
            </div>

            {/* Giant Bold Headline */}
            <h1 className="text-3xl xs:text-4xl sm:text-6xl xl:text-7xl font-black tracking-tight leading-[1.1] text-white font-display drop-shadow-md">
              Crave It. <br />
              Tap It. <span className="text-[#93C5FD]">Love It.</span>
            </h1>

            {/* Supporting Description */}
            <p className="text-xs xs:text-sm sm:text-lg lg:text-xl text-white/95 max-w-xl font-medium leading-relaxed drop-shadow-sm">
              From delicious restaurant meals to chef specialties, get everything you crave delivered hot to your doorstep.
            </p>

            {/* Dual Search Bar Container */}
            <div className="bg-white rounded-2xl sm:rounded-full p-1.5 xs:p-2 sm:p-2.5 shadow-2xl flex flex-col sm:flex-row items-stretch sm:items-center gap-1.5 sm:gap-0 max-w-2xl border border-white/40">
              
              {/* Location Picker Segment */}
              <button
                type="button"
                onClick={onOpenLocationModal}
                className="w-full sm:w-auto flex items-center justify-between sm:justify-start gap-2.5 px-3 sm:px-4 py-2 text-gray-700 hover:text-brand-orange transition-colors text-xs sm:text-sm font-semibold text-left shrink-0 cursor-pointer border-b sm:border-b-0 border-gray-100 pb-2 sm:pb-2"
                aria-label="Select delivery location"
              >
                <div className="flex items-center gap-2.5 truncate">
                  <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-brand-orange shrink-0">
                    <MapPin className="w-4 h-4 stroke-[2.5]" />
                  </div>
                  <div className="flex flex-col min-w-0 text-left">
                    <span className="text-[10px] uppercase font-bold text-gray-400 leading-tight">
                      Delivering to
                    </span>
                    <span className="truncate max-w-[190px] sm:max-w-[170px] text-xs sm:text-sm font-extrabold text-gray-800">
                      {selectedLocation || 'Select location'}
                    </span>
                  </div>
                </div>
                <ChevronDown className="w-4 h-4 text-gray-400 shrink-0 ml-1" />
              </button>

              {/* Vertical Divider (Desktop) */}
              <div className="hidden sm:block w-[1.5px] h-8 bg-gray-200 mx-1 shrink-0" />

              {/* Search Input Segment */}
              <div className="w-full flex-1 flex items-center gap-2 px-3 py-1 sm:py-0 relative">
                <Search className="w-4 h-4 sm:w-5 sm:h-5 text-brand-orange shrink-0 z-10" />
                
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      const el = document.getElementById('food-section');
                      if (el) el.scrollIntoView({ behavior: 'smooth' });
                    }
                  }}
                  className="w-full bg-transparent text-gray-900 text-xs sm:text-base font-semibold focus:outline-none py-1.5 pr-16 z-10"
                  aria-label="Search restaurants and dishes"
                />

                {/* Animated Rotating Placeholder */}
                {!searchQuery && (
                  <div className="absolute left-9 sm:left-10 right-16 top-1/2 -translate-y-1/2 pointer-events-none overflow-hidden h-5 flex items-center">
                    <span
                      className={`text-xs sm:text-base font-medium text-gray-400 truncate transition-all duration-300 transform ${
                        animState === 'in' ? 'translate-y-0 opacity-100' : '-translate-y-3 opacity-0'
                      }`}
                    >
                      {isListening ? (
                        <span className="text-red-500 font-bold flex items-center gap-1.5 animate-pulse">
                          <span className="w-2 h-2 rounded-full bg-red-500 animate-ping inline-block" />
                          Listening... speak dish name
                        </span>
                      ) : (
                        HERO_PLACEHOLDER_SUGGESTIONS[placeholderIndex]
                      )}
                    </span>
                  </div>
                )}

                {/* Clear + Mic Buttons */}
                <div className="flex items-center gap-1 shrink-0 z-10">
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="text-xs bg-gray-200 hover:bg-gray-300 text-gray-600 rounded-full w-5 h-5 flex items-center justify-center shrink-0 transition"
                      aria-label="Clear search"
                    >
                      ✕
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleVoiceSearch}
                    className={`p-1.5 sm:p-2 rounded-full transition-all active:scale-90 flex items-center justify-center cursor-pointer ${
                      isListening
                        ? 'bg-red-500 text-white animate-pulse shadow-md ring-2 ring-red-300'
                        : 'text-brand-orange hover:bg-blue-100 bg-blue-50 hover:text-blue-900'
                    }`}
                    title={isListening ? 'Listening... click to stop' : 'Search by voice'}
                    aria-label="Voice Search"
                  >
                    <Mic className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${isListening ? 'animate-bounce' : ''}`} />
                  </button>
                </div>
              </div>

            </div>

            {/* Service Selection Action Cards (Food Delivery, Dineout, Hot Offers) */}
            <div className="pt-2 grid grid-cols-3 gap-1.5 xs:gap-2 sm:gap-4 max-w-xl">
              
              {/* 1. Food Delivery */}
              <div
                onClick={() => onSelectService('food')}
                className={`cursor-pointer group rounded-xl sm:rounded-2xl p-2 xs:p-2.5 sm:p-4 transition-all duration-300 transform hover:-translate-y-1 ${
                  activeService === 'food'
                    ? 'bg-white shadow-xl ring-2 ring-[#93C5FD]'
                    : 'bg-white/95 hover:bg-white shadow-lg'
                }`}
              >
                <div className="w-8 h-8 xs:w-10 xs:h-10 sm:w-12 sm:h-12 rounded-lg xs:rounded-xl sm:rounded-2xl bg-gradient-to-br from-[#0A2540] to-[#1E3A8A] flex items-center justify-center text-white mb-1.5 sm:mb-2 shadow-md group-hover:scale-105 transition-transform">
                  <Utensils className="w-4 h-4 xs:w-5 xs:h-5 sm:w-6 sm:h-6" />
                </div>
                <h4 className="text-gray-900 font-bold text-[11px] xs:text-xs sm:text-base tracking-tight leading-tight">
                  Food Delivery
                </h4>
                <p className="text-gray-500 text-[9px] xs:text-[10px] sm:text-xs mt-0.5 font-medium truncate">
                  From Restaurants
                </p>
              </div>

              {/* 2. Dineout */}
              <div
                onClick={() => onSelectService('dineout')}
                className={`cursor-pointer group rounded-xl sm:rounded-2xl p-2 xs:p-2.5 sm:p-4 transition-all duration-300 transform hover:-translate-y-1 ${
                  activeService === 'dineout'
                    ? 'bg-white shadow-xl ring-2 ring-[#93C5FD]'
                    : 'bg-white/95 hover:bg-white shadow-lg'
                }`}
              >
                <div className="w-8 h-8 xs:w-10 xs:h-10 sm:w-12 sm:h-12 rounded-lg xs:rounded-xl sm:rounded-2xl bg-gradient-to-br from-[#0A2540] to-[#1E3A8A] flex items-center justify-center text-white mb-1.5 sm:mb-2 shadow-md group-hover:scale-105 transition-transform">
                  <Soup className="w-4 h-4 xs:w-5 xs:h-5 sm:w-6 sm:h-6" />
                </div>
                <h4 className="text-gray-900 font-bold text-[11px] xs:text-xs sm:text-base tracking-tight leading-tight">
                  Dineout
                </h4>
                <p className="text-gray-500 text-[9px] xs:text-[10px] sm:text-xs mt-0.5 font-medium truncate">
                  Eat Out & Save
                </p>
              </div>

              {/* 3. Special Offers */}
              <div
                onClick={() => onSelectService('offers')}
                className={`cursor-pointer group rounded-xl sm:rounded-2xl p-2 xs:p-2.5 sm:p-4 transition-all duration-300 transform hover:-translate-y-1 ${
                  activeService === 'offers'
                    ? 'bg-white shadow-xl ring-2 ring-[#93C5FD]'
                    : 'bg-white/95 hover:bg-white shadow-lg'
                }`}
              >
                <div className="w-8 h-8 xs:w-10 xs:h-10 sm:w-12 sm:h-12 rounded-lg xs:rounded-xl sm:rounded-2xl bg-gradient-to-br from-amber-500 to-yellow-500 flex items-center justify-center text-white mb-1.5 sm:mb-2 shadow-md group-hover:scale-105 transition-transform">
                  <Sparkles className="w-4 h-4 xs:w-5 xs:h-5 sm:w-6 sm:h-6" />
                </div>
                <h4 className="text-gray-900 font-bold text-[11px] xs:text-xs sm:text-base tracking-tight leading-tight">
                  Hot Offers
                </h4>
                <p className="text-gray-500 text-[9px] xs:text-[10px] sm:text-xs mt-0.5 font-medium truncate">
                  Flat Deals & Combos
                </p>
              </div>

            </div>

          </div>

          {/* Right Column: 3D Smartphone + Floating Service Badges + Foreground Feast */}
          <div className="lg:col-span-5 relative mt-6 lg:mt-0 flex flex-col items-center justify-center w-full overflow-hidden sm:overflow-visible">
            
            {/* The Visual Container */}
            <div className="relative w-full max-w-[290px] xs:max-w-[380px] sm:max-w-[480px] h-[370px] xs:h-[440px] sm:h-[540px] flex items-center justify-center">
              
              {/* Glowing Aura Behind Phone */}
              <div className="absolute inset-0 m-auto w-48 xs:w-56 sm:w-72 h-48 xs:h-56 sm:h-72 rounded-full bg-[#1D4ED8]/35 blur-3xl pointer-events-none" />

              {/* 3D Tilted Smartphone Mockup */}
              <div 
                className="relative z-10 w-52 xs:w-64 sm:w-72 h-[350px] xs:h-[410px] sm:h-[460px] bg-gradient-to-b from-gray-900 via-zinc-900 to-black rounded-[32px] sm:rounded-[42px] p-2 xs:p-2.5 sm:p-3 shadow-2xl border-[3.5px] sm:border-[5px] border-zinc-700/80 transform rotate-[-5deg] sm:rotate-[-7deg] hover:rotate-[-2deg] transition-transform duration-500"
                style={{
                  boxShadow: '0 30px 60px -12px rgba(0,0,0,0.6), 0 18px 36px -18px rgba(0,0,0,0.5)'
                }}
              >
                {/* Smartphone Dynamic Island / Speaker Notch */}
                <div className="absolute top-4 sm:top-5 left-1/2 transform -translate-x-1/2 w-20 sm:w-24 h-3.5 sm:h-4 bg-black rounded-full z-20 flex items-center justify-end px-2">
                  <div className="w-2 sm:w-2.5 h-2 sm:h-2.5 rounded-full bg-blue-950/80 border border-blue-800/40" />
                </div>

                {/* Smartphone Screen Content */}
                <div className="w-full h-full rounded-[28px] sm:rounded-[34px] overflow-hidden bg-gradient-to-br from-[#0A2540] via-[#1E3A8A] to-[#1D4ED8] flex flex-col items-center justify-center relative p-4 sm:p-6 text-center">
                  
                  {/* Subtle inner grid pattern */}
                  <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]" />

                  {/* Big Glowing 3D Brand Logo on Screen */}
                  <div className="relative z-10 flex flex-col items-center">
                    <Logo size="lg" className="scale-95 sm:scale-110 drop-shadow-2xl mb-3 sm:mb-4" />
                    <span className="text-2xl sm:text-3xl font-black tracking-tight text-white font-display lowercase">
                      oxro
                    </span>
                    <span className="text-[10px] sm:text-xs uppercase font-bold tracking-widest text-white/80 mt-1">
                      Always Fast • Always Hot
                    </span>

                    {/* Order in progress preview chip */}
                    <div className="mt-5 sm:mt-8 bg-white/20 backdrop-blur-md rounded-2xl px-3 sm:px-4 py-2 sm:py-2.5 flex items-center gap-2.5 sm:gap-3 border border-white/30 text-left shadow-lg w-full max-w-[210px]">
                      <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-emerald-500 flex items-center justify-center text-white text-xs font-bold shrink-0">
                        ✓
                      </div>
                      <div className="overflow-hidden">
                        <p className="text-[10px] sm:text-[11px] font-bold text-white truncate">Order in kitchen</p>
                        <p className="text-[9px] sm:text-[10px] text-white/80 truncate">Arriving in 18 mins</p>
                      </div>
                    </div>
                  </div>

                </div>
              </div>

              {/* Floating Badge 1: FOOD (Top Left of Phone) */}
              <div 
                onClick={() => onSelectService('food')}
                className="absolute -top-2 left-0 sm:left-2 z-20 bg-white rounded-2xl p-2 sm:p-2.5 shadow-2xl flex items-center gap-2 sm:gap-2.5 cursor-pointer transform hover:scale-105 transition-all border border-blue-100 animate-float scale-90 sm:scale-100 origin-top-left"
              >
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl overflow-hidden shadow-inner bg-blue-50 shrink-0">
                  <img
                    src={localImages.heroBurger}
                    alt="Burger"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = localImages.catBurger;
                    }}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="pr-1.5 sm:pr-2">
                  <span className="inline-block text-[10px] sm:text-[11px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-blue-100 text-brand-orange">
                    Food
                  </span>
                  <p className="text-[11px] sm:text-xs font-bold text-gray-900 mt-0.5">Juicy Burgers</p>
                </div>
              </div>

              {/* Floating Badge 2: OFFERS (Top Right of Phone) */}
              <div 
                onClick={() => onSelectService('offers')}
                className="absolute top-2 sm:top-4 right-0 sm:-right-2 z-20 bg-white rounded-2xl p-2 sm:p-2.5 shadow-2xl flex items-center gap-2 sm:gap-2.5 cursor-pointer transform hover:scale-105 transition-all border border-blue-100 animate-float-slow scale-90 sm:scale-100 origin-top-right"
              >
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl overflow-hidden shadow-inner bg-amber-50 shrink-0">
                  <img
                    src={localImages.dishPizza}
                    alt="Hot Offers"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = localImages.catPizza;
                    }}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="pr-1.5 sm:pr-2">
                  <span className="inline-block text-[10px] sm:text-[11px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-amber-100 text-amber-700">
                    Offers
                  </span>
                  <p className="text-[11px] sm:text-xs font-bold text-gray-900 mt-0.5">Flat 50% OFF</p>
                </div>
              </div>

              {/* Floating Badge 3: DINEOUT (Center-Right of Phone) */}
              <div 
                onClick={() => onSelectService('dineout')}
                className="absolute top-36 sm:top-48 right-0 sm:-right-4 z-20 bg-white rounded-2xl p-2 sm:p-2.5 shadow-2xl flex items-center gap-2 sm:gap-2.5 cursor-pointer transform hover:scale-105 transition-all border border-blue-100 animate-float scale-90 sm:scale-100 origin-center-right"
              >
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl overflow-hidden shadow-inner bg-rose-50 shrink-0">
                  <img
                    src={localImages.heroDineout}
                    alt="Dineout"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = localImages.dineSeafood;
                    }}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="pr-1.5 sm:pr-2">
                  <span className="inline-block text-[10px] sm:text-[11px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-rose-100 text-rose-600">
                    Dineout
                  </span>
                  <p className="text-[11px] sm:text-xs font-bold text-gray-900 mt-0.5">Save 25% Off</p>
                </div>
              </div>

              {/* Animated Food Delivery Rider in Motion (Clean, Good & Elegant Design) */}
              <div className="absolute -bottom-6 left-0 right-0 z-30 flex flex-col items-center pointer-events-auto">
                
                {/* Road Track & Delivery Scooter Stage */}
                <div className="relative w-full max-w-[320px] xs:max-w-[360px] sm:max-w-[420px] h-24 sm:h-32 flex items-center justify-center overflow-hidden">
                  
                  {/* Soft Forward Ambient Headlight Beam */}
                  <div className="absolute right-6 top-8 w-40 h-12 bg-gradient-to-r from-amber-200/40 via-amber-100/15 to-transparent rounded-full blur-md pointer-events-none transform rotate-[2deg]" />

                  {/* Minimal, Elegant Speed Streaks */}
                  <div className="absolute left-6 top-8 w-12 h-0.5 bg-white/60 rounded-full animate-wind" />
                  <div className="absolute left-2 top-14 w-16 h-0.5 bg-white/40 rounded-full animate-wind [animation-delay:0.3s]" />
                  <div className="absolute left-8 top-18 w-10 h-0.5 bg-amber-200/50 rounded-full animate-wind [animation-delay:0.5s]" />

                  {/* Elegant Delivery Scooter & Rider (Gentle floating motion) */}
                  <div className="relative z-20 animate-scooter-bob flex items-center justify-center">
                    
                    {/* Steaming Food Aroma */}
                    <div className="absolute -top-3 left-6 pointer-events-none">
                      <span className="block text-xs opacity-75 animate-steam">♨️</span>
                    </div>

                    {/* Simple & Elegant Vector Illustration */}
                    <svg
                      className="w-44 xs:w-52 sm:w-60 h-24 sm:h-32 drop-shadow-[0_14px_24px_rgba(0,0,0,0.35)]"
                      viewBox="0 0 200 105"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <defs>
                        {/* Smooth Brand Orange Gradient */}
                        <linearGradient id="elOrange" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#FF7A00" />
                          <stop offset="100%" stopColor="#FF4500" />
                        </linearGradient>

                        {/* Elegant Dark Slate */}
                        <linearGradient id="elDark" x1="0%" y1="0%" x2="0%" y2="100%">
                          <stop offset="0%" stopColor="#1E293B" />
                          <stop offset="100%" stopColor="#0F172A" />
                        </linearGradient>

                        {/* Visor Glint */}
                        <linearGradient id="elVisor" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#93C5FD" />
                          <stop offset="100%" stopColor="#0369A1" />
                        </linearGradient>

                        {/* Soft Headlight Beam */}
                        <linearGradient id="elBeam" x1="0%" y1="50%" x2="100%" y2="50%">
                          <stop offset="0%" stopColor="rgba(254, 243, 199, 0.9)" />
                          <stop offset="60%" stopColor="rgba(254, 243, 199, 0.25)" />
                          <stop offset="100%" stopColor="rgba(254, 243, 199, 0)" />
                        </linearGradient>
                      </defs>

                      {/* --- SOFT GROUND SPEED LINES --- */}
                      <path d="M12 94 H45" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" strokeLinecap="round" />
                      <path d="M60 94 H120" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" strokeLinecap="round" />
                      <path d="M135 94 H190" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" strokeLinecap="round" />

                      {/* --- REAR WHEEL --- */}
                      <g className="animate-spin" style={{ transformOrigin: '42px 84px', animationDuration: '0.6s' }}>
                        <circle cx="42" cy="84" r="14" fill="#1E293B" stroke="#334155" strokeWidth="2" />
                        <circle cx="42" cy="84" r="9" fill="#0F172A" />
                        <circle cx="42" cy="84" r="4.5" fill="url(#elOrange)" />
                        <circle cx="42" cy="84" r="1.5" fill="#FFFFFF" />
                      </g>

                      {/* --- FRONT WHEEL --- */}
                      <g className="animate-spin" style={{ transformOrigin: '158px 84px', animationDuration: '0.6s' }}>
                        <circle cx="158" cy="84" r="14" fill="#1E293B" stroke="#334155" strokeWidth="2" />
                        <circle cx="158" cy="84" r="9" fill="#0F172A" />
                        <circle cx="158" cy="84" r="4.5" fill="url(#elOrange)" />
                        <circle cx="158" cy="84" r="1.5" fill="#FFFFFF" />
                      </g>

                      {/* --- ELEGANT SCOOTER BODY --- */}
                      {/* Rear Fender */}
                      <path d="M28 80 C30 68 48 66 56 74" stroke="url(#elOrange)" strokeWidth="4" strokeLinecap="round" />

                      {/* Minimalist Floorboard Deck */}
                      <rect x="66" y="81" width="56" height="5" rx="2.5" fill="#0F172A" />
                      <line x1="72" y1="83.5" x2="116" y2="83.5" stroke="url(#elOrange)" strokeWidth="1.5" strokeLinecap="round" />

                      {/* Rear Sculpted Body Shell */}
                      <path
                        d="M36 76 C40 64 58 60 76 64 L86 68 L86 82 L50 82 Z"
                        fill="url(#elOrange)"
                      />

                      {/* Scooter Ergonomic Saddle */}
                      <rect x="48" y="58" width="38" height="7" rx="3.5" fill="#0F172A" />

                      {/* Front Steering Column & Fork */}
                      <line x1="158" y1="84" x2="140" y2="44" stroke="#E2E8F0" strokeWidth="3.5" strokeLinecap="round" />

                      {/* Front Curved Shield / Cowl */}
                      <path
                        d="M120 81 L138 56 L144 44 L136 44 L114 74 Z"
                        fill="url(#elOrange)"
                      />

                      {/* Front Mudguard */}
                      <path d="M146 76 C150 68 166 68 170 76" stroke="url(#elOrange)" strokeWidth="3.5" strokeLinecap="round" />

                      {/* Handlebars */}
                      <path d="M130 42 H146" stroke="#0F172A" strokeWidth="3" strokeLinecap="round" />
                      <circle cx="146" cy="42" r="2" fill="#E2E8F0" />

                      {/* Round LED Headlamp */}
                      <circle cx="146" cy="47" r="3.5" fill="#FEF08A" stroke="#FFFFFF" strokeWidth="1" />
                      {/* Soft Forward Beam */}
                      <polygon points="149,47 200,38 200,58 149,49" fill="url(#elBeam)" />

                      {/* --- OXRO THERMAL DELIVERY CASE --- */}
                      <g>
                        {/* Delivery Box Base */}
                        <rect x="18" y="40" width="30" height="30" rx="7" fill="url(#elOrange)" stroke="#FFFFFF" strokeWidth="1.5" />
                        {/* Top Cap */}
                        <rect x="20" y="41" width="26" height="6" rx="2.5" fill="#0F172A" />
                        {/* Clean Brand Badge */}
                        <circle cx="33" cy="57" r="5.5" fill="#FFFFFF" />
                        <circle cx="34.5" cy="56" r="2.5" fill="#0080FF" />
                        <text x="25" y="66" fill="#FFFFFF" fontSize="5.5" fontWeight="900" fontFamily="sans-serif">oxro</text>
                      </g>

                      {/* --- THE COURIER RIDER --- */}
                      {/* Leg & Shoe */}
                      <path
                        d="M74 65 L96 72 L106 82"
                        stroke="#0F172A"
                        strokeWidth="7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <rect x="100" y="80" width="12" height="4" rx="2" fill="#0F172A" />

                      {/* Torso & Stylish Jacket */}
                      <path
                        d="M72 62 L90 44 L110 46 L100 66 Z"
                        fill="#0F172A"
                      />
                      {/* Signature Orange Diagonal Accent */}
                      <path
                        d="M78 58 L92 45 L104 47 L94 62 Z"
                        fill="url(#elOrange)"
                      />

                      {/* Arm & Hand */}
                      <path
                        d="M94 45 L116 52 L136 43"
                        stroke="#0F172A"
                        strokeWidth="5.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <circle cx="136" cy="43" r="2.5" fill="#0F172A" />

                      {/* Helmet with Glossy Visor */}
                      <circle cx="98" cy="28" r="11" fill="url(#elOrange)" stroke="#FFFFFF" strokeWidth="1.2" />
                      {/* Dark Curved Visor */}
                      <path
                        d="M98 25 C104 25 109 28 109 33 L100 34 Z"
                        fill="#0F172A"
                      />
                      {/* Curved Visor Reflection */}
                      <path
                        d="M100 26 C103 26 107 28 107 31"
                        stroke="#93C5FD"
                        strokeWidth="1.2"
                        strokeLinecap="round"
                      />
                    </svg>

                  </div>

                  {/* Ground Road Line with Animated Fast Moving Lane Stripes */}
                  <div className="absolute bottom-1 left-0 right-0 h-4 flex flex-col justify-end">
                    {/* Asphalt base */}
                    <div className="w-full h-1.5 bg-black/40 rounded-full" />
                    {/* Fast Dashed Lane Markers moving in continuous loop */}
                    <div className="relative w-[200%] h-1 overflow-hidden flex animate-road-dash">
                      <div className="w-1/2 flex justify-around">
                        <span className="w-8 h-1 bg-amber-300/90 rounded-full" />
                        <span className="w-8 h-1 bg-amber-300/90 rounded-full" />
                        <span className="w-8 h-1 bg-amber-300/90 rounded-full" />
                        <span className="w-8 h-1 bg-amber-300/90 rounded-full" />
                        <span className="w-8 h-1 bg-amber-300/90 rounded-full" />
                      </div>
                      <div className="w-1/2 flex justify-around">
                        <span className="w-8 h-1 bg-amber-300/90 rounded-full" />
                        <span className="w-8 h-1 bg-amber-300/90 rounded-full" />
                        <span className="w-8 h-1 bg-amber-300/90 rounded-full" />
                        <span className="w-8 h-1 bg-amber-300/90 rounded-full" />
                        <span className="w-8 h-1 bg-amber-300/90 rounded-full" />
                      </div>
                    </div>
                  </div>

                </div>

              </div>

            </div>

          </div>

        </div>
      </div>

      {/* Bottom Wave / Curved Transition to Page Content */}
      <div className="absolute bottom-0 left-0 right-0 h-6 bg-[#F8F9FA] rounded-t-[32px]" />
    </section>
  );
};

export default HeroSection;
