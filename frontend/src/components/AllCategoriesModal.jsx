import React, { useState, useEffect, useRef } from 'react';
import { X, Search, ChevronRight, Sparkles, UtensilsCrossed, Mic } from 'lucide-react';
import { ALL_30_CATEGORIES } from '../data/categoriesData';
import { localImages } from '../assets/images';

const PLACEHOLDER_SUGGESTIONS = [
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

export const AllCategoriesModal = ({
  isOpen,
  onClose,
  onSelectCategory
}) => {
  const [search, setSearch] = useState('');
  const [placeholderIndex, setPlaceholderIndex] = useState(0);
  const [animState, setAnimState] = useState('in'); // 'in' | 'out'
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef(null);

  // Animated placeholder cycling
  useEffect(() => {
    if (search || isListening) return;
    const interval = setInterval(() => {
      setAnimState('out');
      setTimeout(() => {
        setPlaceholderIndex((prev) => (prev + 1) % PLACEHOLDER_SUGGESTIONS.length);
        setAnimState('in');
      }, 250);
    }, 2800);
    return () => clearInterval(interval);
  }, [search, isListening]);

  // Voice Search Handler (Web Speech API)
  const handleVoiceSearch = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Voice search is not supported in this browser. Please use Chrome, Edge, or Safari.');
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
          setSearch(cleanText);
        }
        setIsListening(false);
      };

      recognition.onerror = (event) => {
        console.warn('Voice recognition error:', event.error);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err) {
      console.warn('Speech recognition start failed:', err);
      setIsListening(false);
    }
  };

  // Lock body scroll and listen for ESC key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const filtered = ALL_30_CATEGORIES.filter((cat) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    const matchName = cat.name.toLowerCase().includes(q);
    const matchTagline = cat.tagline?.toLowerCase().includes(q);
    const matchItems = cat.items.some((item) => item.name.toLowerCase().includes(q));
    return matchName || matchTagline || matchItems;
  });

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-5 md:p-8 bg-black/75 backdrop-blur-xl animate-fade-in overflow-y-auto"
    >
      {/* Modal Container */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl sm:rounded-[36px] max-w-6xl w-full max-h-[92vh] sm:max-h-[90vh] overflow-hidden flex flex-col shadow-2xl border border-white/20 transform transition-all duration-300 ease-out scale-100 animate-in fade-in zoom-in-95 my-auto"
      >
        
        {/* Header */}
        <div className="p-4 sm:p-6 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-blue-900 via-brand-orange to-blue-800 text-white shrink-0 shadow-sm relative overflow-hidden">
          <div className="absolute -right-6 -bottom-6 w-32 h-32 rounded-full bg-white/10 blur-xl pointer-events-none" />
          
          <div className="relative z-10 pr-3">
            <div className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full bg-white/20 backdrop-blur-md text-white text-[10px] sm:text-[11px] font-black uppercase tracking-wider mb-1 sm:mb-1.5 border border-white/20">
              <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              <span>Full Directory • 30 Categories</span>
            </div>
            <h2 className="text-xl sm:text-2xl md:text-3xl font-black font-display text-white tracking-tight leading-tight">
              Explore All Categories
            </h2>
            <p className="text-[11px] sm:text-sm text-white/90 font-medium hidden xs:block">
              Click any food card to browse all dishes, authentic varieties & order
            </p>
          </div>

          <button
            onClick={onClose}
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center transition-all hover:scale-105 active:scale-95 shrink-0 relative z-10 border border-white/20"
            title="Close (ESC)"
            aria-label="Close categories directory"
          >
            <X className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </div>

        {/* Live Search Bar */}
        <div className="p-3 sm:p-4 md:p-5 bg-gray-50/90 border-b border-gray-100 shrink-0">
          <div className="relative max-w-2xl mx-auto">
            <Search className="w-4 h-4 text-brand-orange absolute left-3.5 sm:left-4 top-1/2 transform -translate-y-1/2 z-10" />
            
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 sm:pl-11 pr-24 py-2.5 sm:py-3 rounded-full bg-white border-2 border-blue-200/90 hover:border-brand-orange focus:border-brand-orange text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-brand-orange/20 shadow-xs transition-colors"
              autoFocus
            />

            {/* Smooth Animated Rotating Placeholder */}
            {!search && (
              <div className="absolute left-10 sm:left-11 right-24 top-1/2 -translate-y-1/2 pointer-events-none overflow-hidden h-5 flex items-center">
                <span
                  className={`text-xs sm:text-sm font-medium text-gray-400 truncate transition-all duration-300 transform ${
                    animState === 'in' ? 'translate-y-0 opacity-100' : '-translate-y-3 opacity-0'
                  }`}
                >
                  {isListening ? (
                    <span className="text-red-500 font-bold flex items-center gap-1.5 animate-pulse">
                      <span className="w-2 h-2 rounded-full bg-red-500 animate-ping inline-block" />
                      Listening... speak a dish name
                    </span>
                  ) : (
                    PLACEHOLDER_SUGGESTIONS[placeholderIndex]
                  )}
                </span>
              </div>
            )}

            {/* Right Actions: Clear Button + Mic Button */}
            <div className="absolute right-2 sm:right-3 top-1/2 transform -translate-y-1/2 flex items-center gap-1.5 z-10">
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  className="text-gray-400 hover:text-gray-600 text-xs font-bold px-1.5 py-0.5 rounded hover:bg-gray-100 transition"
                  title="Clear search"
                  aria-label="Clear search"
                >
                  ✕
                </button>
              )}

              {/* Mic Icon Button */}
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
                <Mic className={`w-4 h-4 ${isListening ? 'animate-bounce' : ''}`} />
              </button>
            </div>
          </div>
        </div>

        {/* Categories Cards Grid - 2 columns on mobile, 3 on tablet, 4 on desktop */}
        <div className="p-3 sm:p-5 md:p-8 overflow-y-auto flex-1 bg-[#FBFBFC]">
          {filtered.length === 0 ? (
            <div className="py-12 sm:py-16 text-center">
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl sm:rounded-3xl bg-blue-50 text-brand-orange flex items-center justify-center mx-auto mb-3">
                <UtensilsCrossed className="w-7 h-7 sm:w-8 sm:h-8" />
              </div>
              <h3 className="font-extrabold text-base sm:text-lg text-gray-900">No matching food categories</h3>
              <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
                Try searching for another dish like "Chicken Biryani", "Dosa", or "Pasta".
              </p>
              <button
                onClick={() => setSearch('')}
                className="mt-4 px-4 py-2 bg-brand-orange text-white text-xs font-bold rounded-xl shadow-sm active:scale-95 transition"
              >
                Reset Search
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-4 md:gap-5">
              {filtered.map((cat, idx) => (
                <div
                  key={cat.id}
                  onClick={() => {
                    onSelectCategory(cat);
                    onClose();
                  }}
                  className="group relative bg-white rounded-2xl sm:rounded-3xl overflow-hidden border border-gray-200/80 shadow-xs hover:shadow-xl hover:-translate-y-1 sm:hover:-translate-y-1.5 transition-all duration-300 cursor-pointer flex flex-col justify-between active:scale-[0.98]"
                  title={`View ${cat.name} menu`}
                >
                  {/* Top Card Image Banner */}
                  <div className="relative h-28 sm:h-36 w-full overflow-hidden bg-gray-100">
                    <img
                      src={cat.image || localImages.catBiryani}
                      alt={cat.name}
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = localImages.catBiryani;
                      }}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                    
                    {/* Index & Badge */}
                    <div className="absolute top-2 left-2 sm:top-2.5 sm:left-2.5 flex items-center gap-1 bg-black/60 backdrop-blur-md text-white text-[9px] sm:text-[10px] font-black px-1.5 sm:px-2 py-0.5 rounded sm:rounded-lg border border-white/20">
                      <span>#{idx + 1}</span>
                    </div>

                    <div className="absolute top-2 right-2 sm:top-2.5 sm:right-2.5 bg-gradient-to-r from-brand-orange to-blue-800 text-white text-[9px] sm:text-[11px] font-black px-2 sm:px-2.5 py-0.5 rounded-full shadow-md">
                      <span>{cat.items.length} items</span>
                    </div>

                    {/* Category Title on image bottom */}
                    <div className="absolute bottom-2 left-2.5 right-2.5 sm:bottom-2.5 sm:left-3 sm:right-3">
                      <h3 className="font-black text-sm sm:text-base md:text-lg text-white font-display tracking-tight drop-shadow-md truncate">
                        {cat.name}
                      </h3>
                    </div>
                  </div>

                  {/* Card Content */}
                  <div className="p-2.5 sm:p-3.5 flex flex-col justify-between flex-1 bg-white">
                    <p className="text-[11px] sm:text-xs text-gray-500 line-clamp-1 sm:line-clamp-2 font-medium leading-relaxed">
                      {cat.tagline || `${cat.items.length} authentic varieties and chef specialties`}
                    </p>

                    {/* Preview dish pills */}
                    <div className="flex flex-wrap gap-1 mt-2">
                      {cat.items.slice(0, 2).map((dish) => (
                        <span
                          key={dish.id}
                          className="text-[9px] sm:text-[10px] font-bold px-1.5 sm:px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-100 truncate max-w-[85px] sm:max-w-[120px]"
                        >
                          {dish.name}
                        </span>
                      ))}
                      {cat.items.length > 2 && (
                        <span className="text-[9px] sm:text-[10px] font-bold px-1 sm:px-1.5 py-0.5 rounded bg-gray-100 text-gray-500">
                          +{cat.items.length - 2}
                        </span>
                      )}
                    </div>

                    {/* Bottom Action */}
                    <div className="mt-2.5 sm:mt-3.5 pt-2 sm:pt-2.5 border-t border-gray-100 flex items-center justify-between text-[11px] sm:text-xs font-black text-brand-orange group-hover:text-blue-900 transition-colors">
                      <span className="truncate">Explore menu</span>
                      <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 group-hover:translate-x-1 transition-transform shrink-0" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-3 sm:p-4 px-4 sm:px-6 border-t border-gray-100 bg-white flex items-center justify-between shrink-0 gap-3">
          <span className="text-[11px] sm:text-xs text-gray-500 font-semibold truncate">
            Showing <strong className="text-gray-900">{filtered.length}</strong> of 30 categories
          </span>
          <button
            onClick={onClose}
            className="px-4 sm:px-5 py-2 rounded-xl bg-gray-900 hover:bg-black text-white text-xs font-bold transition-colors shadow-sm shrink-0 active:scale-95"
          >
            Close Directory
          </button>
        </div>

      </div>
    </div>
  );
};

export default AllCategoriesModal;

