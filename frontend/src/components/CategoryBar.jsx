import React from 'react';
import { ALL_30_CATEGORIES } from '../data/categoriesData';
import { localImages } from '../assets/images';
import { ChevronRight, Sparkles, Percent } from 'lucide-react';

export const CategoryBar = ({
  selectedCategory,
  setSelectedCategory,
  onSelectCategory,
  onOpenAllCategories,
  onOpenOffers
}) => {
  // Show popular categories on home + See All as the last card
  const DISPLAY_CATEGORIES = ALL_30_CATEGORIES.slice(0, 7);

  const handleCategoryClick = (cat) => {
    if (onSelectCategory) {
      onSelectCategory(cat);
    } else if (setSelectedCategory) {
      setSelectedCategory(cat.id);
    }
  };

  const handleSeeAll = () => {
    if (onOpenAllCategories) {
      onOpenAllCategories();
    } else if (setSelectedCategory) {
      setSelectedCategory('all');
    }
  };

  return (
    <section className="py-4 sm:py-6 max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 w-full">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 sm:mb-5">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-gray-900 font-display tracking-tight">
              What's on your mind?
            </h2>
            <span className="inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-black px-2 sm:px-2.5 py-0.5 rounded-full bg-blue-100 text-brand-orange uppercase tracking-wider">
              <Sparkles className="w-3 h-3" />
              30 Categories
            </span>
          </div>
          <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
            Tap any food to view all dishes, authentic varieties & place your order
          </p>
        </div>
        
        {/* See all button */}
        <button
          onClick={handleSeeAll}
          className="self-start sm:self-auto inline-flex items-center gap-1.5 text-xs sm:text-sm font-extrabold text-brand-orange hover:text-blue-900 transition-colors bg-blue-50 hover:bg-blue-100 px-3.5 py-1.5 sm:py-2 rounded-full border border-blue-200 shadow-xs active:scale-95 min-h-[38px]"
        >
          <span>See all 30</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Categories scroll strip with Best Offers in first position */}
      <div className="w-full overflow-x-auto no-scrollbar py-2 px-1">
        <div className="flex items-center justify-between min-w-max md:min-w-0 w-full gap-2.5 sm:gap-4 lg:gap-6">
          
          {/* Best Offers Circle in 1st Position */}
          <button
            onClick={onOpenOffers}
            className="flex flex-col items-center gap-1.5 sm:gap-2 group shrink-0 transition-transform hover:scale-105 active:scale-95 cursor-pointer text-left focus:outline-none"
            title="Explore Hot Offers & Mega Food Deals"
          >
            <div
              className="w-16 h-16 xs:w-20 xs:h-20 sm:w-24 sm:h-24 aspect-square shrink-0 rounded-full flex flex-col items-center justify-center transition-all duration-300 shadow-md bg-gradient-to-br from-rose-500 via-[#1E3A8A] to-amber-400 text-white border-2 border-rose-300 group-hover:border-brand-orange group-hover:shadow-lg relative overflow-hidden"
            >
              {/* Subtle ambient gleam reflection */}
              <div className="absolute -top-6 -right-6 w-16 h-16 bg-white/25 rounded-full blur-sm pointer-events-none" />
              
              {/* Center icon badge */}
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center transition-transform group-hover:scale-110 bg-white/20 backdrop-blur-xs text-white shadow-inner">
                <Percent className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.8]" />
              </div>

              {/* Offer Pill */}
              <span className="text-[9px] xs:text-[10px] sm:text-[11px] font-black tracking-tight mt-0.5 sm:mt-1 bg-white text-rose-600 px-2 py-0.5 rounded-full shadow-xs">
                50% OFF
              </span>
            </div>

            <div className="text-center max-w-[70px] xs:max-w-[85px] sm:max-w-[96px]">
              <span className="text-xs sm:text-sm font-bold text-gray-800 group-hover:text-brand-orange transition-colors block truncate">
                Best Offers
              </span>
              <span className="text-[10px] text-gray-400 font-medium block truncate">
                Discounts
              </span>
            </div>
          </button>
          {DISPLAY_CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => handleCategoryClick(cat)}
                className="flex flex-col items-center gap-1.5 sm:gap-2 group shrink-0 transition-transform hover:scale-105 active:scale-95 cursor-pointer text-left focus:outline-none"
                title={`Open ${cat.name} dishes page`}
              >
                <div
                  className={`w-16 h-16 xs:w-20 xs:h-20 sm:w-24 sm:h-24 aspect-square shrink-0 rounded-full overflow-hidden shadow-md transition-all duration-300 relative ${
                    isSelected
                      ? 'ring-4 ring-brand-orange shadow-glow'
                      : 'group-hover:shadow-lg border-2 border-transparent'
                  }`}
                >
                  <img
                    src={cat.image || localImages.catBiryani}
                    alt={cat.name}
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = localImages.catBiryani;
                    }}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors" />
                </div>
                <div className="text-center max-w-[70px] xs:max-w-[85px] sm:max-w-[96px]">
                  <span
                    className={`text-xs sm:text-sm font-semibold transition-colors block truncate ${
                      isSelected ? 'text-brand-orange font-bold' : 'text-gray-700 group-hover:text-brand-orange'
                    }`}
                  >
                    {cat.name}
                  </span>
                  <span className="text-[10px] text-gray-400 font-medium block">
                    {cat.items.length} dishes
                  </span>
                </div>
              </button>
            );
          })}

          {/* "See All" button in the 8th position */}
          <button
            onClick={handleSeeAll}
            className="flex flex-col items-center gap-1.5 sm:gap-2 group shrink-0 transition-transform hover:scale-105 active:scale-95 cursor-pointer focus:outline-none"
            title="Browse all 30 categories in directory"
          >
            <div
              className="w-16 h-16 xs:w-20 xs:h-20 sm:w-24 sm:h-24 aspect-square shrink-0 rounded-full flex flex-col items-center justify-center transition-all duration-300 shadow-md bg-white text-gray-800 hover:bg-blue-50 border-2 border-blue-200 hover:border-brand-orange group-hover:border-brand-orange"
            >
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center transition-transform group-hover:scale-110 bg-blue-100 text-brand-orange">
                <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.5]" />
              </div>
              <span className="text-[10px] xs:text-[11px] sm:text-xs font-black tracking-tight mt-0.5 sm:mt-1 text-gray-800 group-hover:text-brand-orange transition-colors">
                See All
              </span>
            </div>
            <div className="text-center">
              <span className="text-xs sm:text-sm font-bold text-gray-700 group-hover:text-brand-orange transition-colors block">
                All 30
              </span>
              <span className="text-[10px] text-gray-400 font-medium block">
                Directory
              </span>
            </div>
          </button>
        </div>
      </div>
    </section>
  );
};

export default CategoryBar;
