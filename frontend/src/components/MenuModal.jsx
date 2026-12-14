import React, { useState } from 'react';
import { X, Star, Clock, MapPin, Plus, Minus, Check, Sparkles, Eye, Info } from 'lucide-react';
import { localImages } from '../assets/images';
import { RestaurantInfoModal } from './RestaurantInfoModal';

export const MenuModal = ({ restaurant, isOpen, onClose, onAddToCart, onUpdateQuantity, cartItems = [] }) => {
  const [previewDish, setPreviewDish] = useState(null);
  const [isInfoOpen, setIsInfoOpen] = useState(false);

  if (!isOpen || !restaurant) return null;

  const previewInCart = previewDish ? cartItems.find((ci) => ci.id === previewDish.id) : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-black/65 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white rounded-2xl sm:rounded-3xl max-w-2xl w-full max-h-[92vh] sm:max-h-[90vh] overflow-hidden flex flex-col shadow-2xl border border-gray-100 my-auto">
        
        {/* Restaurant Header */}
        <div className="relative h-40 sm:h-48 w-full bg-gray-900 shrink-0">
          <img
            src={restaurant.image || localImages.resBurgerBarn}
            alt={restaurant.name}
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = localImages.resBurgerBarn;
            }}
            className="w-full h-full object-cover opacity-75"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
          
          <button
            onClick={onClose}
            className="absolute top-3 right-3 sm:top-4 sm:right-4 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center transition active:scale-95"
            aria-label="Close restaurant menu"
          >
            <X className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>

          <div className="absolute bottom-3 left-4 right-4 sm:bottom-4 sm:left-6 sm:right-6 text-white">
            <div className="flex items-center gap-1.5 sm:gap-2 mb-1 flex-wrap">
              <span className="bg-emerald-600 text-white text-[11px] sm:text-xs font-black px-2 py-0.5 rounded flex items-center gap-1">
                {restaurant.rating} <Star className="w-3 h-3 fill-white" />
              </span>
              <span className="text-[11px] sm:text-xs text-white/80 font-medium">({restaurant.reviews} reviews)</span>
              <span className="text-[11px] sm:text-xs text-amber-300 font-bold">• {restaurant.time}</span>
            </div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl sm:text-2xl font-black font-display truncate">{restaurant.name}</h2>
              <button
                type="button"
                onClick={() => setIsInfoOpen(true)}
                className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-white/20 hover:bg-white/35 backdrop-blur-md text-white flex items-center justify-center shrink-0 border border-white/30 transition-all hover:scale-105 active:scale-95 shadow-xs cursor-pointer"
                title={`View ${restaurant.name} details & FSSAI info`}
                aria-label={`View ${restaurant.name} details & FSSAI info`}
              >
                <Info className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.5]" />
              </button>
            </div>
            <p className="text-[11px] sm:text-xs text-white/80 truncate mt-0.5">{restaurant.cuisine.join(' • ')} • {restaurant.priceForTwo}</p>
          </div>
        </div>

        {/* Menu Section */}
        <div className="p-3.5 sm:p-6 overflow-y-auto flex-1 space-y-4 sm:space-y-6">
          <div className="flex items-center justify-between border-b pb-3 gap-2">
            <h3 className="font-extrabold text-base sm:text-lg text-gray-900 font-display truncate">
              Recommended & Bestsellers ({restaurant.menu.length})
            </h3>
            {restaurant.discount && (
              <span className="text-[10px] sm:text-xs font-bold text-brand-orange bg-blue-50 px-2 sm:px-2.5 py-1 rounded-full border border-blue-200 shrink-0">
                {restaurant.discount}
              </span>
            )}
          </div>

          <div className="space-y-3 sm:space-y-4">
            {restaurant.menu.map((dish) => {
              const inCart = cartItems.find((ci) => ci.id === dish.id);

              return (
                <div
                  key={dish.id}
                  className="p-3 sm:p-4 rounded-xl sm:rounded-2xl border border-gray-100 hover:border-blue-200 transition bg-white flex items-center justify-between gap-2.5 sm:gap-4"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 sm:gap-2 mb-1">
                      {/* Veg / Non-veg dot indicator */}
                      <span
                        className={`w-3.5 h-3.5 border flex items-center justify-center rounded-sm shrink-0 ${
                          dish.isVeg ? 'border-emerald-600' : 'border-red-600'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            dish.isVeg ? 'bg-emerald-600' : 'bg-red-600'
                          }`}
                        />
                      </span>
                      <span className="text-[10px] sm:text-[11px] font-bold text-gray-500 uppercase truncate">
                        {dish.category}
                      </span>
                      {dish.rating && (
                        <span className="text-[10px] sm:text-[11px] text-amber-600 font-bold flex items-center gap-0.5 shrink-0">
                          ★ {dish.rating}
                        </span>
                      )}
                    </div>

                    <h4 
                      onClick={() => setPreviewDish(dish)}
                      className="font-bold text-sm sm:text-base text-gray-900 truncate hover:text-brand-orange cursor-pointer transition-colors"
                      title="Click to view details"
                    >
                      {dish.name}
                    </h4>
                    
                    <div className="flex items-center gap-2.5 mt-0.5">
                      <span className="text-xs sm:text-sm font-extrabold text-gray-800">
                        ₹{dish.price}
                      </span>
                      <span className="text-gray-300 text-xs">•</span>
                      <button
                        type="button"
                        onClick={() => setPreviewDish(dish)}
                        className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-bold text-brand-orange hover:text-blue-900 hover:underline cursor-pointer transition active:scale-95"
                        title="View image and details"
                      >
                        <Eye className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                        <span>View</span>
                      </button>
                    </div>

                    <p className="text-[11px] sm:text-xs text-gray-500 mt-1 line-clamp-2 max-w-md hidden xs:block">
                      {dish.description}
                    </p>
                  </div>

                  {/* Thumbnail & Add Button */}
                  <div 
                    onClick={() => setPreviewDish(dish)}
                    className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-xl sm:rounded-2xl overflow-hidden shrink-0 bg-gray-50 shadow-sm cursor-pointer group"
                    title="Click to view food"
                  >
                    <img
                      src={dish.image || restaurant?.image || localImages.dishPaneer}
                      alt={dish.name}
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = restaurant?.image || localImages.dishPaneer;
                      }}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />

                    {/* View overlay hint on image hover */}
                    <div className="absolute inset-0 bg-black/35 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none pb-7">
                      <span className="bg-black/75 text-white text-[9px] sm:text-[10px] font-black px-1.5 py-0.5 rounded shadow flex items-center gap-1">
                        <Eye className="w-2.5 h-2.5" /> View
                      </span>
                    </div>

                    {inCart ? (
                      <div 
                        onClick={(e) => e.stopPropagation()}
                        className="absolute bottom-1 sm:bottom-1.5 left-1/2 transform -translate-x-1/2 flex items-center bg-brand-orange text-white rounded-lg sm:rounded-xl shadow-md p-0.5 border border-blue-800 animate-in fade-in zoom-in-95 duration-150"
                      >
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            if (onUpdateQuantity) {
                              onUpdateQuantity(dish.id, -1);
                            }
                          }}
                          className="w-5 h-5 sm:w-6 sm:h-6 rounded-md flex items-center justify-center hover:bg-black/15 active:scale-90 transition-all font-black text-white cursor-pointer"
                          title="Decrease quantity"
                          aria-label={`Decrease ${dish.name} quantity`}
                        >
                          <Minus className="w-3 h-3 stroke-[3]" />
                        </button>
                        <span className="px-1.5 sm:px-2 text-[11px] sm:text-xs font-black text-white min-w-[14px] sm:min-w-[18px] text-center select-none">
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
                          className="w-5 h-5 sm:w-6 sm:h-6 rounded-md flex items-center justify-center hover:bg-black/15 active:scale-90 transition-all font-black text-white cursor-pointer"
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
                        className="absolute bottom-1 sm:bottom-1.5 left-1/2 transform -translate-x-1/2 px-2.5 sm:px-3 py-1 rounded-lg sm:rounded-xl font-black text-[10px] sm:text-xs shadow-md transition-all active:scale-90 flex items-center gap-1 min-h-[28px] sm:min-h-[32px] bg-white text-brand-orange hover:bg-blue-50 border border-blue-200 cursor-pointer"
                        aria-label={`Add ${dish.name} to cart`}
                      >
                        <Plus className="w-3 h-3 sm:w-3.5 sm:h-3.5 stroke-[2.5]" />
                        <span>ADD</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="p-3 sm:p-4 border-t border-gray-100 bg-gray-50 flex items-center justify-between gap-2">
          <span className="text-[11px] sm:text-xs text-gray-500 font-medium truncate">
            Standard delivery: 20-30 mins
          </span>
          <button
            onClick={onClose}
            className="px-4 sm:px-6 py-2 rounded-full bg-gray-900 text-white font-bold text-xs hover:bg-black transition active:scale-95 shrink-0 min-h-[36px]"
          >
            Close Menu
          </button>
        </div>

      </div>

      {/* Food Item View Preview Lightbox */}
      {previewDish && (
        <div 
          onClick={() => setPreviewDish(null)}
          className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-200 overflow-y-auto"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl sm:rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border border-gray-100 my-auto animate-in zoom-in-95 duration-200"
          >
            {/* Food Image */}
            <div className="relative h-56 sm:h-64 w-full bg-gray-900">
              <img
                src={previewDish.image || restaurant?.image || localImages.dishPaneer}
                alt={previewDish.name}
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = restaurant?.image || localImages.dishPaneer;
                }}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/30" />
              
              <button
                onClick={() => setPreviewDish(null)}
                className="absolute top-3 right-3 sm:top-4 sm:right-4 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center transition active:scale-95 cursor-pointer z-10"
                aria-label="Close preview"
              >
                <X className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>

              <div className="absolute top-3 left-3 sm:top-4 sm:left-4">
                <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] sm:text-xs font-bold shadow-md bg-white ${
                  previewDish.isVeg ? 'text-emerald-700 border border-emerald-200' : 'text-red-700 border border-red-200'
                }`}>
                  <span className={`w-2 h-2 rounded-full ${previewDish.isVeg ? 'bg-emerald-600' : 'bg-red-600'}`} />
                  {previewDish.isVeg ? 'Veg' : 'Non-Veg'}
                </span>
              </div>

              <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-white">
                <span className="text-[11px] uppercase font-black tracking-wider bg-black/40 backdrop-blur-sm px-2.5 py-1 rounded-lg">
                  {previewDish.category}
                </span>
                {previewDish.rating && (
                  <span className="bg-amber-500 text-white text-[11px] sm:text-xs font-black px-2 py-0.5 rounded-md flex items-center gap-1 shadow">
                    ★ {previewDish.rating}
                  </span>
                )}
              </div>
            </div>

            {/* Food Details: Name, Amount & Description */}
            <div className="p-4 sm:p-5 space-y-3.5">
              <div>
                <h3 className="text-lg sm:text-xl font-black font-display text-gray-900 leading-snug">
                  {previewDish.name}
                </h3>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-2xl sm:text-3xl font-black text-brand-orange">
                    ₹{previewDish.price}
                  </span>
                  <span className="text-[11px] text-gray-400 font-medium">Standard serving</span>
                </div>
              </div>

              {previewDish.description && (
                <div className="bg-blue-50/50 rounded-xl p-3 border border-blue-100/70">
                  <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                    {previewDish.description}
                  </p>
                </div>
              )}

              {/* Action Buttons */}
              <div className="pt-2 flex items-center justify-between gap-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setPreviewDish(null)}
                  className="px-4 py-2.5 rounded-xl border border-gray-200 hover:bg-gray-50 text-gray-700 font-bold text-xs transition cursor-pointer"
                >
                  Back
                </button>

                {previewInCart ? (
                  <div className="flex items-center justify-between bg-brand-orange text-white rounded-xl shadow-md shadow-blue-900/20 px-2 py-1 min-w-[130px] border border-blue-800">
                    <button
                      onClick={() => onUpdateQuantity && onUpdateQuantity(previewDish.id, -1)}
                      className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-black/15 active:scale-90 transition font-black text-white cursor-pointer"
                      title="Decrease quantity"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="w-3.5 h-3.5 stroke-[3]" />
                    </button>
                    <span className="px-3 text-sm font-black text-white min-w-[24px] text-center select-none">
                      {previewInCart.quantity}
                    </span>
                    <button
                      onClick={() => onUpdateQuantity && onUpdateQuantity(previewDish.id, 1)}
                      className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-black/15 active:scale-90 transition font-black text-white cursor-pointer"
                      title="Increase quantity"
                      aria-label="Increase quantity"
                    >
                      <Plus className="w-3.5 h-3.5 stroke-[3]" />
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => {
                      onAddToCart({
                        id: previewDish.id,
                        name: previewDish.name,
                        price: previewDish.price,
                        image: previewDish.image,
                        restaurantName: restaurant.name,
                      });
                    }}
                    className="flex-1 max-w-[160px] py-2.5 px-4 rounded-xl bg-brand-orange hover:bg-blue-950 text-white font-extrabold text-xs shadow-md shadow-blue-900/20 active:scale-95 transition flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4 stroke-[2.5]" />
                    <span>ADD TO CART</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Verified Restaurant Details & FSSAI Information Modal */}
      <RestaurantInfoModal
        isOpen={isInfoOpen}
        onClose={() => setIsInfoOpen(false)}
        restaurant={restaurant}
      />

    </div>
  );
};

export default MenuModal;
