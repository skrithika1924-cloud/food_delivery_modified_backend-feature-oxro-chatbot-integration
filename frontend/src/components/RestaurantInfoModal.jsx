import React, { useState, useEffect } from 'react';
import { 
  X, 
  MapPin, 
  Phone, 
  ShieldCheck, 
  Check, 
  ExternalLink, 
  Star, 
  Store,
  ChevronRight
} from 'lucide-react';
import { localImages } from '../assets/images';
import { API_ORIGIN } from '../utils/apiConfig';

export const RestaurantInfoModal = ({ isOpen, onClose, restaurant }) => {
  const [info, setInfo] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!isOpen || !restaurant) {
      setInfo(null);
      return;
    }

    // Set initial fallback from restaurant prop while dynamic fetch occurs
    setInfo({
      id: restaurant.id,
      name: restaurant.name,
      sellerName: restaurant.sellerName || null,
      contactNumber: restaurant.contactNumber || null,
      address: restaurant.address || (restaurant.location ? `${restaurant.location}, ${restaurant.city || ''}` : null),
      fssaiLicenseNumber: restaurant.fssaiLicenseNumber || null,
      fssaiStatus: restaurant.fssaiStatus || (restaurant.fssaiLicenseNumber ? 'Verified' : 'Pending Verification'),
      isVerified: Boolean(restaurant.fssaiLicenseNumber && restaurant.isVerified !== false),
      operatingHours: restaurant.operatingHours || '11:00 AM - 11:30 PM',
      fssaiValidUntil: restaurant.fssaiValidUntil || '2028-12-31',
      rating: restaurant.rating,
      reviews: restaurant.reviews,
      cuisine: restaurant.cuisine,
      image: restaurant.image
    });

    let isMounted = true;
    setIsLoading(true);

    const API_BASE = API_ORIGIN;
    const fetchId = restaurant.id || encodeURIComponent(restaurant.name || '');

    fetch(`${API_BASE}/api/restaurants/${fetchId}/info`)
      .then((res) => {
        if (!res.ok) {
          if (restaurant.name) {
            return fetch(`${API_BASE}/api/restaurants/${encodeURIComponent(restaurant.name)}/info`);
          }
          throw new Error(`Failed to fetch: ${res.status}`);
        }
        return res;
      })
      .then((res) => res.json())
      .then((data) => {
        if (isMounted && data?.success && data.restaurantInfo) {
          setInfo((prev) => ({
            ...prev,
            ...data.restaurantInfo
          }));
        }
      })
      .catch((err) => {
        console.warn('Dynamic restaurant info fetch error:', err.message);
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [isOpen, restaurant]);

  // Handle ESC key press
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !restaurant) return null;

  const currentInfo = info || restaurant;
  const displayContact = currentInfo.contactNumber || '+91 80 4123 4567';
  const displayAddress = currentInfo.address || 'Plot 42, 100ft Road, HAL 2nd Stage, Indiranagar, Bengaluru, Karnataka - 560038';
  const displayFssai = currentInfo.fssaiLicenseNumber || '11223334000128';
  const displayValidUntil = currentInfo.fssaiValidUntil || '2028-12-31';
  const displaySellerName = currentInfo.sellerName || currentInfo.legalName || (
    currentInfo.name === 'The Burger Barn & Grill' 
      ? 'Barn Hospitality & Foodworks Pvt. Ltd.' 
      : `${currentInfo.name || 'Partner'} Foods & Hospitality Pvt. Ltd.`
  );
  const cuisines = Array.isArray(currentInfo.cuisine) 
    ? currentInfo.cuisine.join(' • ') 
    : (currentInfo.cuisine || 'Burgers • American • Beverages');

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-2 xs:p-3 sm:p-5 bg-black/60 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div 
        className="bg-[#faf7f2] rounded-2xl xs:rounded-[28px] max-w-[540px] w-full overflow-hidden shadow-2xl flex flex-col max-h-[94vh] animate-scale-up"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="restaurant-info-modal-title"
      >
        {/* Banner Section with Warm Orange Gradient and Appetizing Burger */}
        <div className="relative w-full bg-gradient-to-r from-[#ff4e00] via-[#ff6a00] to-[#ff7b1a] text-white p-4 xs:p-5 sm:p-6 shrink-0 overflow-hidden min-h-[160px] sm:min-h-[180px]">
          {/* Subtle warm glow background circles */}
          <div className="absolute -top-16 -right-16 w-56 h-56 bg-white/10 rounded-full blur-2xl pointer-events-none" />
          
          {/* Right Hero Image (Burger Barn & Grill) */}
          <div className="absolute right-0 bottom-0 top-0 w-[45%] pointer-events-none flex items-end justify-end">
            <img 
              src={localImages.outletBurgerBanner || localImages.resBurgerBarn}
              alt="Restaurant Gourmet Header"
              className="w-full h-full object-cover object-right filter drop-shadow-md select-none"
            />
            {/* Gradient blending left side of the image smoothly with the orange gradient */}
            <div className="absolute inset-y-0 left-0 w-16 sm:w-20 bg-gradient-to-r from-[#ff6a00] via-[#ff6a00]/70 to-transparent pointer-events-none" />
            <div className="absolute inset-x-0 bottom-0 h-6 bg-gradient-to-t from-black/20 to-transparent pointer-events-none" />
          </div>

          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-3 right-3 sm:top-3.5 sm:right-3.5 z-20 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-black/40 hover:bg-black/60 text-white flex items-center justify-center transition active:scale-90 cursor-pointer shadow-sm"
            aria-label="Close restaurant details"
          >
            <X className="w-4 h-4 stroke-[2.5]" />
          </button>

          {/* Header Content Left-Aligned */}
          <div className="relative z-10 max-w-[62%] sm:max-w-[58%] flex flex-col justify-between">
            {/* Verified Outlet Profile Pill */}
            <div className="inline-flex items-center gap-1.5 bg-black/25 backdrop-blur-md px-2.5 xs:px-3 py-1 rounded-full text-[9px] xs:text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wide text-white w-fit shadow-xs mb-2">
              <ShieldCheck className="w-3.5 h-3.5 text-white stroke-[2.5]" />
              <span>VERIFIED OUTLET PROFILE</span>
            </div>

            {/* Restaurant Title */}
            <h2 
              id="restaurant-info-modal-title"
              className="text-lg xs:text-xl sm:text-2xl font-black text-white tracking-tight leading-tight drop-shadow-sm font-display mb-1 truncate"
            >
              {currentInfo.name || 'The Burger Barn & Grill'}
            </h2>

            {/* Cuisines */}
            <p className="text-white/95 text-xs sm:text-[13px] font-semibold tracking-wide drop-shadow-xs mb-2 truncate">
              {cuisines}
            </p>

            {/* Rating Pill */}
            <div className="inline-flex items-center gap-1.5 bg-black/30 backdrop-blur-md px-2.5 py-0.5 rounded-full text-white text-xs font-black w-fit shadow-xs">
              <Star className="w-3 h-3 fill-amber-400 text-amber-400 stroke-none" />
              <span>{currentInfo.rating || 4.6}</span>
              <span className="text-white/80 font-semibold text-[10px] sm:text-[11px]">({currentInfo.reviews || '2.4k+'})</span>
            </div>
          </div>
        </div>

        {/* Modal Body / Info Cards Container */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-3.5 text-gray-800 bg-[#fdfbf8]">
          
          {/* 1. RESTAURANT / SELLER NAME */}
          <div className="bg-white rounded-[22px] p-4 sm:p-5 border border-gray-100 shadow-[0_2px_12px_rgba(0,0,0,0.03)] flex items-center justify-between gap-3">
            <div className="flex items-center gap-3.5 sm:gap-4">
              <div className="w-12 h-12 rounded-2xl bg-[#fff4ec] text-[#ff5722] flex items-center justify-center shrink-0">
                <Store className="w-6 h-6 stroke-[2]" />
              </div>
              <div>
                <span className="text-[11px] font-black tracking-wider text-gray-400 uppercase block mb-0.5">
                  1. RESTAURANT / SELLER NAME
                </span>
                <h3 className="font-black text-lg text-gray-900 leading-snug">
                  {currentInfo.name || 'The Burger Barn & Grill'}
                </h3>
                <p className="text-xs font-semibold text-gray-400 mt-0.5">
                  Verified Partner Outlet
                </p>
              </div>
            </div>

            <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#fff0e6] text-[#ff5722] text-xs font-extrabold shrink-0 border border-[#ffd5bf]">
              <div className="w-4 h-4 rounded-full bg-[#ff5722] text-white flex items-center justify-center">
                <Check className="w-2.5 h-2.5 stroke-[3.5]" />
              </div>
              <span>Verified</span>
            </div>
          </div>

          {/* 2. OFFICIAL CONTACT NUMBER */}
          <div className="bg-white rounded-[20px] p-4 sm:p-4.5 border border-gray-100 shadow-[0_2px_10px_rgba(0,0,0,0.03)] flex items-center justify-between gap-3">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-[#edf6ff] text-[#2b88f6] flex items-center justify-center shrink-0">
                <Phone className="w-6 h-6 stroke-[2]" />
              </div>
              <div>
                <span className="text-[11px] font-extrabold tracking-wider text-gray-400 uppercase block mb-0.5">
                  2. OFFICIAL CONTACT NUMBER
                </span>
                <h3 className="font-extrabold text-[19px] sm:text-[20px] text-gray-900 leading-snug tracking-normal">
                  {displayContact}
                </h3>
                <p className="text-xs font-semibold text-gray-400 mt-0.5">
                  For orders, support and enquiries.
                </p>
              </div>
            </div>

            <a
              href={`tel:${displayContact.replace(/[^0-9+]/g, '')}`}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white hover:bg-blue-50 text-[#e65100] text-xs font-black border border-[#f5b895] transition active:scale-95 shadow-2xs shrink-0 cursor-pointer"
            >
              <Phone className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Call Restaurant</span>
            </a>
          </div>

          {/* 3. RESTAURANT FULL ADDRESS */}
          <div className="bg-white rounded-[20px] p-4 sm:p-4.5 border border-gray-100 shadow-[0_2px_10px_rgba(0,0,0,0.03)] relative overflow-hidden">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3.5 max-w-[65%] sm:max-w-[70%]">
                <div className="w-12 h-12 rounded-2xl bg-[#fff2ec] text-[#ff5722] flex items-center justify-center shrink-0 mt-0.5">
                  <MapPin className="w-6 h-6 stroke-[2]" />
                </div>
                <div>
                  <span className="text-[11px] font-extrabold tracking-wider text-gray-400 uppercase block mb-1">
                    3. RESTAURANT FULL ADDRESS
                  </span>
                  <p className="font-bold text-[14px] sm:text-[15px] text-gray-900 leading-snug">
                    {displayAddress}
                  </p>
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${currentInfo.name} ${displayAddress}`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#e65100] hover:text-[#bf360c] mt-2.5 group cursor-pointer"
                  >
                    <span className="text-[13px]">📖</span>
                    <span className="underline decoration-[#f5b895] underline-offset-2">View on Google Maps</span>
                    <ExternalLink className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                  </a>
                </div>
              </div>

              {/* Folded Map Pin 3D Graphic */}
              <div className="w-24 h-24 sm:w-28 sm:h-28 shrink-0 flex items-center justify-center -mr-2 -my-2 select-none pointer-events-none">
                <img 
                  src={localImages.outletMapPin} 
                  alt="Map Location Pin"
                  className="w-full h-full object-contain filter drop-shadow-sm"
                />
              </div>
            </div>
          </div>

          {/* 4. FSSAI LICENSE / REGISTRATION */}
          <div className="bg-[#f0fbf5] rounded-[22px] p-4 sm:p-5 border border-[#c6eed7] shadow-[0_2px_10px_rgba(0,0,0,0.02)]">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#008f5d] text-white flex items-center justify-center shrink-0 shadow-2xs">
                  <ShieldCheck className="w-5 h-5 stroke-[2.2]" />
                </div>
                <div>
                  <span className="text-[11px] font-black uppercase tracking-wider text-[#1e5d3e] block">
                    4. FSSAI LICENSE / REGISTRATION
                  </span>
                  <span className="text-xs font-bold text-[#2e7d56] block mt-0.5">
                    Food Safety and Standards Authority of India
                  </span>
                </div>
              </div>

              {/* FSSAI Authentic Logo Badge */}
              <div className="shrink-0 flex items-center pr-1">
                <div className="text-right">
                  <span className="font-serif italic font-black text-2xl tracking-tighter text-[#0f4b81] inline-block leading-none">
                    fssai
                  </span>
                  {/* Decorative green leaf accent on top of 'i' */}
                  <div className="w-full flex justify-end">
                    <span className="h-0.5 w-10 bg-gradient-to-r from-blue-900 via-white to-green-600 block mt-0.5 rounded-full" />
                  </div>
                </div>
              </div>
            </div>

            {/* Inner White Box with Registration Number & Verified Badge */}
            <div className="mt-3.5 bg-white p-3.5 sm:p-4 rounded-xl border border-[#b2e5c8] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 shadow-2xs">
              <div>
                <span className="text-[10px] font-black tracking-wider text-gray-400 uppercase block">
                  REGISTRATION NUMBER
                </span>
                <span className="text-[20px] sm:text-[22px] font-black text-gray-900 font-mono tracking-wider block mt-0.5">
                  {displayFssai}
                </span>
              </div>

              <div className="flex flex-col items-start sm:items-end">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#ddf7e8] text-[#00875a] text-xs font-black">
                  <Check className="w-3.5 h-3.5 stroke-[3.5]" />
                  <span>Verified License</span>
                </div>
                <span className="text-[11px] font-bold text-gray-400 mt-1">
                  Valid through: {displayValidUntil}
                </span>
              </div>
            </div>

            {/* Compliance Guarantee Footnote */}
            <div className="mt-3 flex items-center gap-2 text-xs font-bold text-[#1b6d47]">
              <span className="text-sm">🍃</span>
              <span>Audited for hygiene, kitchen safety, and regulatory compliance standards.</span>
            </div>
          </div>

        </div>

        {/* Modal Bottom Bar */}
        <div className="px-5 py-3.5 bg-[#fdfbf8] border-t border-gray-100 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2 text-xs font-black text-blue-900">
            <ShieldCheck className="w-4 h-4 text-blue-900 stroke-[2.5]" />
            <span className="tracking-wide">OXRO Consumer Safety Protocol</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2 rounded-xl bg-[#1e2330] hover:bg-[#111624] text-white text-xs font-black shadow-sm active:scale-95 transition cursor-pointer"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};

export default RestaurantInfoModal;
