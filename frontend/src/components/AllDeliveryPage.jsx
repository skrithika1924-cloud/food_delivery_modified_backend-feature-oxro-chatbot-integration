import React, { useState, useMemo, useEffect } from "react";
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
  Filter,
  ShoppingCart,
  ChevronRight,
  SlidersHorizontal,
  X,
  ShieldCheck,
  Zap,
  Tag,
  Info,
} from "lucide-react";
import { localImages } from "../assets/images";
import { RestaurantInfoModal } from "./RestaurantInfoModal";
import WishlistButton from "./WishlistButton";

// 3 Featured showcase dishes cycling every 3 seconds with smooth animation
const showcaseDishes = [
  {
    id: 1,
    title: "Truffle Smash Burger",
    tag: "Chef's Gourmet Pick",
    price: "₹249",
    rating: "4.8 (2.4k+ Reviews)",
    delivery: "⚡ 15-20 mins Live",
    image: localImages.heroBurger,
    fallback: localImages.catBurger,
  },
  {
    id: 2,
    title: "Woodfired Truffle Pizza",
    tag: "Hot & Fresh Oven",
    price: "₹399",
    rating: "4.9 (3.1k+ Reviews)",
    delivery: "⚡ 20-25 mins Live",
    image: localImages.dishPizza || localImages.catPizza,
    fallback: localImages.catPizza,
  },
  {
    id: 3,
    title: "Royal Awadhi Dum Biryani",
    tag: "Signature Dum Pot",
    price: "₹299",
    rating: "4.9 (4.8k+ Reviews)",
    delivery: "⚡ 18-22 mins Live",
    image: localImages.resBiryani || localImages.catBiryani,
    fallback: localImages.catBiryani,
  },
];

export const AllDeliveryPage = ({
  restaurants = [],
  onBack,
  onOpenMenu,
  onAddToCart,
  onUpdateQuantity,
  cartItems = [],
  wishlist = [],
  onToggleWishlist,
  onOpenCart,
  selectedLocation,
  locationDetails,
  onOpenLocationModal,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all"); // 'all' | 'restaurants' | 'dishes'
  const [activeFilters, setActiveFilters] = useState([]); // 'veg', 'nonveg', 'rated', 'fast', 'offers'
  const [sortBy, setSortBy] = useState("relevance"); // 'relevance' | 'rating' | 'time' | 'priceAsc' | 'priceDesc'
  const [addedItemAnimation, setAddedItemAnimation] = useState(null);
  const [activeDishIndex, setActiveDishIndex] = useState(0);
  const [selectedInfoRestaurant, setSelectedInfoRestaurant] = useState(null);

  // Auto-cycle through the 3 showcase images every 3 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveDishIndex((prev) => (prev + 1) % showcaseDishes.length);
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  // Extract all dishes across all restaurants
  const allDishes = useMemo(() => {
    const list = [];
    restaurants.forEach((restaurant) => {
      if (Array.isArray(restaurant.menu)) {
        restaurant.menu.forEach((dish) => {
          list.push({
            ...dish,
            restaurantId: restaurant.id,
            restaurantName: restaurant.name,
            restaurantRating: restaurant.rating,
            restaurantTime: restaurant.time,
            restaurantImage: restaurant.image,
            cuisine: restaurant.cuisine,
          });
        });
      }
    });
    return list;
  }, [restaurants]);

  const toggleFilter = (filterKey) => {
    setActiveFilters((prev) =>
      prev.includes(filterKey)
        ? prev.filter((k) => k !== filterKey)
        : [...prev, filterKey],
    );
  };

  const clearFilters = () => {
    setActiveFilters([]);
    setSearchQuery("");
    setSortBy("relevance");
  };

  // Helper to extract numeric price
  const extractPrice = (priceVal) => {
    if (typeof priceVal === "number") return priceVal;
    if (typeof priceVal === "string") {
      const match = priceVal.replace(/,/g, "").match(/\d+/);
      return match ? parseInt(match[0], 10) : 0;
    }
    return 0;
  };

  // Filtered restaurants
  const filteredRestaurants = useMemo(() => {
    let result = [...restaurants];

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter((res) => {
        const matchName = res.name.toLowerCase().includes(q);
        const matchCuisine = Array.isArray(res.cuisine)
          ? res.cuisine.some((c) => c.toLowerCase().includes(q))
          : false;
        const matchMenu = Array.isArray(res.menu)
          ? res.menu.some((item) => item.name.toLowerCase().includes(q))
          : false;
        return matchName || matchCuisine || matchMenu;
      });
    }

    // Filter chips
    if (activeFilters.includes("veg")) {
      result = result.filter((res) => res.isVeg === true);
    }
    if (activeFilters.includes("rated")) {
      result = result.filter((res) => (res.rating || 0) >= 4.5);
    }
    if (activeFilters.includes("fast")) {
      result = result.filter((res) => {
        const timeVal = parseInt(res.time) || 30;
        return timeVal <= 25;
      });
    }
    if (activeFilters.includes("offers")) {
      result = result.filter((res) => !!res.discount);
    }

    // Sort
    if (sortBy === "rating") {
      result.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    } else if (sortBy === "time") {
      result.sort(
        (a, b) => (parseInt(a.time) || 30) - (parseInt(b.time) || 30),
      );
    } else if (sortBy === "priceAsc") {
      result.sort(
        (a, b) => extractPrice(a.priceForTwo) - extractPrice(b.priceForTwo),
      );
    } else if (sortBy === "priceDesc") {
      result.sort(
        (a, b) => extractPrice(b.priceForTwo) - extractPrice(a.priceForTwo),
      );
    }

    return result;
  }, [restaurants, searchQuery, activeFilters, sortBy]);

  // Filtered dishes
  const filteredDishes = useMemo(() => {
    let result = [...allDishes];

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter((d) => {
        const matchName = d.name.toLowerCase().includes(q);
        const matchDesc = d.description?.toLowerCase().includes(q);
        const matchCat = d.category?.toLowerCase().includes(q);
        const matchRes = d.restaurantName?.toLowerCase().includes(q);
        return matchName || matchDesc || matchCat || matchRes;
      });
    }

    // Filter chips
    if (activeFilters.includes("veg")) {
      result = result.filter((d) => d.isVeg === true);
    }
    if (activeFilters.includes("nonveg")) {
      result = result.filter((d) => d.isVeg === false);
    }
    if (activeFilters.includes("rated")) {
      result = result.filter((d) => (d.rating || 0) >= 4.7);
    }
    if (activeFilters.includes("offers")) {
      result = result.filter((d) => d.price < 250);
    }

    // Sort
    if (sortBy === "rating") {
      result.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    } else if (sortBy === "priceAsc") {
      result.sort((a, b) => (a.price || 0) - (b.price || 0));
    } else if (sortBy === "priceDesc") {
      result.sort((a, b) => (b.price || 0) - (a.price || 0));
    }

    return result;
  }, [allDishes, searchQuery, activeFilters, sortBy]);

  // Handle direct add to cart
  const handleAddDish = (dish) => {
    onAddToCart({
      id: dish.id,
      name: dish.name,
      price: dish.price,
      image: dish.image,
      restaurantName: dish.restaurantName,
    });
    setAddedItemAnimation(dish.id);
    setTimeout(() => setAddedItemAnimation(null), 1000);
  };

  const getDishQuantity = (dishId) => {
    const item = cartItems.find((ci) => ci.id === dishId);
    return item ? item.quantity : 0;
  };

  const cartCount = cartItems.reduce((acc, ci) => acc + ci.quantity, 0);
  const cartTotal = cartItems.reduce(
    (acc, ci) => acc + ci.price * ci.quantity,
    0,
  );

  return (
    <div className="min-h-screen bg-[#FBFBFC] text-[#1E1E24] animate-fade-in pb-28 pt-16 sm:pt-20">
      {/* Top Sticky Navigation Bar */}
      <div className="back-navigation-toolbar sticky top-14 sm:top-[72px] z-30 bg-white/95 backdrop-blur-xl border-b border-gray-100 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-3 sm:gap-4">
          {/* Back button & Breadcrumbs */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={onBack}
              className="inline-flex items-center gap-1.5 text-gray-700 hover:text-brand-orange font-bold text-xs sm:text-sm transition-all py-1.5 px-3 rounded-full hover:bg-blue-50 border border-gray-200 hover:border-blue-200 cursor-pointer shadow-2xs active:scale-95"
              aria-label="Back to home"
            >
              <ArrowLeft className="w-4 h-4 stroke-[2.5]" />
              <span>Back</span>
            </button>
            <div className="hidden xs:flex items-center gap-1.5 text-xs text-gray-400">
              <span
                className="hover:text-gray-600 transition-colors cursor-pointer"
                onClick={onBack}
              >
                Home
              </span>
              <ChevronRight className="w-3.5 h-3.5 text-gray-300" />
              <span className="font-extrabold text-gray-900">
                Online Delivery
              </span>
            </div>
          </div>

          {/* Quick Cart button */}
          <div className="flex items-center gap-2">
            {cartCount > 0 && (
              <button
                onClick={onOpenCart}
                className="flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-full bg-gradient-to-r from-brand-orange to-blue-900 hover:from-blue-950 hover:to-blue-800 text-white text-xs sm:text-sm font-extrabold shadow-md hover:shadow-lg transition-all active:scale-95 cursor-pointer"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>
                  {cartCount} item{cartCount > 1 ? "s" : ""}
                </span>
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
        {/* Alternative: Signature Brand Warm Radiant Showcase Banner */}
        <div className="relative rounded-3xl sm:rounded-[36px] overflow-hidden bg-gradient-to-r from-[#1E3A8A] via-[#FF6A00] to-[#FFA700] text-white p-6 sm:p-10 lg:p-12 shadow-xl border border-blue-700/30 mb-7">
          {/* Subtle Ambient Glow and Geometric Ring Accents */}
          <div className="absolute -top-24 -right-24 w-80 h-80 bg-white/10 rounded-full blur-2xl pointer-events-none" />
          <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-red-600/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute top-1/2 right-1/4 w-96 h-96 border-[40px] border-white/5 rounded-full pointer-events-none" />

          {/* 2-Column Responsive Layout: Left Content, Right Visual Showcase */}
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Content (7 Cols) */}
            <div className="lg:col-span-7 space-y-4">
              {/* Top Badge & Live Location Pill */}
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md border border-white/25 text-white text-[11px] sm:text-xs font-black uppercase tracking-wider shadow-sm">
                  <Sparkles className="w-3.5 h-3.5 text-amber-200" />
                  <span>Top Restaurants With Online Delivery</span>
                </div>

                {selectedLocation && (
                  <div className="inline-flex items-center gap-2 bg-black/20 backdrop-blur-md border border-white/20 px-3.5 py-1 rounded-full text-xs font-medium text-white shadow-xs">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    <MapPin className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                    <span>
                      Delivering to:{" "}
                      <strong className="font-bold text-white">
                        {selectedLocation}
                      </strong>
                    </span>
                    {locationDetails?.estimatedDeliveryTime && (
                      <span className="text-white font-extrabold text-[11px] bg-white/20 px-2 py-0.5 rounded-full border border-white/20 ml-0.5">
                        ⚡ {locationDetails.estimatedDeliveryTime}
                      </span>
                    )}
                    {onOpenLocationModal && (
                      <button
                        onClick={onOpenLocationModal}
                        className="text-amber-200 hover:text-white font-extrabold text-[11px] underline ml-1 cursor-pointer"
                      >
                        Change
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Title & Subtitle */}
              <div className="space-y-1.5">
                <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black font-display tracking-tight text-white drop-shadow-md leading-tight">
                  Top Restaurants & Gourmet Food Delivery
                </h1>
                <p className="text-xs sm:text-sm md:text-base text-blue-50 font-medium leading-relaxed max-w-xl">
                  Order authentic hand-crafted dishes & street food favorites
                  from verified top kitchens in Salem with lightning fast live
                  delivery.
                </p>
              </div>

              {/* Trust Indicators */}
              <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] sm:text-xs font-extrabold text-white">
                <span className="bg-white/15 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/20 flex items-center gap-1.5 shadow-2xs">
                  <Star className="w-3.5 h-3.5 text-amber-200 fill-amber-200" />
                  <span>4.8+ Rated Kitchens</span>
                </span>
                <span className="bg-white/15 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/20 flex items-center gap-1.5 shadow-2xs">
                  <Zap className="w-3.5 h-3.5 text-amber-200" />
                  <span>20-30 Mins Delivery</span>
                </span>
                <span className="bg-white/15 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/20 flex items-center gap-1.5 shadow-2xs">
                  <Tag className="w-3.5 h-3.5 text-amber-200" />
                  <span>Up to 50% Offers</span>
                </span>
                <span className="bg-white/15 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/20 flex items-center gap-1.5 shadow-2xs">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
                  <span>100% Contactless</span>
                </span>
              </div>

              {/* Prominent High-Contrast Search Bar */}
              <div className="pt-2">
                <div className="relative group max-w-xl">
                  <Search className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none group-focus-within:text-brand-orange transition-colors" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search signature dishes, biryani, burgers, pasta, or restaurants..."
                    className="w-full pl-12 pr-11 py-3.5 sm:py-4 bg-white text-gray-900 rounded-2xl text-xs sm:text-sm font-semibold placeholder-gray-400 shadow-xl focus:outline-none focus:ring-4 focus:ring-white/40 transition-all border-0"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery("")}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1.5 text-gray-400 hover:text-gray-700 rounded-full hover:bg-gray-100 cursor-pointer transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Right Visual Showcase (5 Cols - eliminates empty black space!) */}
            <div className="lg:col-span-5 hidden sm:flex items-center justify-center relative">
              <div className="relative w-full max-w-sm group animate-card-float">
                {/* Elegant Ambient Glow Aura */}
                <div className="absolute -inset-2.5 bg-gradient-to-tr from-amber-500/25 via-blue-900/20 to-rose-500/25 rounded-[32px] blur-xl opacity-75 -z-10 group-hover:opacity-100 transition-opacity duration-700 animate-pulse" />

                {/* Main Visual Dish Card with Silky Smooth Sliding Animation */}
                <div className="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-white/60 aspect-[4/3] bg-black/10">
                  {/* Smooth Horizontal Sliding Track */}
                  <div
                    className="flex w-full h-full transition-transform duration-700 ease-[cubic-bezier(0.25,1,0.5,1)]"
                    style={{
                      transform: `translateX(-${activeDishIndex * 100}%)`,
                    }}
                  >
                    {showcaseDishes.map((dish, index) => {
                      const isActive = index === activeDishIndex;
                      return (
                        <div
                          key={dish.id}
                          className="w-full h-full shrink-0 relative overflow-hidden"
                        >
                          {/* Image with subtle zoom */}
                          <img
                            src={dish.image}
                            alt={dish.title}
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = dish.fallback;
                            }}
                            className={`w-full h-full object-cover transition-transform duration-[3200ms] ease-out ${
                              isActive ? "scale-108" : "scale-100"
                            }`}
                          />

                          {/* Gradient Vignette */}
                          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
                          <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/10 to-transparent pointer-events-none" />

                          {/* Floating Overlay Badge on Dish */}
                          <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-center justify-between text-white z-20">
                            <div>
                              <span className="text-[10px] font-black uppercase tracking-wider text-amber-300 block">
                                {dish.tag}
                              </span>
                              <h4 className="font-black text-sm drop-shadow-md">
                                {dish.title}
                              </h4>
                            </div>
                            <span className="bg-gradient-to-r from-blue-900 to-amber-500 px-3 py-1.5 rounded-xl text-xs font-black shadow-lg shadow-blue-900/40 border border-white/30 flex items-center gap-1">
                              {dish.price}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Elegant 3s Progress Line Bar */}
                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/20 z-20 overflow-hidden">
                    <div
                      key={activeDishIndex}
                      className="h-full bg-gradient-to-r from-amber-400 via-blue-400 to-amber-300 animate-progress-sweep"
                    />
                  </div>
                </div>

                {/* Floating Micro Badge: Live Delivery with Smooth Bob & Float */}
                <div className="absolute -top-3.5 -right-3.5 bg-white/95 backdrop-blur-md text-gray-900 rounded-2xl px-3.5 py-1.5 shadow-xl border border-white/80 flex items-center gap-2 z-30 transition-all duration-500 hover:scale-105 animate-float-slow">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
                  <span
                    key={`del-${activeDishIndex}`}
                    className="text-xs font-black text-gray-900 transition-all duration-500"
                  >
                    {showcaseDishes[activeDishIndex]?.delivery ||
                      "⚡ 15-20 mins Live"}
                  </span>
                </div>

                {/* Floating Micro Badge: Rating with Smooth Float & Transition */}
                <div className="absolute -bottom-3.5 -left-3.5 bg-white/95 backdrop-blur-md text-gray-900 rounded-2xl px-3.5 py-1.5 shadow-xl border border-white/80 flex items-center gap-1.5 z-30 transition-all duration-500 hover:scale-105">
                  <Star className="w-4 h-4 text-amber-500 fill-amber-500 animate-pulse" />
                  <span
                    key={`rat-${activeDishIndex}`}
                    className="text-xs font-black text-gray-900 transition-all duration-500"
                  >
                    {showcaseDishes[activeDishIndex]?.rating ||
                      "4.8 (2.4k+ Reviews)"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Elegant Toolbar: Segmented Tabs & Sort */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
          {/* Segmented Control Tabs */}
          <div className="inline-flex p-1.5 bg-gray-100/90 rounded-2xl border border-gray-200/70 shadow-xs self-start max-w-full overflow-x-auto scrollbar-none">
            <button
              onClick={() => setActiveTab("all")}
              className={`px-4 sm:px-5 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
                activeTab === "all"
                  ? "bg-white text-brand-orange shadow-sm scale-[1.01]"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              All Hubs & Food (
              {filteredRestaurants.length + filteredDishes.length})
            </button>
            <button
              onClick={() => setActiveTab("restaurants")}
              className={`px-4 sm:px-5 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
                activeTab === "restaurants"
                  ? "bg-white text-brand-orange shadow-sm scale-[1.01]"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              Restaurants Only ({filteredRestaurants.length})
            </button>
            <button
              onClick={() => setActiveTab("dishes")}
              className={`px-4 sm:px-5 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
                activeTab === "dishes"
                  ? "bg-white text-brand-orange shadow-sm scale-[1.01]"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              Food Dishes Only ({filteredDishes.length})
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
              <option value="relevance">Relevance</option>
              <option value="rating">Top Rated (Highest)</option>
              <option value="time">Fastest Delivery</option>
              <option value="priceAsc">Price: Low to High</option>
              <option value="priceDesc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Refined Filter Pills Strip */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none mb-8">
          <button
            onClick={() => toggleFilter("veg")}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-extrabold border transition-all cursor-pointer shrink-0 shadow-2xs active:scale-95 ${
              activeFilters.includes("veg")
                ? "bg-emerald-600 text-white border-emerald-600 shadow-sm"
                : "bg-white text-emerald-800 border-emerald-200/80 hover:bg-emerald-50/70"
            }`}
          >
            <Leaf className="w-3.5 h-3.5" />
            <span>Pure Veg</span>
          </button>

          <button
            onClick={() => toggleFilter("nonveg")}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-extrabold border transition-all cursor-pointer shrink-0 shadow-2xs active:scale-95 ${
              activeFilters.includes("nonveg")
                ? "bg-rose-600 text-white border-rose-600 shadow-sm"
                : "bg-white text-rose-800 border-rose-200/80 hover:bg-rose-50/70"
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            <span>Non-Veg</span>
          </button>

          <button
            onClick={() => toggleFilter("rated")}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-extrabold border transition-all cursor-pointer shrink-0 shadow-2xs active:scale-95 ${
              activeFilters.includes("rated")
                ? "bg-amber-500 text-white border-amber-500 shadow-sm"
                : "bg-white text-amber-800 border-amber-200/80 hover:bg-amber-50/70"
            }`}
          >
            <Star className="w-3.5 h-3.5 fill-current" />
            <span>Ratings 4.5+</span>
          </button>

          <button
            onClick={() => toggleFilter("fast")}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-extrabold border transition-all cursor-pointer shrink-0 shadow-2xs active:scale-95 ${
              activeFilters.includes("fast")
                ? "bg-blue-900 text-white border-blue-600 shadow-sm"
                : "bg-white text-blue-800 border-blue-200/80 hover:bg-blue-50/70"
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Fast Delivery (&le;25 mins)</span>
          </button>

          <button
            onClick={() => toggleFilter("offers")}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-extrabold border transition-all cursor-pointer shrink-0 shadow-2xs active:scale-95 ${
              activeFilters.includes("offers")
                ? "bg-brand-orange text-white border-brand-orange shadow-sm"
                : "bg-white text-blue-800 border-blue-200/80 hover:bg-blue-50/70"
            }`}
          >
            <Percent className="w-3.5 h-3.5" />
            <span>Great Offers</span>
          </button>

          {activeFilters.length > 0 && (
            <button
              onClick={clearFilters}
              className="text-xs font-bold text-gray-500 hover:text-gray-900 underline ml-2 shrink-0 cursor-pointer"
            >
              Clear filters
            </button>
          )}
        </div>

        {/* SECTION 1: ALL FOOD & DISHES (Shown in 'all' or 'dishes' tab) */}
        {(activeTab === "all" || activeTab === "dishes") && (
          <div className="mb-14">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl sm:text-2xl font-black text-gray-900 font-display tracking-tight flex items-center gap-2">
                  <Utensils className="w-5 h-5 text-brand-orange" />
                  <span>Signature Food & Dishes</span>
                  <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-blue-100 text-brand-orange">
                    {filteredDishes.length} items
                  </span>
                </h2>
                <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                  Order any authentic dish directly from top partner kitchens in
                  Salem
                </p>
              </div>
            </div>

            {filteredDishes.length === 0 ? (
              <div className="p-10 text-center bg-white rounded-3xl border border-gray-100 shadow-sm text-gray-500">
                <Utensils className="w-10 h-10 text-gray-300 mx-auto mb-2.5" />
                <p className="font-extrabold text-gray-800 text-base">
                  No dishes match your filters
                </p>
                <button
                  onClick={clearFilters}
                  className="mt-3 text-xs font-black text-brand-orange hover:underline cursor-pointer"
                >
                  Reset filters & search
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
                      className="bg-white rounded-3xl p-3.5 border border-gray-100 shadow-card hover:shadow-card-hover transition-all duration-300 flex flex-col justify-between group hover:-translate-y-1"
                    >
                      <div>
                        {/* Image & Badges */}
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
                                dish.isVeg
                                  ? "bg-emerald-500 border-emerald-600"
                                  : "bg-red-500 border-red-600"
                              }`}
                            />
                          </div>

                          <WishlistButton
                            item={dish}
                            restaurantName={dish.restaurantName}
                            wishlist={wishlist}
                            onToggleWishlist={onToggleWishlist}
                            buttonClassName="absolute top-2 right-12 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-black/45 shadow transition hover:bg-black/65 active:scale-90"
                          />

                          {/* Category pill */}
                          {dish.category && (
                            <span className="absolute bottom-2.5 left-2.5 text-[10px] font-black px-2.5 py-0.5 rounded-lg bg-black/60 text-white backdrop-blur-xs">
                              {dish.category}
                            </span>
                          )}

                          {/* Rating badge */}
                          <div className="absolute top-2.5 right-2.5 bg-white/95 backdrop-blur-xs px-2 py-0.5 rounded-lg shadow-xs flex items-center gap-1 text-[11px] font-black text-gray-900">
                            <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                            <span>{dish.rating || "4.6"}</span>
                          </div>
                        </div>

                        {/* Restaurant Name Tag */}
                        <div className="flex items-center gap-1 text-[11px] font-extrabold text-brand-orange truncate mb-1">
                          <MapPin className="w-3 h-3 shrink-0" />
                          <span className="truncate">
                            {dish.restaurantName}
                          </span>
                        </div>

                        {/* Dish Title */}
                        <h3 className="font-extrabold text-sm sm:text-base text-gray-900 line-clamp-1 group-hover:text-brand-orange transition-colors">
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
                          <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">
                            Price
                          </span>
                          <span className="text-base sm:text-lg font-black text-gray-900 font-display">
                            ₹{dish.price}
                          </span>
                        </div>

                        {qty > 0 ? (
                          <div className="flex items-center gap-2 bg-blue-50 border border-brand-orange/40 rounded-2xl px-2.5 py-1 shadow-xs">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onUpdateQuantity(dish.id, -1);
                              }}
                              className="w-6 h-6 rounded-xl bg-white text-brand-orange hover:bg-blue-100 flex items-center justify-center font-black text-sm shadow-2xs cursor-pointer active:scale-95"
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
                              className="w-6 h-6 rounded-xl bg-brand-orange text-white hover:bg-blue-950 flex items-center justify-center font-black text-sm shadow-2xs cursor-pointer active:scale-95"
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
                                ? "bg-emerald-500 text-white shadow-md"
                                : "bg-gradient-to-r from-brand-orange to-blue-900 text-white hover:from-blue-950 hover:to-blue-800 shadow-md hover:shadow-lg"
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
                                <span>ADD</span>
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

        {/* SECTION 2: ALL RESTAURANTS (Shown in 'all' or 'restaurants' tab) */}
        {(activeTab === "all" || activeTab === "restaurants") && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl sm:text-2xl font-black text-gray-900 font-display tracking-tight flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-brand-orange" />
                  <span>Top Restaurants With Online Delivery</span>
                  <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-blue-100 text-brand-orange">
                    {filteredRestaurants.length} places
                  </span>
                </h2>
                <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                  Browse restaurant profiles, verified hygiene ratings, menus &
                  direct order
                </p>
              </div>
            </div>

            {filteredRestaurants.length === 0 ? (
              <div className="p-10 text-center bg-white rounded-3xl border border-gray-100 shadow-sm text-gray-500">
                <Utensils className="w-10 h-10 text-gray-300 mx-auto mb-2.5" />
                <p className="font-extrabold text-gray-800 text-base">
                  No restaurants match your filters
                </p>
                <button
                  onClick={clearFilters}
                  className="mt-3 text-xs font-black text-brand-orange hover:underline cursor-pointer"
                >
                  Reset filters & search
                </button>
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
                          {res.badge ? (
                            <span className="px-3 py-1 rounded-full bg-brand-orange text-white text-[11px] font-black uppercase tracking-wider shadow-md">
                              {res.badge}
                            </span>
                          ) : (
                            <span />
                          )}
                          <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-xs text-gray-900 text-xs font-black shadow-md">
                            <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                            <span>{res.rating}</span>
                            <span className="text-[10px] text-gray-400 font-semibold">
                              ({res.reviews})
                            </span>
                          </div>
                        </div>

                        {/* Bottom image overlay (Discount Banner & delivery time) */}
                        <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between text-white">
                          <div>
                            {res.discount && (
                              <div className="inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-blue-950/95 backdrop-blur-xs text-white text-xs font-black uppercase tracking-wide shadow-md">
                                <Percent className="w-3 h-3" />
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
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-lg sm:text-xl font-black text-gray-900 font-display group-hover:text-brand-orange transition-colors truncate flex-1 min-w-0">
                            {res.name}
                          </h3>
                        </div>

                        {/* Cuisines */}
                        <p className="text-xs text-gray-500 truncate mt-1">
                          {Array.isArray(res.cuisine)
                            ? res.cuisine.join(" • ")
                            : res.cuisine}
                        </p>

                        {/* Distance & Price */}
                        <div className="flex items-center justify-between mt-3.5 text-xs font-semibold text-gray-600 border-t border-gray-100 pt-3">
                          <div className="flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-gray-400" />
                            <span>{res.distance || "2.0 km"}</span>
                          </div>
                          <span className="text-gray-400">•</span>
                          <span className="font-bold text-gray-800">
                            {res.priceForTwo}
                          </span>
                        </div>

                        {/* Menu Preview Dishes Strip */}
                        {Array.isArray(res.menu) && res.menu.length > 0 && (
                          <div className="mt-4 pt-3.5 border-t border-dashed border-gray-200">
                            <span className="text-[10px] font-black text-gray-400 uppercase tracking-wider block mb-2">
                              Signature Dishes:
                            </span>
                            <div className="space-y-1.5">
                              {res.menu.slice(0, 2).map((dish) => (
                                <div
                                  key={dish.id}
                                  className="flex items-center justify-between text-xs py-1"
                                >
                                  <div className="flex items-center gap-1.5 truncate max-w-[70%]">
                                    <span
                                      className={`w-2 h-2 rounded-full shrink-0 ${
                                        dish.isVeg
                                          ? "bg-emerald-500"
                                          : "bg-red-500"
                                      }`}
                                    />
                                    <span className="font-bold text-gray-800 truncate">
                                      {dish.name}
                                    </span>
                                  </div>
                                  <span className="font-black text-gray-900 shrink-0">
                                    ₹{dish.price}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Footer Action */}
                    <div className="p-5 pt-0">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenMenu(res);
                        }}
                        className="w-full py-3 rounded-2xl bg-blue-50 hover:bg-brand-orange text-brand-orange hover:text-white font-black text-xs sm:text-sm border border-blue-200 hover:border-brand-orange transition-all duration-200 flex items-center justify-center gap-2 shadow-xs cursor-pointer active:scale-95"
                      >
                        <Utensils className="w-4 h-4" />
                        <span>View Full Menu & Order</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Verified Restaurant Details & FSSAI Information Modal */}
      <RestaurantInfoModal
        isOpen={Boolean(selectedInfoRestaurant)}
        onClose={() => setSelectedInfoRestaurant(null)}
        restaurant={selectedInfoRestaurant}
      />
    </div>
  );
};

export default AllDeliveryPage;
