import React, { useState } from "react";
import {
  ArrowLeft,
  Search,
  Star,
  Plus,
  Minus,
  ShoppingCart,
  Sparkles,
  Filter,
  CheckCircle2,
  Leaf,
  Flame,
  BadgeIndianRupee,
  RotateCcw,
} from "lucide-react";
import { localImages } from "../assets/images";
import WishlistButton from "./WishlistButton";

export const FoodCategoryPage = ({
  category,
  onBack,
  onAddToCart,
  onUpdateQuantity,
  cartItems = [],
  wishlist = [],
  onToggleWishlist,
  onOpenCart,
  onSelectCategory,
  allCategories = [],
}) => {
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("all"); // 'all', 'veg', 'non-veg', 'budget', 'rated'
  const [addedAnimation, setAddedAnimation] = useState(null);

  if (!category) return null;

  // Filter items
  const filteredItems = category.items.filter((item) => {
    // Search
    if (search.trim()) {
      const q = search.toLowerCase();
      const matchName = item.name.toLowerCase().includes(q);
      const matchDesc = item.description?.toLowerCase().includes(q);
      const matchRes = item.restaurant?.toLowerCase().includes(q);
      if (!matchName && !matchDesc && !matchRes) return false;
    }

    // Filter type
    if (filterType === "veg" && !item.isVeg) return false;
    if (filterType === "non-veg" && item.isVeg) return false;
    if (filterType === "budget" && item.price > 200) return false;
    if (filterType === "rated" && item.rating < 4.8) return false;

    return true;
  });

  const cartCount = cartItems.reduce((acc, ci) => acc + ci.quantity, 0);

  const handleAdd = (item) => {
    onAddToCart({
      id: item.id,
      name: item.name,
      price: item.price,
      image: item.image,
      restaurantName: item.restaurant,
    });
    setAddedAnimation(item.id);
    setTimeout(() => setAddedAnimation(null), 1200);
  };

  const handleDecrease = (e, item) => {
    e.stopPropagation();
    if (onUpdateQuantity) {
      onUpdateQuantity(item.id, -1);
    }
  };

  const handleIncrease = (e, item) => {
    e.stopPropagation();
    if (onUpdateQuantity) {
      onUpdateQuantity(item.id, 1);
    } else {
      handleAdd(item);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#1E1E24] animate-fade-in pb-16 pt-16 sm:pt-20">
      {/* Top Sticky Sub-Navigation Bar */}
      <div className="back-navigation-toolbar sticky top-14 sm:top-[72px] z-30 bg-white/95 backdrop-blur-md border-b border-gray-200/80 shadow-xs">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-12 sm:h-16 flex items-center justify-between gap-2 sm:gap-4">
          {/* Back button with breadcrumb */}
          <div className="flex items-center gap-1.5 sm:gap-3 truncate">
            <button
              onClick={onBack}
              className="flex items-center gap-1.5 text-gray-700 hover:text-brand-orange font-bold text-xs sm:text-sm transition-colors py-1.5 px-2.5 sm:py-2 sm:px-3 rounded-full hover:bg-blue-50 active:scale-95 border border-transparent hover:border-blue-200 shrink-0 min-h-[36px]"
              aria-label="Back to home"
            >
              <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
              <span>Back</span>
            </button>
            <span className="hidden xs:inline text-gray-300">/</span>
            <span className="hidden xs:inline text-xs font-semibold text-gray-500">
              Categories
            </span>
            <span className="text-gray-300">/</span>
            <span className="text-xs font-black text-gray-900 truncate max-w-[120px] sm:max-w-none">
              {category.name}
            </span>
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 w-full">
        {/* Elegant Category Hero Card */}
        <div className="relative rounded-2xl sm:rounded-[36px] overflow-hidden bg-gradient-to-r from-[#0A2540] via-[#0D3459] to-[#123E6B] text-white p-4 sm:p-8 lg:p-10 shadow-xl border border-white/10 mt-3 sm:mt-5 mb-5 sm:mb-8">
          {/* Background image blend */}
          <div className="absolute top-0 right-0 w-full sm:w-1/2 h-full opacity-20 sm:opacity-30 mix-blend-screen pointer-events-none overflow-hidden">
            <img
              src={category.image || localImages.catBiryani}
              alt={category.name}
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = localImages.catBiryani;
              }}
              className="w-full h-full object-cover scale-110 blur-[1px]"
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-r from-[#0A2540] via-[#0A2540]/90 to-transparent sm:to-transparent" />

          {/* Banner Content */}
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-6">
            <div className="space-y-2.5 sm:space-y-3 max-w-2xl">
              <div className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-amber-300 text-[10px] sm:text-xs font-extrabold tracking-wide uppercase shadow-xs">
                <Sparkles className="w-3 sm:w-3.5 h-3 sm:h-3.5" />
                <span>{category.items.length} Authentic Dishes Available</span>
              </div>
              <h2 className="text-2xl sm:text-4xl lg:text-5xl font-black font-display tracking-tight text-white drop-shadow-md">
                {category.name}
              </h2>
              <p className="text-xs sm:text-sm md:text-base text-gray-200 font-medium leading-relaxed max-w-xl">
                {category.tagline}
              </p>

              {/* Trust feature pills */}
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 pt-1 text-[10px] sm:text-xs font-bold text-white/80">
                <span className="bg-white/10 backdrop-blur-sm px-2 sm:px-2.5 py-1 rounded-lg border border-white/15">
                  ⚡ 25-30 Mins Delivery
                </span>
                <span className="bg-white/10 backdrop-blur-sm px-2 sm:px-2.5 py-1 rounded-lg border border-white/15">
                  ★ 4.8 Top Rated
                </span>
                <span className="bg-white/10 backdrop-blur-sm px-2 sm:px-2.5 py-1 rounded-lg border border-white/15">
                  🛡️ 100% Fresh
                </span>
              </div>
            </div>

            {/* Quick Search inside Category */}
            <div className="w-full md:w-80 shrink-0">
              <div className="relative">
                <Search className="w-4 h-4 text-white/60 absolute left-3.5 top-1/2 transform -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={`Search ${category.name} dishes...`}
                  className="w-full pl-10 pr-9 py-2.5 sm:py-3 rounded-xl sm:rounded-2xl bg-white/15 hover:bg-white/20 focus:bg-white text-white focus:text-gray-900 text-xs sm:text-sm font-semibold placeholder-white/60 focus:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-orange shadow-md transition-all border border-white/20 focus:border-transparent backdrop-blur-md"
                />
                {search && (
                  <button
                    onClick={() => setSearch("")}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xs font-bold bg-white/80 hover:bg-white rounded-full w-4 h-4 flex items-center justify-center transition"
                  >
                    ✕
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Filter Chips Bar */}
        <div className="flex items-center justify-between gap-3 flex-wrap mb-5 sm:mb-8 pb-3 sm:pb-4 border-b border-gray-200">
          <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar py-1">
            {[
              { id: "all", label: `All Dishes`, icon: Sparkles },
              {
                id: "veg",
                label: "Pure Veg",
                icon: Leaf,
                activeColor:
                  "bg-emerald-50 text-emerald-800 border-emerald-500",
              },
              {
                id: "non-veg",
                label: "Non-Veg",
                icon: Flame,
                activeColor: "bg-red-50 text-red-800 border-red-500",
              },
              {
                id: "budget",
                label: "Under ₹200",
                icon: BadgeIndianRupee,
                activeColor: "bg-blue-50 text-blue-900 border-blue-700",
              },
              {
                id: "rated",
                label: "Top Rated (4.8+)",
                icon: Star,
                activeColor: "bg-amber-50 text-amber-900 border-amber-400",
              },
            ].map((f) => {
              const isActive = filterType === f.id;
              const IconComp = f.icon;
              return (
                <button
                  key={f.id}
                  onClick={() => setFilterType(f.id)}
                  className={`flex items-center gap-1.5 text-xs sm:text-sm font-semibold px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-xl transition-all shrink-0 border min-h-[38px] active:scale-95 ${
                    isActive
                      ? f.activeColor
                        ? `${f.activeColor} font-bold shadow-xs`
                        : "bg-brand-orange text-white border-brand-orange shadow-md font-bold"
                      : "bg-white text-gray-700 border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                  }`}
                >
                  <IconComp
                    className={`w-3.5 h-3.5 ${isActive ? "stroke-[2.5]" : "text-gray-400"}`}
                  />
                  <span>{f.label}</span>
                </button>
              );
            })}

            {filterType !== "all" && (
              <button
                onClick={() => setFilterType("all")}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 transition-colors border border-red-200 shrink-0"
                title="Reset dish filter"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset</span>
              </button>
            )}
          </div>

          <span className="text-xs font-semibold text-gray-500">
            Showing{" "}
            <strong className="text-gray-900">{filteredItems.length}</strong>{" "}
            dishes
          </span>
        </div>

        {/* Empty State */}
        {filteredItems.length === 0 ? (
          <div className="bg-white rounded-3xl p-8 sm:p-12 text-center border border-gray-200 shadow-sm my-6 sm:my-8">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-blue-50 text-brand-orange flex items-center justify-center mx-auto mb-4">
              <Filter className="w-7 h-7 sm:w-8 sm:h-8" />
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-gray-800">
              No dishes match your filter
            </h3>
            <p className="text-xs sm:text-sm text-gray-500 max-w-sm mx-auto mt-1">
              Try switching your search query or reset filters to see all
              delicious {category.name} options.
            </p>
            <button
              onClick={() => {
                setFilterType("all");
                setSearch("");
              }}
              className="mt-5 px-6 py-2.5 rounded-full bg-brand-orange text-white font-bold text-xs sm:text-sm shadow hover:bg-blue-950 transition active:scale-95"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          /* High-Converting, Modern Dish Cards Grid: 2 columns on mobile, 3 on tablet, 4 on desktop */
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
            {filteredItems.map((item) => {
              const inCart = cartItems.find((ci) => ci.id === item.id);
              const isAdded = addedAnimation === item.id;

              return (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl sm:rounded-3xl overflow-hidden border border-gray-150 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between group"
                >
                  {/* Dish Image Banner */}
                  <div className="relative h-32 xs:h-36 sm:h-44 md:h-48 w-full overflow-hidden bg-gray-100">
                    <img
                      src={
                        item.image || category.image || localImages.dishPaneer
                      }
                      alt={item.name}
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = category.image || localImages.dishPaneer;
                      }}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />

                    {/* Veg / Non-Veg Indicator */}
                    <span
                      className={`absolute top-2 left-2 sm:top-3 sm:left-3 w-4 h-4 sm:w-5 sm:h-5 rounded-md sm:rounded-lg flex items-center justify-center bg-white/95 shadow-md border ${
                        item.isVeg ? "border-emerald-600" : "border-red-600"
                      }`}
                    >
                      <span
                        className={`w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full ${item.isVeg ? "bg-emerald-600" : "bg-red-600"}`}
                      />
                    </span>

                    <WishlistButton
                      item={item}
                      restaurantName={item.restaurant}
                      wishlist={wishlist}
                      onToggleWishlist={onToggleWishlist}
                      buttonClassName="absolute top-2 right-2 sm:top-3 sm:right-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-black/45 shadow transition hover:bg-black/65 active:scale-90"
                    />

                    {/* Rating badge */}
                    <div className="absolute top-2 right-12 sm:top-3 sm:right-14 flex items-center gap-0.5 sm:gap-1 bg-black/65 backdrop-blur-md text-white text-[10px] sm:text-xs font-black px-1.5 sm:px-2.5 py-0.5 sm:py-1 rounded-lg sm:rounded-xl border border-white/20 shadow-sm">
                      <span>{item.rating}</span>
                      <Star className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-amber-400 text-amber-400" />
                    </div>

                    {/* Restaurant origin tag */}
                    <div className="absolute bottom-2 left-2 right-2 sm:bottom-3 sm:left-3 sm:right-3">
                      <span className="text-[9px] sm:text-[11px] font-bold text-white/95 bg-black/55 backdrop-blur-sm px-2 py-0.5 sm:py-1 rounded-md sm:rounded-lg truncate max-w-full inline-block">
                        {item.restaurant}
                      </span>
                    </div>
                  </div>

                  {/* Dish Details */}
                  <div className="p-2.5 sm:p-4 lg:p-5 flex flex-col justify-between flex-1">
                    <div>
                      <h4 className="font-bold sm:font-black text-xs sm:text-base lg:text-lg text-gray-900 group-hover:text-brand-orange transition-colors truncate">
                        {item.name}
                      </h4>
                      <p className="text-[10px] sm:text-xs text-gray-500 mt-1 line-clamp-1 sm:line-clamp-2 leading-relaxed hidden xs:block">
                        {item.description}
                      </p>
                    </div>

                    {/* Price & Add to cart button */}
                    <div className="mt-2.5 sm:mt-4 pt-2 sm:pt-3.5 border-t border-gray-100 flex items-center justify-between gap-1.5 sm:gap-2">
                      <div>
                        <span className="text-[9px] sm:text-[10px] text-gray-400 uppercase font-bold sm:font-black tracking-wider block">
                          Price
                        </span>
                        <span className="text-sm sm:text-lg lg:text-xl font-black text-gray-900 font-display">
                          ₹{item.price}
                        </span>
                      </div>

                      {inCart ? (
                        <div className="flex items-center bg-emerald-600 text-white rounded-xl sm:rounded-2xl shadow-md p-0.5 sm:p-1 border border-emerald-500 animate-in fade-in zoom-in-95 duration-200">
                          <button
                            onClick={(e) => handleDecrease(e, item)}
                            className="w-6 h-6 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl flex items-center justify-center hover:bg-emerald-700 active:scale-90 transition-all font-black text-white"
                            title="Decrease quantity"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3 h-3 sm:w-3.5 sm:h-3.5 stroke-[3]" />
                          </button>
                          <span className="px-1.5 sm:px-3 text-xs sm:text-sm font-black text-white min-w-[16px] sm:min-w-[20px] text-center select-none">
                            {inCart.quantity}
                          </span>
                          <button
                            onClick={(e) => handleIncrease(e, item)}
                            className="w-6 h-6 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl flex items-center justify-center hover:bg-emerald-700 active:scale-90 transition-all font-black text-white"
                            title="Increase quantity"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3 h-3 sm:w-3.5 sm:h-3.5 stroke-[3]" />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => handleAdd(item)}
                          className={`px-3 sm:px-5 py-1.5 sm:py-2.5 rounded-xl sm:rounded-2xl font-bold sm:font-black text-[11px] sm:text-xs shadow-md transition-all active:scale-95 flex items-center gap-1 sm:gap-1.5 min-h-[34px] sm:min-h-[40px] ${
                            isAdded
                              ? "bg-emerald-500 text-white"
                              : "bg-brand-orange hover:bg-blue-950 text-white shadow-blue-900/20"
                          }`}
                          aria-label={`Add ${item.name} to cart`}
                        >
                          {isAdded ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 animate-bounce" />
                              <span>Added</span>
                            </>
                          ) : (
                            <>
                              <Plus className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[3]" />
                              <span>ADD</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Other Categories Strip at the Bottom */}
        {allCategories.length > 0 && (
          <div className="mt-16 pt-10 border-t border-gray-200">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-xl sm:text-2xl font-black text-gray-900 font-display">
                  Explore More Categories
                </h3>
                <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                  Craving something else? Discover our 30 culinary collections
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
              {allCategories
                .filter((c) => c.id !== category.id)
                .slice(0, 6)
                .map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => onSelectCategory(cat)}
                    className="p-3 bg-white rounded-2xl border border-gray-100 hover:border-blue-300 hover:shadow-md transition-all text-center group flex flex-col items-center"
                  >
                    <div className="w-14 h-14 rounded-full overflow-hidden mb-2 shadow-inner group-hover:scale-105 transition-transform">
                      <img
                        src={cat.image || localImages.catBiryani}
                        alt={cat.name}
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = localImages.catBiryani;
                        }}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                    </div>
                    <span className="text-xs font-bold text-gray-800 group-hover:text-brand-orange transition-colors truncate w-full">
                      {cat.name}
                    </span>
                    <span className="text-[10px] text-gray-400 font-medium">
                      {cat.items.length} items
                    </span>
                  </button>
                ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default FoodCategoryPage;
