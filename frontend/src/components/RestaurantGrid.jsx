import React, { useState, useEffect, useRef } from "react";
import {
  Star,
  Clock,
  MapPin,
  Tag,
  ChevronRight,
  Sparkles,
  SlidersHorizontal,
  ArrowUpDown,
  Zap,
  Leaf,
  Check,
  X,
  RotateCcw,
  Percent,
  BadgeIndianRupee,
  ChevronDown,
  Info,
} from "lucide-react";
import { localImages } from "../assets/images";
import { RestaurantInfoModal } from "./RestaurantInfoModal";
import WishlistButton from "./WishlistButton";
import { getWishlistItemKey } from "../utils/wishlist";

export const RestaurantGrid = ({
  restaurants = [],
  wishlist = [],
  onToggleWishlist,
  isLoading = false,
  onOpenMenu,
  onAddToCart,
  searchQuery,
  selectedCategory,
  selectedLocation,
  locationDetails,
  onOpenLocationModal,
  onViewAll,
}) => {
  // Multi-select active filters set
  const [activeFilters, setActiveFilters] = useState([]); // ['fast', 'rated', 'offers', 'veg', 'budget']
  const [sortBy, setSortBy] = useState("relevance"); // 'relevance' | 'rating' | 'time' | 'priceAsc' | 'priceDesc'
  const [isSortOpen, setIsSortOpen] = useState(false);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [activeModalTab, setActiveModalTab] = useState("sort");
  const [selectedInfoRestaurant, setSelectedInfoRestaurant] = useState(null);

  // View All / View More pagination state for Top Restaurants
  const INITIAL_DISPLAY_COUNT = 3;
  const [visibleCount, setVisibleCount] = useState(INITIAL_DISPLAY_COUNT);

  const sortDropdownRef = useRef(null);

  // Close sort dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        sortDropdownRef.current &&
        !sortDropdownRef.current.contains(e.target)
      ) {
        setIsSortOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Lock body scroll when filter modal is open
  useEffect(() => {
    if (isFilterModalOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isFilterModalOpen]);

  // Toggle individual filter chip
  const toggleFilter = (filterId) => {
    setActiveFilters((prev) =>
      prev.includes(filterId)
        ? prev.filter((id) => id !== filterId)
        : [...prev, filterId],
    );
  };

  const clearAllFilters = () => {
    setActiveFilters([]);
    setSortBy("relevance");
  };

  // Extract numeric price for filtering & sorting
  const extractPrice = (priceStr) => {
    if (!priceStr) return 300;
    const match = priceStr.match(/\d+/);
    return match ? parseInt(match[0], 10) : 300;
  };

  // Extract minimum delivery minutes
  const extractTime = (timeStr) => {
    if (!timeStr) return 25;
    const match = timeStr.match(/\d+/);
    return match ? parseInt(match[0], 10) : 25;
  };

  // 1. Filter restaurants combinatorially
  const filtered = restaurants.filter((r) => {
    // Search query match
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const matchName = r.name.toLowerCase().includes(q);
      const matchCuisine = Array.isArray(r.cuisine)
        ? r.cuisine.some((c) => c.toLowerCase().includes(q))
        : typeof r.cuisine === "string" && r.cuisine.toLowerCase().includes(q);
      const matchMenu = r.menu?.some((m) => m.name.toLowerCase().includes(q));
      if (!matchName && !matchCuisine && !matchMenu) return false;
    }

    // Category match
    if (selectedCategory && selectedCategory !== "all") {
      const catMatches =
        (Array.isArray(r.cuisine)
          ? r.cuisine.some((c) =>
              c.toLowerCase().includes(selectedCategory.toLowerCase()),
            )
          : typeof r.cuisine === "string" &&
            r.cuisine.toLowerCase().includes(selectedCategory.toLowerCase())) ||
        r.menu?.some((m) =>
          m.category.toLowerCase().includes(selectedCategory.toLowerCase()),
        );
      if (!catMatches) return false;
    }

    // Multi-select active filters
    if (activeFilters.includes("fast")) {
      const mins = extractTime(r.time || r.deliveryTime);
      if (mins > 25) return false;
    }

    if (activeFilters.includes("rated")) {
      if ((r.rating || 0) < 4.5) return false;
    }

    if (activeFilters.includes("veg")) {
      if (!r.isVeg && !r.pureVeg) return false;
    }

    if (activeFilters.includes("offers")) {
      if (!r.discount && !r.offer) return false;
    }

    if (activeFilters.includes("budget")) {
      const price = extractPrice(r.priceForTwo);
      if (price > 250) return false;
    }

    return true;
  });

  // 2. Sort filtered restaurants
  const sortedRestaurants = [...filtered].sort((a, b) => {
    if (sortBy === "rating") {
      return (b.rating || 0) - (a.rating || 0);
    }
    if (sortBy === "time") {
      return (
        extractTime(a.time || a.deliveryTime) -
        extractTime(b.time || b.deliveryTime)
      );
    }
    if (sortBy === "priceAsc") {
      return extractPrice(a.priceForTwo) - extractPrice(b.priceForTwo);
    }
    if (sortBy === "priceDesc") {
      return extractPrice(b.priceForTwo) - extractPrice(a.priceForTwo);
    }
    return 0; // relevance / default
  });

  const sortOptions = [
    { id: "relevance", label: "Relevance (Default)" },
    { id: "rating", label: "Rating: High to Low" },
    { id: "time", label: "Delivery Time: Fastest First" },
    { id: "priceAsc", label: "Cost: Low to High" },
    { id: "priceDesc", label: "Cost: High to Low" },
  ];

  const currentSortLabel =
    sortOptions.find((o) => o.id === sortBy)?.label || "Relevance";
  const totalActiveCount =
    activeFilters.length + (sortBy !== "relevance" ? 1 : 0);

  // Quick toggle pill definitions
  const quickFilterPills = [
    {
      id: "fast",
      label: "Fast Delivery",
      icon: Zap,
      inactiveIconColor: "text-amber-500",
      activeIconColor: "text-amber-400 stroke-[2.5]",
    },
    {
      id: "rated",
      label: "Ratings 4.5+",
      icon: Star,
      inactiveIconColor: "fill-amber-400 text-amber-400",
      activeIconColor: "fill-amber-400 text-amber-400",
    },
    {
      id: "offers",
      label: "Great Offers",
      icon: Percent,
      inactiveIconColor: "text-brand-orange",
      activeIconColor: "text-blue-400 stroke-[2.5]",
    },
    {
      id: "veg",
      label: "Pure Veg",
      isVegSymbol: true,
    },
    {
      id: "budget",
      label: "Under ₹250",
      icon: BadgeIndianRupee,
      inactiveIconColor: "text-blue-900",
      activeIconColor: "text-sky-400 stroke-[2.5]",
    },
  ];

  return (
    <section className="py-6 sm:py-8 max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 w-full">
      {/* Title & Restaurant Count */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 sm:gap-4 mb-4 sm:mb-6">
        <div>
          <div
            onClick={() => {
              if (onViewAll) {
                onViewAll();
              }
            }}
            className="group cursor-pointer inline-block"
            title="View all restaurants with online delivery"
          >
            <h2 className="text-xl sm:text-2xl md:text-3xl font-black text-gray-900 group-hover:text-brand-orange font-display tracking-tight flex items-center gap-2 flex-wrap transition-colors">
              <span>Top Restaurants with Online Delivery</span>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-100 text-brand-orange shadow-xs group-hover:bg-brand-orange group-hover:text-white transition-colors">
                {sortedRestaurants.length} places
              </span>
              <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-brand-orange group-hover:translate-x-1 transition-all" />
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Hand-picked gourmet hubs and street food favorites with live
            tracking
          </p>

          {/* Location Delivery Info Chip */}
          {selectedLocation && (
            <div className="flex items-center gap-2 mt-2.5 flex-wrap">
              <span className="text-xs font-semibold text-gray-700 bg-blue-50 border border-blue-200/80 px-3 py-1 rounded-full flex items-center gap-1.5 shadow-xs">
                <MapPin className="w-3.5 h-3.5 text-brand-orange" />
                <span>
                  Delivering to:{" "}
                  <strong className="text-gray-900">{selectedLocation}</strong>
                </span>
                {locationDetails?.estimatedDeliveryTime && (
                  <span className="text-emerald-700 bg-emerald-100 font-bold px-2 py-0.5 rounded-full text-[10px] ml-1">
                    ⚡ {locationDetails.estimatedDeliveryTime}
                  </span>
                )}
              </span>
              {onOpenLocationModal && (
                <button
                  onClick={onOpenLocationModal}
                  className="text-xs font-bold text-brand-orange hover:text-blue-700 hover:underline cursor-pointer"
                >
                  Change Location
                </button>
              )}
            </div>
          )}
        </div>

        {/* Header 'View More' Button */}
        {sortedRestaurants.length > INITIAL_DISPLAY_COUNT && (
          <button
            onClick={() => {
              if (onViewAll) {
                onViewAll();
              } else {
                setVisibleCount((prev) =>
                  prev >= sortedRestaurants.length
                    ? INITIAL_DISPLAY_COUNT
                    : sortedRestaurants.length,
                );
              }
            }}
            className="self-start md:self-center inline-flex items-center gap-1.5 text-xs sm:text-sm font-extrabold text-brand-orange hover:text-blue-900 transition-colors bg-blue-50 hover:bg-blue-100 px-4 py-2 rounded-full border border-blue-200 shadow-xs active:scale-95 shrink-0 cursor-pointer"
          >
            <span>View All ({sortedRestaurants.length})</span>
            <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </button>
        )}
      </div>

      {/* Unserviceable location message */}
      {locationDetails && locationDetails.serviceable === false && (
        <div className="mb-8 p-5 sm:p-6 rounded-3xl bg-amber-50 border border-amber-200 text-amber-900 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm animate-fade-in">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-2xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-md">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-extrabold text-sm sm:text-base text-gray-900 leading-tight">
                No active delivery partners currently in {selectedLocation}
              </h4>
              <p className="text-xs text-gray-600 mt-1 max-w-xl">
                We are expanding rapidly! We currently provide express 20-min
                delivery across popular hubs in Bengaluru, Delhi, Mumbai, and
                Hyderabad.
              </p>
            </div>
          </div>
          {onOpenLocationModal && (
            <button
              onClick={onOpenLocationModal}
              className="px-4 py-2.5 rounded-xl bg-brand-orange hover:bg-blue-950 text-white text-xs font-bold shadow-md transition active:scale-95 shrink-0"
            >
              Select Serviceable Address
            </button>
          )}
        </div>
      )}

      {/* Modern Filter & Sort Bar */}
      <div className="mb-6 sm:mb-8 w-full">
        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 py-1 px-0.5">
          {/* 1. All Filters Modal Trigger Button */}
          <button
            onClick={() => setIsFilterModalOpen(true)}
            className={`flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all duration-150 shrink-0 border min-h-[38px] active:scale-95 shadow-[0_1px_2px_rgba(0,0,0,0.06)] cursor-pointer select-none ${
              totalActiveCount > 0
                ? "bg-gray-900 text-white border-gray-900 shadow-sm font-bold"
                : "bg-white hover:bg-gray-50 text-gray-700 border-gray-200/90 hover:border-gray-300"
            }`}
            aria-label="Open filter settings modal"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Filters</span>
            {totalActiveCount > 0 && (
              <span className="w-5 h-5 rounded-full bg-brand-orange text-white text-[11px] font-black flex items-center justify-center shrink-0 ml-0.5 shadow-xs">
                {totalActiveCount}
              </span>
            )}
          </button>

          {/* 2. Reset / Clear All Button - PLACED DIRECTLY AT FRONT SO NEVER HIDDEN */}
          {totalActiveCount > 0 && (
            <button
              onClick={clearAllFilters}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs sm:text-sm font-bold text-red-600 bg-red-50 hover:bg-red-100 transition-all shrink-0 border border-red-200 shadow-[0_1px_2px_rgba(0,0,0,0.05)] active:scale-95 cursor-pointer animate-in fade-in zoom-in-95"
              title="Reset all filters and sort"
            >
              <RotateCcw className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Reset</span>
            </button>
          )}

          {/* 3. Sort Dropdown Popover */}
          <div className="relative shrink-0" ref={sortDropdownRef}>
            <button
              onClick={() => setIsSortOpen(!isSortOpen)}
              className={`flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all duration-150 border min-h-[38px] active:scale-95 shadow-[0_1px_2px_rgba(0,0,0,0.06)] cursor-pointer select-none ${
                sortBy !== "relevance"
                  ? "bg-gray-900 text-white border-gray-900 font-bold shadow-sm"
                  : "bg-white hover:bg-gray-50 text-gray-700 border-gray-200/90 hover:border-gray-300"
              }`}
            >
              <ArrowUpDown className="w-3.5 h-3.5" />
              <span>
                {sortBy === "relevance" ? "Sort By" : currentSortLabel}
              </span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ${isSortOpen ? "rotate-180" : ""}`}
              />
            </button>

            {isSortOpen && (
              <div className="absolute left-0 top-full mt-2 w-56 sm:w-64 bg-white rounded-2xl shadow-xl border border-gray-100 p-1.5 z-40 animate-in fade-in zoom-in-95">
                <div className="text-[10px] font-bold uppercase tracking-wider text-gray-400 px-3 py-1.5">
                  Sort Restaurants By
                </div>
                {sortOptions.map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => {
                      setSortBy(opt.id);
                      setIsSortOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between transition-colors ${
                      sortBy === opt.id
                        ? "bg-blue-50 text-brand-orange font-bold"
                        : "hover:bg-gray-50 text-gray-700"
                    }`}
                  >
                    <span>{opt.label}</span>
                    {sortBy === opt.id && (
                      <Check className="w-3.5 h-3.5 text-brand-orange stroke-[2.5]" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Divider */}
          <div className="h-5 w-px bg-gray-200 shrink-0 mx-0.5" />

          {/* 4. Quick Multi-Select Interactive Chips */}
          {quickFilterPills.map((pill) => {
            const isActive = activeFilters.includes(pill.id);
            const IconComponent = pill.icon;

            return (
              <button
                key={pill.id}
                onClick={() => toggleFilter(pill.id)}
                className={`flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all duration-150 shrink-0 border min-h-[38px] active:scale-95 shadow-[0_1px_2px_rgba(0,0,0,0.06)] cursor-pointer select-none ${
                  isActive
                    ? "bg-gray-900 text-white border-gray-900 shadow-sm font-bold"
                    : "bg-white hover:bg-gray-50 text-gray-700 border-gray-200/90 hover:border-gray-300"
                }`}
              >
                {pill.isVegSymbol ? (
                  <span
                    className={`inline-flex items-center justify-center w-3.5 h-3.5 rounded-[4px] border-[1.5px] p-[1.5px] ${isActive ? "border-emerald-400 bg-emerald-950/40" : "border-emerald-600 bg-white"}`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${isActive ? "bg-emerald-400" : "bg-emerald-600"}`}
                    />
                  </span>
                ) : (
                  <IconComponent
                    className={`w-3.5 h-3.5 ${isActive ? pill.activeIconColor || "text-white" : pill.inactiveIconColor || "text-gray-400"}`}
                  />
                )}
                <span>{pill.label}</span>
                {isActive && (
                  <span
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFilter(pill.id);
                    }}
                    className="w-4 h-4 rounded-full bg-white/20 hover:bg-white/35 flex items-center justify-center ml-0.5 text-white transition-colors"
                  >
                    <X className="w-2.5 h-2.5 stroke-[2.5]" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Advanced Filter & Sort Modal / Drawer */}
      {isFilterModalOpen && (
        <div
          onClick={() => setIsFilterModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/65 backdrop-blur-sm animate-fade-in overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl sm:rounded-3xl max-w-xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-gray-100 my-auto overflow-hidden animate-in zoom-in-95"
          >
            {/* Modal Header */}
            <div className="p-4 sm:p-5 border-b border-gray-100 flex items-center justify-between bg-white shrink-0">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-5 h-5 text-brand-orange" />
                <h3 className="text-lg font-black font-display text-gray-900">
                  Filters & Sorting
                </h3>
                {totalActiveCount > 0 && (
                  <span className="text-xs font-bold bg-blue-100 text-brand-orange px-2 py-0.5 rounded-full">
                    {totalActiveCount} active
                  </span>
                )}
              </div>
              <button
                onClick={() => setIsFilterModalOpen(false)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 flex items-center justify-center transition active:scale-90"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body with Left Category Tabs & Right Content */}
            <div className="flex-1 overflow-y-auto flex flex-col sm:flex-row min-h-[320px]">
              {/* Tab Selector */}
              <div className="w-full sm:w-44 bg-gray-50 border-b sm:border-b-0 sm:border-r border-gray-100 p-2 sm:p-3 flex sm:flex-col gap-1 overflow-x-auto sm:overflow-x-visible no-scrollbar shrink-0">
                {[
                  { id: "sort", label: "Sort By" },
                  { id: "ratings", label: "Ratings" },
                  { id: "diet", label: "Food Preference" },
                  { id: "delivery", label: "Delivery Time" },
                  { id: "cost", label: "Cost for Two" },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveModalTab(tab.id)}
                    className={`px-3 py-2 sm:py-2.5 rounded-xl text-xs font-bold text-left transition-colors whitespace-nowrap ${
                      activeModalTab === tab.id
                        ? "bg-white text-brand-orange shadow-xs border border-gray-200/60"
                        : "text-gray-600 hover:bg-gray-100"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Tab Content Panels */}
              <div className="flex-1 p-4 sm:p-5 overflow-y-auto">
                {activeModalTab === "sort" && (
                  <div className="space-y-2.5">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
                      Sort Places By
                    </h4>
                    {sortOptions.map((opt) => (
                      <label
                        key={opt.id}
                        onClick={() => setSortBy(opt.id)}
                        className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all ${
                          sortBy === opt.id
                            ? "border-brand-orange bg-blue-50/50 text-gray-900 font-bold"
                            : "border-gray-100 hover:bg-gray-50 text-gray-700"
                        }`}
                      >
                        <span className="text-xs sm:text-sm">{opt.label}</span>
                        <input
                          type="radio"
                          name="sortOption"
                          checked={sortBy === opt.id}
                          onChange={() => setSortBy(opt.id)}
                          className="w-4 h-4 text-brand-orange focus:ring-brand-orange"
                        />
                      </label>
                    ))}
                  </div>
                )}

                {activeModalTab === "ratings" && (
                  <div className="space-y-2.5">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
                      Customer Ratings
                    </h4>
                    {[{ id: "rated", label: "Ratings 4.5 and above" }].map(
                      (opt) => {
                        const checked = activeFilters.includes(opt.id);
                        return (
                          <label
                            key={opt.id}
                            onClick={() => toggleFilter(opt.id)}
                            className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all ${
                              checked
                                ? "border-brand-orange bg-blue-50/50 text-gray-900 font-bold"
                                : "border-gray-100 hover:bg-gray-50 text-gray-700"
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                              <span className="text-xs sm:text-sm">
                                {opt.label}
                              </span>
                            </div>
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => {}}
                              className="w-4 h-4 text-brand-orange rounded focus:ring-brand-orange"
                            />
                          </label>
                        );
                      },
                    )}
                  </div>
                )}

                {activeModalTab === "diet" && (
                  <div className="space-y-2.5">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
                      Dietary Preferences
                    </h4>
                    <label
                      onClick={() => toggleFilter("veg")}
                      className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all ${
                        activeFilters.includes("veg")
                          ? "border-emerald-500 bg-emerald-50/50 text-emerald-900 font-bold"
                          : "border-gray-100 hover:bg-gray-50 text-gray-700"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <Leaf className="w-4 h-4 text-emerald-600" />
                        <span className="text-xs sm:text-sm">
                          Pure Vegetarian Restaurants Only
                        </span>
                      </div>
                      <input
                        type="checkbox"
                        checked={activeFilters.includes("veg")}
                        onChange={() => {}}
                        className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500"
                      />
                    </label>

                    <label
                      onClick={() => toggleFilter("offers")}
                      className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all ${
                        activeFilters.includes("offers")
                          ? "border-brand-orange bg-blue-50/50 text-gray-900 font-bold"
                          : "border-gray-100 hover:bg-gray-50 text-gray-700"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <Tag className="w-4 h-4 text-brand-orange" />
                        <span className="text-xs sm:text-sm">
                          Great Restaurant Offers & Deals
                        </span>
                      </div>
                      <input
                        type="checkbox"
                        checked={activeFilters.includes("offers")}
                        onChange={() => {}}
                        className="w-4 h-4 text-brand-orange rounded focus:ring-brand-orange"
                      />
                    </label>
                  </div>
                )}

                {activeModalTab === "delivery" && (
                  <div className="space-y-2.5">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
                      Speed of Delivery
                    </h4>
                    <label
                      onClick={() => toggleFilter("fast")}
                      className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all ${
                        activeFilters.includes("fast")
                          ? "border-amber-400 bg-amber-50/50 text-gray-900 font-bold"
                          : "border-gray-100 hover:bg-gray-50 text-gray-700"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <Zap className="w-4 h-4 text-amber-500" />
                        <span className="text-xs sm:text-sm">
                          Fast Delivery (under 25 mins)
                        </span>
                      </div>
                      <input
                        type="checkbox"
                        checked={activeFilters.includes("fast")}
                        onChange={() => {}}
                        className="w-4 h-4 text-brand-orange rounded focus:ring-brand-orange"
                      />
                    </label>
                  </div>
                )}

                {activeModalTab === "cost" && (
                  <div className="space-y-2.5">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
                      Price for Two
                    </h4>
                    <label
                      onClick={() => toggleFilter("budget")}
                      className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all ${
                        activeFilters.includes("budget")
                          ? "border-blue-700 bg-blue-50/50 text-gray-900 font-bold"
                          : "border-gray-100 hover:bg-gray-50 text-gray-700"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <BadgeIndianRupee className="w-4 h-4 text-blue-900" />
                        <span className="text-xs sm:text-sm">
                          Pocket Friendly (under ₹250 for two)
                        </span>
                      </div>
                      <input
                        type="checkbox"
                        checked={activeFilters.includes("budget")}
                        onChange={() => {}}
                        className="w-4 h-4 text-brand-orange rounded focus:ring-brand-orange"
                      />
                    </label>
                  </div>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-3.5 sm:p-4 border-t border-gray-100 bg-gray-50 flex items-center justify-between gap-3 shrink-0">
              <button
                onClick={clearAllFilters}
                className="px-4 py-2 text-xs font-bold text-gray-600 hover:text-gray-900 transition-colors"
              >
                Clear All
              </button>
              <button
                onClick={() => setIsFilterModalOpen(false)}
                className="px-5 py-2.5 rounded-xl bg-brand-orange hover:bg-blue-950 text-white text-xs sm:text-sm font-bold shadow-md transition-all active:scale-95"
              >
                Show {sortedRestaurants.length} Restaurants
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Grid of Restaurants / Loading / Empty States */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 lg:gap-7 animate-pulse">
          {[1, 2, 3, 4, 5, 6].map((idx) => (
            <div
              key={idx}
              className="bg-white rounded-3xl overflow-hidden border border-gray-100 shadow-sm p-4 space-y-3"
            >
              <div className="h-48 bg-gray-200 rounded-2xl w-full" />
              <div className="h-5 bg-gray-200 rounded-md w-3/4" />
              <div className="h-4 bg-gray-100 rounded-md w-1/2" />
              <div className="flex justify-between pt-2">
                <div className="h-4 bg-gray-200 rounded-md w-1/4" />
                <div className="h-4 bg-gray-200 rounded-md w-1/4" />
              </div>
            </div>
          ))}
        </div>
      ) : restaurants.length === 0 ? (
        <div className="bg-white rounded-3xl p-8 sm:p-12 text-center border border-gray-100 shadow-sm my-6 animate-fade-in">
          <div className="w-16 h-16 rounded-full bg-blue-50 text-brand-orange flex items-center justify-center mx-auto mb-4 shadow-sm">
            <MapPin className="w-8 h-8 text-brand-orange" />
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-gray-900 font-display">
            No restaurants available in this area
          </h3>
          <p className="text-xs sm:text-sm text-gray-500 max-w-md mx-auto mt-2 leading-relaxed">
            We currently don't have delivery partners delivering to{" "}
            <strong className="text-gray-800">{selectedLocation}</strong>. Try
            selecting another locality, popular hub, or saved address.
          </p>
          {onOpenLocationModal && (
            <button
              onClick={onOpenLocationModal}
              className="mt-5 px-6 py-3 rounded-2xl bg-gradient-to-r from-brand-orange to-blue-800 text-white font-extrabold text-xs sm:text-sm shadow-md hover:from-[#061830] hover:to-[#172554] transition active:scale-95"
            >
              Change Delivery Address
            </button>
          )}
        </div>
      ) : sortedRestaurants.length === 0 ? (
        <div className="bg-white rounded-3xl p-8 sm:p-12 text-center border border-gray-100 shadow-sm my-6">
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-blue-50 text-brand-orange flex items-center justify-center mx-auto mb-4">
            <SlidersHorizontal className="w-7 h-7 sm:w-8 sm:h-8" />
          </div>
          <h3 className="text-lg sm:text-xl font-bold text-gray-800">
            No restaurants match your filters
          </h3>
          <p className="text-xs sm:text-sm text-gray-500 max-w-md mx-auto mt-1">
            We couldn't find any restaurants matching your combination of
            filters. Try clearing some filters to see more delicious options.
          </p>
          <button
            onClick={clearAllFilters}
            className="mt-4 px-6 py-2.5 rounded-full bg-brand-orange text-white font-bold text-xs sm:text-sm shadow hover:bg-blue-950 transition active:scale-95 min-h-[40px]"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 xs:gap-5 sm:gap-6 lg:gap-7">
          {sortedRestaurants.slice(0, visibleCount).map((res) => {
            return (
              <div
                key={res.id}
                onClick={() => onOpenMenu(res)}
                className="bg-white rounded-2xl xs:rounded-3xl overflow-hidden border border-gray-100/90 shadow-card hover:shadow-card-hover transition-all duration-300 cursor-pointer group flex flex-col transform hover:-translate-y-1.5"
              >
                {/* Image Banner */}
                <div className="relative h-44 xs:h-48 sm:h-52 md:h-56 w-full overflow-hidden bg-gray-100">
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

                  {/* Subtle Dark Vignette at bottom */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />

                  {/* Badge (Bestseller, etc.) */}
                  {res.badge && (
                    <span className="restaurant-bestseller-badge absolute top-3 left-3 bg-white/90 backdrop-blur-md text-gray-900 text-[11px] font-black uppercase px-3 py-1 rounded-full shadow-md flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-brand-orange" />
                      {res.badge}
                    </span>
                  )}

                  {/* Favorite Button */}
                  <WishlistButton
                    item={res}
                    itemType="restaurant"
                    wishlist={wishlist}
                    onToggleWishlist={onToggleWishlist}
                    buttonClassName="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center hover:bg-black/60 transition active:scale-90"
                  />

                  {/* Discount tag badge bottom-left */}
                  {res.discount && (
                    <div className="absolute bottom-3 left-3 flex items-center gap-1.5 bg-gradient-to-r from-[#0A2540] to-[#172554] text-white font-extrabold text-xs px-3 py-1 rounded-xl shadow-lg">
                      <Tag className="w-3.5 h-3.5" />
                      {res.discount}
                    </div>
                  )}

                  {/* Time & Distance bottom-right */}
                  <div className="absolute bottom-3 right-3 flex items-center gap-1.5 text-white/95 text-xs font-bold bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-xl">
                    <Clock className="w-3.5 h-3.5 text-amber-300" />
                    {res.time}
                  </div>
                </div>

                {/* Card Details */}
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-extrabold text-lg text-gray-900 font-display group-hover:text-brand-orange transition-colors truncate flex-1 min-w-0">
                        {res.name}
                      </h3>
                      <div className="flex items-center gap-1 bg-emerald-600 text-white text-xs font-black px-2 py-0.5 rounded-lg shrink-0 shadow-sm">
                        <span>{res.rating}</span>
                        <Star className="w-3 h-3 fill-white" />
                      </div>
                    </div>

                    {/* Cuisines */}
                    <p className="text-gray-500 text-xs font-medium mt-1 truncate">
                      {res.cuisine.join(" • ")}
                    </p>

                    {/* Location & Price */}
                    <div className="flex items-center justify-between text-xs text-gray-500 font-semibold mt-2.5 pt-2 border-t border-gray-100">
                      <span className="flex items-center gap-1 text-gray-600">
                        <MapPin className="w-3.5 h-3.5 text-brand-orange" />
                        {res.distance} away
                      </span>
                      <span>{res.priceForTwo}</span>
                    </div>
                  </div>

                  {/* Quick Dish Teasers */}
                  <div className="mt-4 pt-3 border-t border-dashed border-gray-200">
                    <div className="flex items-center justify-between text-xs text-brand-orange font-bold">
                      <span>View Menu & Dishes ({res.menu.length})</span>
                      <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Bottom 'View All' Button */}
      {sortedRestaurants.length > 0 && (
        <div className="mt-8 sm:mt-10 flex flex-col items-center justify-center gap-2">
          <button
            onClick={() => {
              if (onViewAll) {
                onViewAll();
              } else {
                if (activeFilters.length > 0) {
                  clearAllFilters();
                }
                setVisibleCount((prev) =>
                  prev >= sortedRestaurants.length &&
                  sortedRestaurants.length > INITIAL_DISPLAY_COUNT
                    ? INITIAL_DISPLAY_COUNT
                    : sortedRestaurants.length,
                );
              }
            }}
            className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-2xl bg-white hover:bg-blue-50 text-brand-orange hover:text-blue-900 font-extrabold text-sm border-2 border-blue-200 hover:border-brand-orange shadow-md transition-all active:scale-95 cursor-pointer group"
          >
            <span>View All</span>
            <ChevronRight className="w-4 h-4 stroke-[2.5] transition-transform duration-200 group-hover:translate-x-1" />
          </button>
          <span className="text-[11px] font-semibold text-gray-400">
            Showing {Math.min(visibleCount, sortedRestaurants.length)} of{" "}
            {sortedRestaurants.length} places
          </span>
        </div>
      )}

      {/* Verified Restaurant Details & FSSAI Information Modal */}
      <RestaurantInfoModal
        isOpen={Boolean(selectedInfoRestaurant)}
        onClose={() => setSelectedInfoRestaurant(null)}
        restaurant={selectedInfoRestaurant}
      />
    </section>
  );
};

export default RestaurantGrid;
