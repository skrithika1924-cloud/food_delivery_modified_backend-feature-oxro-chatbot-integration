import React, { useState } from "react";
import {
  ArrowLeft,
  Star,
  Clock,
  MapPin,
  Plus,
  Minus,
  Check,
  Sparkles,
  Eye,
  Info,
  Share2,
  Heart,
  Tag,
  ShieldCheck,
  Search,
  SlidersHorizontal,
  ChevronRight,
} from "lucide-react";
import { localImages } from "../assets/images";
import { RestaurantInfoModal } from "./RestaurantInfoModal";
import WishlistButton from "./WishlistButton";

export const RestaurantDetailPage = ({
  restaurant,
  onBack,
  onAddToCart,
  onUpdateQuantity,
  cartItems = [],
  wishlist = [],
  onToggleWishlist,
  onOpenCart,
  selectedLocation,
  appliedCoupon = null,
  onApplyCoupon,
  onRemoveCoupon,
}) => {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [isVegOnly, setIsVegOnly] = useState(false);
  const [searchFilter, setSearchFilter] = useState("");
  const [previewDish, setPreviewDish] = useState(null);
  const [isInfoOpen, setIsInfoOpen] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);

  if (!restaurant) return null;

  // Categories extracted from menu
  const menuCategories = [
    "All",
    ...new Set((restaurant.menu || []).map((m) => m.category || "Specialties")),
  ];

  // Filter menu items
  const filteredMenu = (restaurant.menu || []).filter((item) => {
    if (isVegOnly && !item.isVeg) return false;
    if (
      selectedCategory !== "All" &&
      (item.category || "Specialties") !== selectedCategory
    )
      return false;
    if (searchFilter) {
      const q = searchFilter.toLowerCase();
      const matchName = item.name?.toLowerCase().includes(q);
      const matchDesc = item.description?.toLowerCase().includes(q);
      if (!matchName && !matchDesc) return false;
    }
    return true;
  });

  const cartTotalCount = cartItems.reduce(
    (acc, item) => acc + (item.quantity || 1),
    0,
  );
  const cartSubtotal = cartItems.reduce(
    (acc, item) => acc + item.price * (item.quantity || 1),
    0,
  );

  return (
    <div className="min-h-screen bg-[#faf8f5] text-gray-900 pb-28 animate-fade-in">
      {/* Top Navigation Bar */}
      <div className="back-navigation-toolbar sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-gray-100 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-2 text-sm font-extrabold text-gray-700 hover:text-brand-orange bg-gray-50 hover:bg-blue-50 px-3.5 py-2 rounded-xl transition-all border border-gray-200/80 cursor-pointer shadow-2xs active:scale-95"
            aria-label="Back to home"
          >
            <ArrowLeft className="w-4 h-4 stroke-[2.5]" />
            <span>Back</span>
          </button>

          <div className="flex-1 max-w-md mx-2 hidden sm:block truncate text-center">
            <span className="font-extrabold text-gray-900 text-sm sm:text-base font-display">
              {restaurant.name}
            </span>
          </div>

          <div className="w-10 sm:w-20" />
        </div>
      </div>

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-4 sm:pt-6">
        {/* Restaurant Hero Banner Card */}
        <div className="relative rounded-3xl overflow-hidden shadow-md border border-gray-200/80 bg-gray-900 text-white min-h-[220px] sm:min-h-[280px] flex flex-col justify-end p-5 sm:p-8">
          <img
            src={restaurant.image || localImages.resBurgerBarn}
            alt={restaurant.name}
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = localImages.resBurgerBarn;
            }}
            className="absolute inset-0 w-full h-full object-cover opacity-60"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent" />

          {/* Badge top-left */}
          {restaurant.badge && (
            <span className="absolute top-4 left-4 sm:top-6 sm:left-6 bg-white/90 backdrop-blur-md text-gray-900 text-xs font-black uppercase px-3.5 py-1 rounded-full shadow-md flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-brand-orange" />
              {restaurant.badge}
            </span>
          )}

          {/* Banner Content */}
          <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2 flex-wrap">
                <span className="bg-emerald-600 text-white text-xs font-black px-2.5 py-0.5 rounded-lg flex items-center gap-1 shadow-xs">
                  {restaurant.rating} <Star className="w-3 h-3 fill-white" />
                </span>
                <span className="text-xs text-white/90 font-semibold">
                  ({restaurant.reviews || "2.4k+"} reviews)
                </span>
                <span className="text-xs text-amber-300 font-bold">
                  • {restaurant.time || "20-25 mins"}
                </span>
                {restaurant.distance && (
                  <span className="text-xs text-white/80 font-medium">
                    • {restaurant.distance}
                  </span>
                )}

                {/* Information (i) Icon button */}
                <button
                  type="button"
                  onClick={() => setIsInfoOpen(true)}
                  className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-white/20 hover:bg-white/35 backdrop-blur-md text-white flex items-center justify-center shrink-0 border border-white/40 transition-all hover:scale-110 active:scale-95 shadow-xs cursor-pointer ml-0.5"
                  title={`View ${restaurant.name} details & FSSAI info`}
                  aria-label={`View ${restaurant.name} details & FSSAI info`}
                >
                  <Info className="w-3 h-3 sm:w-3.5 sm:h-3.5 stroke-[2.5]" />
                </button>
              </div>

              <h1 className="text-2xl sm:text-4xl font-black font-display tracking-tight text-white drop-shadow-sm">
                {restaurant.name}
              </h1>

              <p className="text-white/85 text-xs sm:text-sm mt-1 font-semibold max-w-xl">
                {Array.isArray(restaurant.cuisine)
                  ? restaurant.cuisine.join(" • ")
                  : restaurant.cuisine}{" "}
                • {restaurant.priceForTwo || "₹350 for two"}
              </p>

              {restaurant.address && (
                <p className="text-white/70 text-xs mt-1.5 flex items-center gap-1.5 truncate max-w-lg">
                  <MapPin className="w-3.5 h-3.5 text-brand-orange shrink-0" />
                  <span>{restaurant.address}</span>
                </p>
              )}
            </div>

            {/* FSSAI Verified Pill Button */}
            <button
              onClick={() => setIsInfoOpen(true)}
              className="bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/30 text-white px-4 py-2.5 rounded-2xl flex items-center gap-2 text-xs font-extrabold cursor-pointer transition active:scale-95 shadow-xs shrink-0 self-start md:self-auto"
            >
              <ShieldCheck className="w-4 h-4 text-emerald-400 stroke-[2.5]" />
              <div className="text-left">
                <span className="block text-[10px] text-white/80 font-semibold uppercase">
                  FSSAI License
                </span>
                <span className="block text-xs font-black text-white">
                  Verified Partner
                </span>
              </div>
              <ChevronRight className="w-4 h-4 text-white/70 ml-1" />
            </button>
          </div>
        </div>

        {/* Search & Category Filter Controls */}
        <div className="mt-6 sm:mt-8 sticky top-16 z-30 bg-[#faf8f5]/95 backdrop-blur-md py-3 space-y-3">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            {/* Search within Menu */}
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                placeholder={`Search dishes in ${restaurant.name}...`}
                className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-white border border-gray-200 text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-brand-orange shadow-2xs"
              />
              {searchFilter && (
                <button
                  onClick={() => setSearchFilter("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-gray-400 hover:text-gray-600"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Pure Veg Switch */}
            <div className="flex items-center gap-2 shrink-0">
              <label
                onClick={() => setIsVegOnly(!isVegOnly)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl border text-xs font-extrabold cursor-pointer transition-all select-none shadow-2xs ${
                  isVegOnly
                    ? "bg-emerald-600 text-white border-emerald-600 shadow-sm"
                    : "bg-white text-gray-700 border-gray-200 hover:border-gray-300"
                }`}
              >
                <span
                  className={`w-3.5 h-3.5 rounded-sm border flex items-center justify-center ${isVegOnly ? "border-white" : "border-emerald-600"}`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${isVegOnly ? "bg-white" : "bg-emerald-600"}`}
                  />
                </span>
                <span>Pure Veg Only</span>
              </label>
            </div>
          </div>

          {/* Category Tabs Carousel */}
          {menuCategories.length > 2 && (
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
              {menuCategories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-1.5 rounded-full text-xs font-extrabold shrink-0 transition-all cursor-pointer ${
                    selectedCategory === cat
                      ? "bg-gray-900 text-white shadow-xs"
                      : "bg-white hover:bg-gray-100 text-gray-700 border border-gray-200/80"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Menu Items List */}
        <div className="mt-4">
          <div className="flex items-end justify-between mb-4 sm:mb-5 gap-3 border-b border-gray-200/80 pb-3">
            <h2 className="text-lg sm:text-xl font-black text-gray-900 font-display">
              {selectedCategory === "All"
                ? "Recommended & Bestsellers"
                : selectedCategory}{" "}
              ({filteredMenu.length})
            </h2>
            <span className="text-[11px] sm:text-xs font-semibold text-gray-400 text-right shrink-0">
              Live prices & preparation time
            </span>
          </div>

          {filteredMenu.length === 0 ? (
            <div className="bg-white rounded-3xl p-8 sm:p-12 text-center border border-gray-200/80 shadow-xs my-4">
              <p className="text-base font-bold text-gray-700">
                No dishes match your filters
              </p>
              <p className="text-xs text-gray-500 mt-1">
                Try resetting the veg filter or searching for another keyword.
              </p>
              <button
                onClick={() => {
                  setSearchFilter("");
                  setIsVegOnly(false);
                  setSelectedCategory("All");
                }}
                className="mt-4 px-4 py-2 rounded-xl bg-brand-orange text-white text-xs font-black shadow-xs hover:bg-blue-950 transition"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
              {filteredMenu.map((dish) => {
                const inCart = cartItems.find((ci) => ci.id === dish.id);

                return (
                  <div
                    key={dish.id}
                    className="min-h-[156px] sm:min-h-[178px] p-3.5 xs:p-4 sm:p-5 rounded-2xl border border-gray-200/80 hover:border-blue-200/90 transition-all duration-200 bg-white flex items-center justify-between gap-3 sm:gap-4 shadow-[0_2px_10px_rgba(15,23,42,0.035)] hover:-translate-y-0.5 hover:shadow-[0_10px_26px_rgba(15,23,42,0.09)]"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 sm:gap-2 mb-2">
                        {/* Veg / Non-veg dot indicator */}
                        <span
                          className={`w-3.5 h-3.5 border flex items-center justify-center rounded-sm shrink-0 ${
                            dish.isVeg ? "border-emerald-600" : "border-red-600"
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              dish.isVeg ? "bg-emerald-600" : "bg-red-600"
                            }`}
                          />
                        </span>
                        <span className="text-[10px] sm:text-[11px] font-bold text-gray-500 uppercase tracking-[0.06em] truncate">
                          {dish.category || "Specialty"}
                        </span>
                        {dish.rating && (
                          <span className="text-[10px] sm:text-[11px] text-emerald-800 font-extrabold flex items-center gap-1 shrink-0 bg-emerald-50 px-1.5 py-0.5 rounded-md">
                            <Star className="w-3 h-3 fill-current" />{" "}
                            {dish.rating}
                          </span>
                        )}
                      </div>

                      <h3
                        onClick={() => setPreviewDish(dish)}
                        className="font-extrabold text-[15px] xs:text-base sm:text-[17px] leading-snug text-gray-900 line-clamp-2 hover:text-brand-orange cursor-pointer transition-colors"
                        title="Click to view details"
                      >
                        {dish.name}
                      </h3>

                      <div className="flex items-center gap-2 mt-2">
                        <span className="text-[15px] sm:text-base font-extrabold text-gray-900">
                          ₹{dish.price}
                        </span>
                        <button
                          type="button"
                          onClick={() => setPreviewDish(dish)}
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-gray-500 hover:text-brand-orange cursor-pointer transition-colors"
                          title="View image and details"
                        >
                          <Eye className="w-3 h-3" />
                          <span>Details</span>
                        </button>
                      </div>

                      <p className="text-[11px] xs:text-xs leading-relaxed text-gray-500 mt-1.5 line-clamp-2 max-w-sm">
                        {dish.description}
                      </p>
                    </div>

                    {/* Thumbnail & Add Button */}
                    <div
                      onClick={() => setPreviewDish(dish)}
                      className="group relative w-24 h-24 xs:w-28 xs:h-28 sm:w-32 sm:h-32 rounded-2xl overflow-hidden shrink-0 bg-gray-50 shadow-sm ring-1 ring-black/[0.04] cursor-pointer"
                      title="Click to view food"
                    >
                      <img
                        src={
                          dish.image ||
                          restaurant?.image ||
                          localImages.dishPaneer
                        }
                        alt={dish.name}
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src =
                            restaurant?.image || localImages.dishPaneer;
                        }}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        loading="lazy"
                      />

                      <WishlistButton
                        item={dish}
                        restaurantName={restaurant.name}
                        wishlist={wishlist}
                        onToggleWishlist={onToggleWishlist}
                        buttonClassName="absolute top-2 right-2 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-black/45 shadow transition hover:bg-black/65 active:scale-90"
                      />

                      {/* View overlay hint on image hover */}
                      <div className="absolute inset-0 bg-black/35 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none pb-7">
                        <span className="bg-black/75 text-white text-[10px] font-black px-2 py-0.5 rounded shadow flex items-center gap-1">
                          <Eye className="w-2.5 h-2.5" /> View
                        </span>
                      </div>

                      {inCart ? (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="absolute bottom-1.5 left-1/2 transform -translate-x-1/2 flex items-center bg-white text-brand-orange rounded-lg shadow-[0_3px_10px_rgba(15,23,42,0.18)] p-0.5 border border-blue-200 animate-in fade-in zoom-in-95 duration-150"
                        >
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              if (onUpdateQuantity) {
                                onUpdateQuantity(dish.id, -1);
                              }
                            }}
                            className="w-6 h-6 rounded-md flex items-center justify-center hover:bg-blue-50 active:scale-90 transition-all font-black cursor-pointer"
                            title="Decrease quantity"
                            aria-label={`Decrease ${dish.name} quantity`}
                          >
                            <Minus className="w-3 h-3 stroke-[3]" />
                          </button>
                          <span className="px-2 text-xs font-black text-gray-900 min-w-[18px] text-center select-none">
                            {inCart.quantity}
                          </span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              if (onUpdateQuantity) {
                                onUpdateQuantity(dish.id, 1);
                              } else if (onAddToCart) {
                                onAddToCart({
                                  id: dish.id,
                                  name: dish.name,
                                  price: dish.price,
                                  image: dish.image,
                                  restaurantName: restaurant.name,
                                });
                              }
                            }}
                            className="w-6 h-6 rounded-md flex items-center justify-center hover:bg-blue-50 active:scale-90 transition-all font-black cursor-pointer"
                            title="Increase quantity"
                            aria-label={`Increase ${dish.name} quantity`}
                          >
                            <Plus className="w-3 h-3 stroke-[3]" />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onAddToCart({
                              id: dish.id,
                              name: dish.name,
                              price: dish.price,
                              image: dish.image,
                              restaurantName: restaurant.name,
                            });
                          }}
                          className="absolute bottom-1.5 left-1/2 transform -translate-x-1/2 px-4 py-1 rounded-lg font-extrabold text-xs shadow-[0_3px_10px_rgba(15,23,42,0.16)] transition-all active:scale-95 flex items-center gap-1 min-h-[30px] bg-white text-brand-orange hover:bg-blue-50 border border-blue-200 cursor-pointer"
                          aria-label={`Add ${dish.name} to cart`}
                        >
                          <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                          <span>ADD</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Floating Bottom Cart Bar (if items in cart) */}
      {cartTotalCount > 0 && (
        <div className="fixed bottom-4 inset-x-3 sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 sm:w-full sm:max-w-xl z-40 animate-slide-up">
          <div className="bg-gray-950 text-white rounded-2xl p-3 sm:p-3.5 shadow-2xl border border-gray-800 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 pl-2">
              <div className="w-9 h-9 rounded-xl bg-brand-orange text-white flex items-center justify-center font-black text-sm shadow-xs">
                {cartTotalCount}
              </div>
              <div>
                <span className="text-xs text-gray-400 block font-semibold">
                  Total Amount
                </span>
                <span className="text-base font-black text-white">
                  ₹{cartSubtotal}
                </span>
              </div>
            </div>

            <button
              onClick={onOpenCart}
              className="px-5 py-2.5 rounded-xl bg-brand-orange hover:bg-blue-950 text-white text-xs sm:text-sm font-black shadow-md flex items-center gap-1.5 transition active:scale-95 cursor-pointer"
            >
              <span>View Cart</span>
              <ChevronRight className="w-4 h-4 stroke-[2.5]" />
            </button>
          </div>
        </div>
      )}

      {/* Food Dish Lightbox Modal */}
      {previewDish && (
        <div
          onClick={() => setPreviewDish(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/75 backdrop-blur-md animate-fade-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border border-gray-100 flex flex-col animate-scale-up"
          >
            <div className="relative h-56 sm:h-64 w-full bg-gray-100">
              <img
                src={
                  previewDish.image ||
                  restaurant?.image ||
                  localImages.dishPaneer
                }
                alt={previewDish.name}
                className="w-full h-full object-cover"
              />
              <button
                onClick={() => setPreviewDish(null)}
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black/80 transition"
              >
                ✕
              </button>
            </div>

            <div className="p-5">
              <div className="flex items-center gap-2 mb-1.5">
                <span
                  className={`w-3.5 h-3.5 border rounded-sm flex items-center justify-center ${previewDish.isVeg ? "border-emerald-600" : "border-red-600"}`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${previewDish.isVeg ? "bg-emerald-600" : "bg-red-600"}`}
                  />
                </span>
                <span className="text-xs font-bold text-gray-400 uppercase">
                  {previewDish.category || "Specialty"}
                </span>
              </div>

              <h3 className="text-xl font-extrabold text-gray-900">
                {previewDish.name}
              </h3>
              <p className="text-sm text-gray-500 mt-2 leading-relaxed">
                {previewDish.description}
              </p>

              <div className="mt-5 pt-4 border-t flex items-center justify-between">
                <span className="text-xl font-black text-gray-900">
                  ₹{previewDish.price}
                </span>
                <button
                  onClick={() => {
                    onAddToCart({
                      id: previewDish.id,
                      name: previewDish.name,
                      price: previewDish.price,
                      image: previewDish.image,
                      restaurantName: restaurant.name,
                    });
                    setPreviewDish(null);
                  }}
                  className="px-5 py-2.5 rounded-xl bg-brand-orange hover:bg-blue-950 text-white font-extrabold text-xs shadow-md transition active:scale-95 cursor-pointer"
                >
                  Add to Cart
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Outlet Details & FSSAI Verification Modal */}
      <RestaurantInfoModal
        isOpen={isInfoOpen}
        onClose={() => setIsInfoOpen(false)}
        restaurant={restaurant}
      />
    </div>
  );
};

export default RestaurantDetailPage;
