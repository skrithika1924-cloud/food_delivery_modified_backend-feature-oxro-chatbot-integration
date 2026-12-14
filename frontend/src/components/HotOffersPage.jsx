import React, { useState, useMemo } from 'react';
import {
  ArrowLeft,
  Search,
  Star,
  Clock,
  MapPin,
  Plus,
  Minus,
  Sparkles,
  Percent,
  CheckCircle2,
  Utensils,
  Leaf,
  Flame,
  ShoppingCart,
  ChevronRight,
  SlidersHorizontal,
  X,
  Copy,
  Check,
  Tag,
  Gift
} from 'lucide-react';
import { localImages } from '../assets/images';

export const HotOffersPage = ({
  restaurants = [],
  onBack,
  onOpenMenu,
  onAddToCart,
  onUpdateQuantity,
  cartItems = [],
  onOpenCart,
  selectedLocation,
  locationDetails,
  onOpenLocationModal
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('all'); // 'all' | 'dishes' | 'restaurants'
  const [activeFilter, setActiveFilter] = useState('all'); // 'all', '50off', 'under199', 'veg', 'nonveg', 'rated'
  const [sortBy, setSortBy] = useState('relevance');
  const [copiedCode, setCopiedCode] = useState(null);
  const [addedItemAnimation, setAddedItemAnimation] = useState(null);

  // Exclusive Promo Codes
  const PROMO_CODES = [
    { code: 'FEAST50', discount: 'Flat 50% OFF', desc: 'Up to ₹120 on first 3 orders', minOrder: '₹199' },
    { code: 'FLAT150', discount: 'Flat ₹150 OFF', desc: 'On orders above ₹499', minOrder: '₹499' },
    { code: 'BOGO', discount: 'Buy 1 Get 1 Free', desc: 'Applicable on select gourmet items', minOrder: '₹249' },
    { code: 'FREEDEL', discount: 'Free Delivery', desc: 'Zero delivery fee on all orders', minOrder: '₹149' }
  ];

  const handleCopyCode = (code) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  // Curated list of all discounted dishes across top restaurants
  const offerDishes = useMemo(() => {
    const list = [];
    restaurants.forEach((restaurant) => {
      if (Array.isArray(restaurant.menu)) {
        restaurant.menu.forEach((dish, idx) => {
          // Calculate attractive strike-through original prices and discounts
          const discountPct = (idx % 2 === 0) ? 50 : 30;
          const originalPrice = Math.round(dish.price / (1 - discountPct / 100));
          list.push({
            ...dish,
            restaurantId: restaurant.id,
            restaurantName: restaurant.name,
            restaurantRating: restaurant.rating,
            restaurantTime: restaurant.time,
            restaurantImage: restaurant.image,
            cuisine: restaurant.cuisine,
            originalPrice,
            discountPct,
            offerBadge: `${discountPct}% OFF`,
            isHotDeal: true
          });
        });
      }
    });
    return list;
  }, [restaurants]);

  // Offer restaurants (those with discount tags)
  const offerRestaurants = useMemo(() => {
    return restaurants.filter((r) => !!r.discount);
  }, [restaurants]);

  // Filtered dishes
  const filteredDishes = useMemo(() => {
    let result = [...offerDishes];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (d) =>
          d.name.toLowerCase().includes(q) ||
          d.description?.toLowerCase().includes(q) ||
          d.category?.toLowerCase().includes(q) ||
          d.restaurantName?.toLowerCase().includes(q)
      );
    }

    if (activeFilter === '50off') {
      result = result.filter((d) => d.discountPct >= 50);
    } else if (activeFilter === 'under199') {
      result = result.filter((d) => d.price <= 199);
    } else if (activeFilter === 'veg') {
      result = result.filter((d) => d.isVeg === true);
    } else if (activeFilter === 'nonveg') {
      result = result.filter((d) => d.isVeg === false);
    } else if (activeFilter === 'rated') {
      result = result.filter((d) => (d.rating || 0) >= 4.7);
    }

    if (sortBy === 'rating') {
      result.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    } else if (sortBy === 'priceAsc') {
      result.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'priceDesc') {
      result.sort((a, b) => b.price - a.price);
    }

    return result;
  }, [offerDishes, searchQuery, activeFilter, sortBy]);

  // Filtered restaurants
  const filteredRestaurants = useMemo(() => {
    let result = [...offerRestaurants];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          (Array.isArray(r.cuisine) && r.cuisine.some((c) => c.toLowerCase().includes(q))) ||
          r.discount?.toLowerCase().includes(q)
      );
    }

    if (activeFilter === '50off') {
      result = result.filter((r) => r.discount?.includes('50%'));
    } else if (activeFilter === 'rated') {
      result = result.filter((r) => (r.rating || 0) >= 4.7);
    } else if (activeFilter === 'veg') {
      result = result.filter((r) => r.isVeg === true);
    }

    return result;
  }, [offerRestaurants, searchQuery, activeFilter]);

  const handleAddDish = (dish) => {
    onAddToCart({
      id: dish.id,
      name: dish.name,
      price: dish.price,
      image: dish.image,
      restaurantName: dish.restaurantName
    });
    setAddedItemAnimation(dish.id);
    setTimeout(() => setAddedItemAnimation(null), 1000);
  };

  const getDishQuantity = (dishId) => {
    const item = cartItems.find((ci) => ci.id === dishId);
    return item ? item.quantity : 0;
  };

  const cartCount = cartItems.reduce((acc, ci) => acc + ci.quantity, 0);
  const cartTotal = cartItems.reduce((acc, ci) => acc + ci.price * ci.quantity, 0);

  return (
    <div className="min-h-screen bg-[#FBFBFC] text-[#1E1E24] animate-fade-in pb-28 pt-16 sm:pt-20">
      
      {/* Top Sticky Navigation Bar */}
      <div className="back-navigation-toolbar sticky top-14 sm:top-[72px] z-30 bg-white/95 backdrop-blur-xl border-b border-gray-100 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-3 sm:gap-4">
          
          {/* Back button & Breadcrumb */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={onBack}
              className="inline-flex items-center gap-1.5 text-gray-700 hover:text-red-600 font-bold text-xs sm:text-sm transition-all py-1.5 px-3 rounded-full hover:bg-red-50/80 border border-gray-200/80 hover:border-red-200 cursor-pointer shadow-2xs active:scale-95"
              aria-label="Back to home"
            >
              <ArrowLeft className="w-4 h-4 stroke-[2.5]" />
              <span>Back</span>
            </button>
            <div className="hidden xs:flex items-center gap-1.5 text-xs text-gray-400">
              <span className="hover:text-gray-600 transition-colors cursor-pointer" onClick={onBack}>Home</span>
              <ChevronRight className="w-3.5 h-3.5 text-gray-300" />
              <span className="font-extrabold text-red-600 flex items-center gap-1">
                <Flame className="w-3.5 h-3.5 fill-red-500 text-red-500" />
                Hot Offers
              </span>
            </div>
          </div>

          {/* Quick Cart button */}
          <div className="flex items-center gap-2">
            {cartCount > 0 && (
              <button
                onClick={onOpenCart}
                className="flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-full bg-gradient-to-r from-blue-900 to-blue-900 text-white text-xs sm:text-sm font-extrabold shadow-md hover:shadow-lg transition-all active:scale-95 cursor-pointer"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>{cartCount} item{cartCount > 1 ? 's' : ''}</span>
                <span className="hidden sm:inline-block bg-white/20 px-2 py-0.5 rounded-full text-xs font-black">
                  ₹{cartTotal}
                </span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 mt-4 sm:mt-6">

        {/* Hot Offers Radiant Showcase Banner */}
        <div className="relative rounded-2xl xs:rounded-3xl sm:rounded-[36px] overflow-hidden bg-gradient-to-r from-[#0A2540] via-[#1E3A8A] to-[#1E40AF] text-white p-4 xs:p-6 sm:p-10 lg:p-12 shadow-xl border border-red-400/30 mb-8">
          
          {/* Subtle Ambient Glow and Ring Accents */}
          <div className="absolute -top-24 -right-24 w-80 h-80 bg-white/10 rounded-full blur-2xl pointer-events-none" />
          <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-amber-500/20 rounded-full blur-3xl pointer-events-none" />

          {/* 2-Column Responsive Layout: Left Content, Right Visual Showcase */}
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            
            {/* Left Content (7 Cols) */}
            <div className="lg:col-span-7 space-y-4">
              
              {/* Top Badge */}
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md border border-white/25 text-white text-[11px] sm:text-xs font-black uppercase tracking-wider shadow-sm">
                  <Flame className="w-3.5 h-3.5 text-amber-200 fill-amber-200" />
                  <span>HOT OFFERS • LIVE DISCOUNTS ACTIVE</span>
                </div>

                {selectedLocation && (
                  <div className="inline-flex items-center gap-1.5 bg-black/20 backdrop-blur-md border border-white/20 px-3 py-1 rounded-full text-xs font-medium text-white shadow-xs">
                    <MapPin className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                    <span>In <strong className="font-bold text-white">{selectedLocation}</strong></span>
                  </div>
                )}
              </div>

              {/* Title & Subtitle */}
              <div className="space-y-1.5">
                <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black font-display tracking-tight text-white drop-shadow-md leading-tight">
                  Hot Offers & Mega Food Deals
                </h1>
                <p className="text-xs sm:text-sm md:text-base text-rose-50 font-medium leading-relaxed max-w-xl">
                  Save up to 50% on signature pizzas, burgers, biryanis & multi-cuisine platters with exclusive verified coupon codes!
                </p>
              </div>

              {/* Verified Coupon Codes Carousel / Strip */}
              <div className="pt-2">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-200 block mb-2">
                  Tap to Copy Promo Code:
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {PROMO_CODES.map((promo) => (
                    <div
                      key={promo.code}
                      onClick={() => handleCopyCode(promo.code)}
                      className="bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/25 rounded-2xl p-2.5 text-left cursor-pointer transition-all transform hover:scale-102 active:scale-95 group relative shadow-2xs"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-black font-mono tracking-wider text-amber-300">
                          {promo.code}
                        </span>
                        {copiedCode === promo.code ? (
                          <Check className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                        ) : (
                          <Copy className="w-3.5 h-3.5 text-white/60 group-hover:text-white shrink-0" />
                        )}
                      </div>
                      <p className="text-[11px] font-black text-white truncate">{promo.discount}</p>
                      <span className="text-[10px] text-white/80 block truncate">Min {promo.minOrder}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Prominent Search Bar */}
              <div className="pt-2">
                <div className="relative group max-w-xl">
                  <Search className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none group-focus-within:text-red-500 transition-colors" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search hot offer dishes, biryani, pizza, or deals..."
                    className="w-full pl-12 pr-11 py-3.5 sm:py-4 bg-white text-gray-900 rounded-2xl text-xs sm:text-sm font-semibold placeholder-gray-400 shadow-xl focus:outline-none focus:ring-4 focus:ring-white/40 transition-all border-0"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1.5 text-gray-400 hover:text-gray-700 rounded-full hover:bg-gray-100 cursor-pointer transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

            </div>

            {/* Right Visual Showcase (5 Cols) */}
            <div className="lg:col-span-5 hidden sm:flex items-center justify-center relative">
              <div className="relative w-full max-w-sm group">
                
                {/* Glowing Aura Behind Card */}
                <div className="absolute -inset-3 bg-gradient-to-r from-amber-400/40 via-blue-900/35 to-rose-500/40 rounded-[36px] blur-xl opacity-80 animate-pulse-subtle -z-10" />

                {/* Main Visual Dish Card with Levitation / Floating Animation */}
                <div className="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-white/50 aspect-[4/3] bg-white/20 animate-float transition-all duration-500 group-hover:shadow-[0_25px_50px_rgba(255,82,0,0.35)]">
                  
                  {/* Steaming Food Aroma Wisps */}
                  <div className="absolute top-2 left-1/2 -translate-x-1/2 pointer-events-none flex items-center gap-3 z-20">
                    <span className="text-xs opacity-75 animate-steam">♨️</span>
                    <span className="text-[10px] opacity-60 animate-steam [animation-delay:0.5s]">♨️</span>
                  </div>

                  {/* Animated Dish Image */}
                  <img
                    src={localImages.dishPizza}
                    alt="Hot Offer Dish"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = localImages.catPizza;
                    }}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out animate-pulse-subtle"
                    style={{ animationDuration: '7s' }}
                  />
                  
                  {/* Glossy Diagonal Sheen Reflection Sweep */}
                  <div className="pointer-events-none absolute inset-0 w-[60%] h-full bg-gradient-to-r from-transparent via-white/30 to-transparent animate-glass-sheen z-10" />

                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent z-10" />
                  
                  {/* Floating Overlay Badge on Dish */}
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white z-20">
                    <div>
                      <span className="text-[10px] font-black uppercase tracking-wider text-amber-300 flex items-center gap-1">
                        <Sparkles className="w-3 h-3 text-amber-300 animate-spin" style={{ animationDuration: '6s' }} />
                        Deal of the Day
                      </span>
                      <h4 className="font-black text-sm drop-shadow-md">Artisan Margherita Burrata</h4>
                    </div>
                    <div className="flex flex-col items-end">
                      <span className="text-[10px] text-white/70 line-through">₹429</span>
                      <span className="bg-red-600 px-2.5 py-0.5 rounded-lg text-xs font-black shadow-md animate-pulse">
                        ₹214 (50% OFF)
                      </span>
                    </div>
                  </div>
                </div>

                {/* Floating Micro Badge 1: 50% OFF */}
                <div className="absolute -top-3.5 -right-3 bg-white/95 backdrop-blur-md text-red-600 rounded-2xl px-3.5 py-1.5 shadow-2xl border border-white flex items-center gap-1.5 animate-badge-a z-30 transition-transform duration-300 group-hover:scale-105">
                  <Flame className="w-4 h-4 fill-red-500 text-red-500 animate-pulse" />
                  <span className="text-xs font-black text-gray-900">Flat 50% OFF</span>
                </div>

                {/* Floating Micro Badge 2: Free Delivery */}
                <div className="absolute -bottom-3.5 -left-3 bg-white/95 backdrop-blur-md text-emerald-600 rounded-2xl px-3.5 py-1.5 shadow-2xl border border-white flex items-center gap-1.5 animate-badge-b z-30 transition-transform duration-300 group-hover:scale-105">
                  <Gift className="w-4 h-4 text-emerald-600 animate-bounce" style={{ animationDuration: '2.5s' }} />
                  <span className="text-xs font-black text-gray-900">Free Delivery Unlocked</span>
                </div>

              </div>
            </div>

          </div>
        </div>

        {/* Toolbar: Segmented Tabs & Filters */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
          
          {/* Segmented Control Tabs */}
          <div className="inline-flex p-1.5 bg-gray-100/90 rounded-2xl border border-gray-200/70 shadow-xs self-start max-w-full overflow-x-auto scrollbar-none">
            <button
              onClick={() => setActiveTab('all')}
              className={`px-4 sm:px-5 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
                activeTab === 'all'
                  ? 'bg-white text-red-600 shadow-sm scale-[1.01]'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              All Hot Offers ({filteredDishes.length + filteredRestaurants.length})
            </button>
            <button
              onClick={() => setActiveTab('dishes')}
              className={`px-4 sm:px-5 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
                activeTab === 'dishes'
                  ? 'bg-white text-red-600 shadow-sm scale-[1.01]'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Offer Dishes ({filteredDishes.length})
            </button>
            <button
              onClick={() => setActiveTab('restaurants')}
              className={`px-4 sm:px-5 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
                activeTab === 'restaurants'
                  ? 'bg-white text-red-600 shadow-sm scale-[1.01]'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Offer Restaurants ({filteredRestaurants.length})
            </button>
          </div>

          {/* Sort Dropdown */}
          <div className="flex items-center gap-2 self-start md:self-auto bg-white border border-gray-200/80 px-3.5 py-1.5 rounded-2xl shadow-xs">
            <SlidersHorizontal className="w-3.5 h-3.5 text-gray-500" />
            <span className="text-xs font-bold text-gray-500">Sort by:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-transparent text-xs font-extrabold text-gray-800 focus:outline-none cursor-pointer pr-1"
            >
              <option value="relevance">Biggest Discount</option>
              <option value="rating">Top Rated (Highest)</option>
              <option value="priceAsc">Price: Low to High</option>
              <option value="priceDesc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Refined Filter Pills Strip */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none mb-8">
          <button
            onClick={() => setActiveFilter('all')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-extrabold border transition-all cursor-pointer shrink-0 shadow-2xs active:scale-95 ${
              activeFilter === 'all'
                ? 'bg-red-600 text-white border-red-600 shadow-sm'
                : 'bg-white text-gray-700 border-gray-200 hover:bg-red-50/70'
            }`}
          >
            <span>All Deals</span>
          </button>

          <button
            onClick={() => setActiveFilter('50off')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-extrabold border transition-all cursor-pointer shrink-0 shadow-2xs active:scale-95 ${
              activeFilter === '50off'
                ? 'bg-red-600 text-white border-red-600 shadow-sm'
                : 'bg-white text-red-700 border-red-200 hover:bg-red-50/70'
            }`}
          >
            <Flame className="w-3.5 h-3.5 fill-current" />
            <span>Flat 50% Off Deals</span>
          </button>

          <button
            onClick={() => setActiveFilter('under199')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-extrabold border transition-all cursor-pointer shrink-0 shadow-2xs active:scale-95 ${
              activeFilter === 'under199'
                ? 'bg-red-600 text-white border-red-600 shadow-sm'
                : 'bg-white text-amber-800 border-amber-200 hover:bg-amber-50/70'
            }`}
          >
            <Tag className="w-3.5 h-3.5" />
            <span>Under ₹199 Deals</span>
          </button>

          <button
            onClick={() => setActiveFilter('veg')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-extrabold border transition-all cursor-pointer shrink-0 shadow-2xs active:scale-95 ${
              activeFilter === 'veg'
                ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                : 'bg-white text-emerald-800 border-emerald-200 hover:bg-emerald-50/70'
            }`}
          >
            <Leaf className="w-3.5 h-3.5" />
            <span>Pure Veg Offers</span>
          </button>

          <button
            onClick={() => setActiveFilter('nonveg')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-extrabold border transition-all cursor-pointer shrink-0 shadow-2xs active:scale-95 ${
              activeFilter === 'nonveg'
                ? 'bg-rose-600 text-white border-rose-600 shadow-sm'
                : 'bg-white text-rose-800 border-rose-200 hover:bg-rose-50/70'
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            <span>Non-Veg Deals</span>
          </button>

          <button
            onClick={() => setActiveFilter('rated')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-extrabold border transition-all cursor-pointer shrink-0 shadow-2xs active:scale-95 ${
              activeFilter === 'rated'
                ? 'bg-amber-500 text-white border-amber-500 shadow-sm'
                : 'bg-white text-amber-800 border-amber-200 hover:bg-amber-50/70'
            }`}
          >
            <Star className="w-3.5 h-3.5 fill-current" />
            <span>Ratings 4.5+</span>
          </button>

          {activeFilter !== 'all' && (
            <button
              onClick={() => {
                setActiveFilter('all');
                setSearchQuery('');
              }}
              className="text-xs font-bold text-gray-500 hover:text-gray-900 underline ml-2 shrink-0 cursor-pointer"
            >
              Clear filter
            </button>
          )}
        </div>

        {/* SECTION 1: ALL OFFER DISHES (Shown in 'all' or 'dishes' tab) */}
        {(activeTab === 'all' || activeTab === 'dishes') && (
          <div className="mb-14">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl sm:text-2xl font-black text-gray-900 font-display tracking-tight flex items-center gap-2">
                  <Flame className="w-5 h-5 text-red-500 fill-red-500" />
                  <span>Special Discounted Food Dishes</span>
                  <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-red-100 text-red-700">
                    {filteredDishes.length} items on deal
                  </span>
                </h2>
                <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                  Order mouthwatering delicacies at slashed discounted prices with instant cart add
                </p>
              </div>
            </div>

            {filteredDishes.length === 0 ? (
              <div className="p-10 text-center bg-white rounded-3xl border border-gray-100 shadow-sm text-gray-500">
                <Utensils className="w-10 h-10 text-gray-300 mx-auto mb-2.5" />
                <p className="font-extrabold text-gray-800 text-base">No offer dishes match your filter</p>
                <button
                  onClick={() => {
                    setActiveFilter('all');
                    setSearchQuery('');
                  }}
                  className="mt-3 text-xs font-black text-red-600 hover:underline cursor-pointer"
                >
                  Reset filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
                {filteredDishes.map((dish) => {
                  const qty = getDishQuantity(dish.id);
                  const isJustAdded = addedItemAnimation === dish.id;

                  return (
                    <div
                      key={dish.id}
                      className="bg-white rounded-3xl p-3.5 border border-red-100/60 shadow-card hover:shadow-card-hover transition-all duration-300 flex flex-col justify-between group hover:-translate-y-1 relative"
                    >
                      <div>
                        {/* Image & Discount Badges */}
                        <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-gray-100 mb-3.5">
                          <img
                            src={dish.image || localImages.dishPaneer}
                            alt={dish.name}
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = localImages.dishPaneer;
                            }}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            loading="lazy"
                          />
                          {/* Veg/Non-Veg icon badge */}
                          <div className="absolute top-2.5 left-2.5 bg-white/95 backdrop-blur-xs p-1 rounded-md shadow-xs">
                            <span
                              className={`w-3 h-3 rounded-full block border ${
                                dish.isVeg ? 'bg-emerald-500 border-emerald-600' : 'bg-red-500 border-red-600'
                              }`}
                            />
                          </div>

                          {/* Discount Pill Badge */}
                          <span className="absolute top-2.5 right-2.5 text-[10px] font-black px-2.5 py-0.5 rounded-lg bg-red-600 text-white shadow-md flex items-center gap-1">
                            <Flame className="w-3 h-3 fill-white" />
                            <span>{dish.offerBadge}</span>
                          </span>

                          {/* Category pill */}
                          {dish.category && (
                            <span className="absolute bottom-2.5 left-2.5 text-[10px] font-black px-2.5 py-0.5 rounded-lg bg-black/60 text-white backdrop-blur-xs">
                              {dish.category}
                            </span>
                          )}
                        </div>

                        {/* Restaurant Name Tag */}
                        <div className="flex items-center gap-1 text-[11px] font-extrabold text-red-600 truncate mb-1">
                          <MapPin className="w-3 h-3 shrink-0" />
                          <span className="truncate">{dish.restaurantName}</span>
                        </div>

                        {/* Dish Title */}
                        <h3 className="font-extrabold text-sm sm:text-base text-gray-900 line-clamp-1 group-hover:text-red-600 transition-colors">
                          {dish.name}
                        </h3>

                        {dish.description && (
                          <p className="text-[11px] sm:text-xs text-gray-500 line-clamp-2 mt-1 leading-snug">
                            {dish.description}
                          </p>
                        )}
                      </div>

                      {/* Price & Add to Cart Controls */}
                      <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between gap-2">
                        <div className="flex flex-col">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs text-gray-400 line-through font-semibold">
                              ₹{dish.originalPrice}
                            </span>
                            <span className="text-[10px] font-black text-red-600 bg-red-50 px-1 rounded">
                              {dish.discountPct}% OFF
                            </span>
                          </div>
                          <span className="text-base sm:text-lg font-black text-gray-900 font-display">
                            ₹{dish.price}
                          </span>
                        </div>

                        {qty > 0 ? (
                          <div className="flex items-center gap-2 bg-red-50 border border-red-300 rounded-2xl px-2.5 py-1 shadow-xs">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onUpdateQuantity(dish.id, -1);
                              }}
                              className="w-6 h-6 rounded-xl bg-white text-red-600 hover:bg-red-100 flex items-center justify-center font-black text-sm shadow-2xs cursor-pointer active:scale-95"
                              aria-label="Decrease quantity"
                            >
                              <Minus className="w-3.5 h-3.5 stroke-[2.5]" />
                            </button>
                            <span className="text-xs font-black text-gray-900 min-w-[16px] text-center">
                              {qty}
                            </span>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onUpdateQuantity(dish.id, 1);
                              }}
                              className="w-6 h-6 rounded-xl bg-red-600 text-white hover:bg-red-700 flex items-center justify-center font-black text-sm shadow-2xs cursor-pointer active:scale-95"
                              aria-label="Increase quantity"
                            >
                              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => handleAddDish(dish)}
                            className={`px-4 py-2 rounded-2xl font-black text-xs transition-all active:scale-95 flex items-center gap-1.5 cursor-pointer ${
                              isJustAdded
                                ? 'bg-emerald-500 text-white shadow-md'
                                : 'bg-gradient-to-r from-blue-900 to-blue-900 text-white hover:from-blue-950 hover:to-blue-800 shadow-md hover:shadow-lg'
                            }`}
                          >
                            {isJustAdded ? (
                              <>
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>ADDED</span>
                              </>
                            ) : (
                              <>
                                <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                                <span>GRAB DEAL</span>
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* SECTION 2: ALL OFFER RESTAURANTS (Shown in 'all' or 'restaurants' tab) */}
        {(activeTab === 'all' || activeTab === 'restaurants') && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl sm:text-2xl font-black text-gray-900 font-display tracking-tight flex items-center gap-2">
                  <Percent className="w-5 h-5 text-red-500" />
                  <span>Restaurants with Active Deals & Coupons</span>
                  <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-red-100 text-red-700">
                    {filteredRestaurants.length} places
                  </span>
                </h2>
                <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                  Browse restaurant menus offering flat billing discounts & verified promo codes
                </p>
              </div>
            </div>

            {filteredRestaurants.length === 0 ? (
              <div className="p-10 text-center bg-white rounded-3xl border border-gray-100 shadow-sm text-gray-500">
                <Utensils className="w-10 h-10 text-gray-300 mx-auto mb-2.5" />
                <p className="font-extrabold text-gray-800 text-base">No restaurants match your filters</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
                {filteredRestaurants.map((res) => (
                  <div
                    key={res.id}
                    onClick={() => onOpenMenu(res)}
                    className="bg-white rounded-3xl overflow-hidden border border-gray-100 shadow-card hover:shadow-card-hover transition-all duration-300 flex flex-col justify-between group cursor-pointer hover:-translate-y-1"
                  >
                    <div>
                      {/* Image Banner */}
                      <div className="relative aspect-[16/10] w-full overflow-hidden bg-gray-100">
                        <img
                          src={res.image || localImages.resBurgerBarn}
                          alt={res.name}
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = localImages.resBurgerBarn;
                          }}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          loading="lazy"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />

                        {/* Top Badges */}
                        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                          <span className="px-3 py-1 rounded-full bg-red-600 text-white text-[11px] font-black uppercase tracking-wider shadow-md flex items-center gap-1">
                            <Flame className="w-3 h-3 fill-white" />
                            <span>HOT DEAL</span>
                          </span>
                          <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-xs text-gray-900 text-xs font-black shadow-md">
                            <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                            <span>{res.rating}</span>
                          </div>
                        </div>

                        {/* Bottom image overlay (Discount Banner) */}
                        <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between text-white">
                          <div>
                            {res.discount && (
                              <div className="inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-red-600 text-white text-xs font-black uppercase tracking-wide shadow-md">
                                <Percent className="w-3.5 h-3.5" />
                                <span>{res.discount}</span>
                              </div>
                            )}
                          </div>
                          <div className="flex items-center gap-1.5 bg-black/60 backdrop-blur-xs px-3 py-1 rounded-xl text-xs font-bold">
                            <Clock className="w-3.5 h-3.5 text-amber-400" />
                            <span>{res.time}</span>
                          </div>
                        </div>
                      </div>

                      {/* Info Body */}
                      <div className="p-5">
                        <h3 className="text-lg sm:text-xl font-black text-gray-900 font-display group-hover:text-red-600 transition-colors truncate">
                          {res.name}
                        </h3>

                        {/* Cuisines */}
                        <p className="text-xs text-gray-500 truncate mt-1">
                          {Array.isArray(res.cuisine) ? res.cuisine.join(' • ') : res.cuisine}
                        </p>

                        {/* Distance & Price */}
                        <div className="flex items-center justify-between mt-3.5 text-xs font-semibold text-gray-600 border-t border-gray-100 pt-3">
                          <div className="flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-gray-400" />
                            <span>{res.distance || '2.0 km'}</span>
                          </div>
                          <span className="text-gray-400">•</span>
                          <span className="font-bold text-gray-800">{res.priceForTwo}</span>
                        </div>
                      </div>
                    </div>

                    {/* Footer Action */}
                    <div className="p-5 pt-0">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenMenu(res);
                        }}
                        className="w-full py-3 rounded-2xl bg-red-50 hover:bg-red-600 text-red-600 hover:text-white font-black text-xs sm:text-sm border border-red-200 hover:border-red-600 transition-all duration-200 flex items-center justify-center gap-2 shadow-xs cursor-pointer active:scale-95"
                      >
                        <Utensils className="w-4 h-4" />
                        <span>View Menu & Apply Offer</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
};

export default HotOffersPage;
