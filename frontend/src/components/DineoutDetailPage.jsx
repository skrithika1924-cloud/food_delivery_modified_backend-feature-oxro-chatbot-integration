import React, { useState, useEffect } from 'react';
import { ArrowLeft, Star, MapPin, Tag, Calendar, Clock, Users, Phone, CheckCircle2, Share2, Sparkles, Utensils, ShieldCheck, Heart, Plus, Minus, SlidersHorizontal, ChevronLeft, ChevronRight, Camera, Image as ImageIcon, User, FileText, ArrowRight, ChevronDown, Check, Loader2, X } from 'lucide-react';
import { localImages } from '../assets/images';

function formatCustomTime(time24) {
  if (!time24) return '8:00 PM (Dinner)';
  const [hStr, mStr] = time24.split(':');
  let h = parseInt(hStr, 10);
  const m = mStr || '00';
  const ampm = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 || 12;

  let meal = 'Dinner';
  if (h >= 11 && h < 16) meal = 'Lunch';
  else if (h >= 16 && h < 19) meal = 'Evening/Hi-Tea';
  else if (h >= 22 || h < 6) meal = 'Late Night';
  else if (h >= 6 && h < 11) meal = 'Breakfast';

  return `${h12}:${m} ${ampm} (${meal})`;
}

function getLocalDateString() {
  const today = new Date();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${today.getFullYear()}-${month}-${day}`;
}

export const DineoutDetailPage = ({
  restaurant,
  onBack,
  onBookTableSuccess
}) => {
  const [selectedDate, setSelectedDate] = useState(getLocalDateString);
  const [selectedSlot, setSelectedSlot] = useState('8:00 PM (Dinner)');
  const [timeMode, setTimeMode] = useState('custom'); // 'quick' | 'custom'
  const [customHour, setCustomHour] = useState('08');
  const [customMinute, setCustomMinute] = useState('00');
  const [customPeriod, setCustomPeriod] = useState('PM');
  const [guestCount, setGuestCount] = useState('2 Guests');
  const [isCustomGuests, setIsCustomGuests] = useState(false);
  const [customGuestNumber, setCustomGuestNumber] = useState(3);
  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [specialRequests, setSpecialRequests] = useState('');
  const [isFavorite, setIsFavorite] = useState(false);

  // Booking Flow Steps: 'form' | 'confirmation' | 'success'
  const [bookingStep, setBookingStep] = useState('form');
  const [isConfirmingReservation, setIsConfirmingReservation] = useState(false);
  const [bookingError, setBookingError] = useState('');
  const [reservation, setReservation] = useState(null);
  const [reservationNow, setReservationNow] = useState(Date.now());
  const [isCancellingReservation, setIsCancellingReservation] = useState(false);
  const [cancellationError, setCancellationError] = useState('');
  const [assignedTable, setAssignedTable] = useState('Table T-07');

  // 3 to 4 High-Resolution Photos for the Restaurant
  const photos = (restaurant?.images && restaurant.images.length > 0)
    ? restaurant.images
    : [
        { url: restaurant?.image || localImages.dineSkyline, title: 'Main Dining Lounge' },
        { url: localImages.dineSkylineRooftop || restaurant?.image, title: 'Open Rooftop Terrace' },
        { url: localImages.dineSkylineBar || restaurant?.image, title: 'Amber Cocktail Bar' },
        { url: localImages.dineSkylineFood || restaurant?.image, title: 'Chef Gourmet Dining' },
      ];

  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Auto-slide every 5 seconds (pauses on user hover)
  useEffect(() => {
    if (isPaused || photos.length <= 1) return;
    const timer = setInterval(() => {
      setActivePhotoIndex((prev) => (prev + 1) % photos.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [isPaused, photos.length]);

  useEffect(() => {
    if (bookingStep !== 'success' || reservation?.status !== 'CONFIRMED') return;
    const timer = setInterval(() => setReservationNow(Date.now()), 30000);
    return () => clearInterval(timer);
  }, [bookingStep, reservation]);

  const handlePrevPhoto = (e) => {
    e?.stopPropagation?.();
    setActivePhotoIndex((prev) => (prev === 0 ? photos.length - 1 : prev - 1));
  };

  const handleNextPhoto = (e) => {
    e?.stopPropagation?.();
    setActivePhotoIndex((prev) => (prev === photos.length - 1 ? 0 : prev + 1));
  };

  if (!restaurant) return null;

  // 1. Submit details before showing the free reservation confirmation.
  const handleProceedToPayment = (e) => {
    e.preventDefault();
    if (!guestName.trim()) {
      alert('Please enter your name.');
      return;
    }
    if (!guestPhone.trim() || guestPhone.trim().length < 8) {
      alert('Please enter a valid phone number.');
      return;
    }
    setBookingStep('confirmation');
    const el = document.getElementById('reservation-card-container');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // 2. Confirm the free table reservation
  const handleConfirmReservation = async () => {
    setIsConfirmingReservation(true);
    setBookingError('');
    try {
      const API_BASE = (import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api').replace(/\/+$/, '');
      const response = await fetch(`${API_BASE}/dineout/book`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          restaurantName: restaurant.name,
          restaurantId: restaurant.id,
          guestName,
          guestPhone,
          guestCount,
          date: selectedDate,
          timeSlot: selectedSlot,
          specialRequests,
          platformFee: 0,
          totalPaid: 0,
          paymentMethod: 'free'
        })
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || 'Unable to confirm your reservation.');
      }

      const randomTable = `Table T-${String(Math.floor(1 + Math.random() * 18)).padStart(2, '0')}`;
      setAssignedTable(randomTable);
      setReservation(result.booking);
      setReservationNow(Date.now());
      setCancellationError('');
      setBookingStep('success');
      if (onBookTableSuccess) {
        onBookTableSuccess(restaurant.name);
      }
    } catch (err) {
      setBookingError(err.message || 'Unable to confirm your reservation. Please try again.');
    } finally {
      setIsConfirmingReservation(false);
    }
  };

  const handleCancelReservation = async () => {
    if (!reservation?.bookingId || !window.confirm('Are you sure you want to cancel this table reservation?')) return;

    setIsCancellingReservation(true);
    setCancellationError('');
    try {
      const API_BASE = (import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api').replace(/\/+$/, '');
      const response = await fetch(`${API_BASE}/dineout/bookings/${reservation.bookingId}/cancel`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ guestPhone })
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || 'Unable to cancel your reservation.');
      }

      setReservation(result.booking);
    } catch (err) {
      setCancellationError(err.message || 'Unable to cancel your reservation. Please try again.');
    } finally {
      setIsCancellingReservation(false);
    }
  };

  const canCancelReservation = reservation?.status === 'CONFIRMED' &&
    Date.parse(reservation.cancellationDeadlineAt) >= reservationNow;

  // Sample Dineout menu dishes if not provided
  const dineMenu = restaurant.menu || [
    { name: 'Chef Signature Truffle Risotto', price: '₹480', desc: 'Slow simmered arborio rice with black summer truffle, wild mushrooms and aged parmesan.', isVeg: true },
    { name: 'Woodfired Burrata Margherita', price: '₹520', desc: 'San Marzano tomato coulis, creamy pugliese burrata and genovese sweet basil.', isVeg: true },
    { name: 'Smoked Barbecue Pork/Chicken Ribs', price: '₹640', desc: 'Hickory-smoked prime cuts glazed in apple cider BBQ sauce with crisp slaw.', isVeg: false },
    { name: 'Grilled King Tiger Prawns', price: '₹680', desc: 'Charcoal grilled jumbo prawns with lemon herb garlic butter and warm toasted bread.', isVeg: false },
    { name: 'Warm Chocolate Fondant Lava Cake', price: '₹340', desc: 'Decadent Belgian 70% dark chocolate sponge with molten core and vanilla bean gelato.', isVeg: true }
  ];

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#1E1E24] animate-fade-in pb-20 pt-16 sm:pt-20">
      
      {/* Top Sticky Header */}
      {/* Top Sticky Header */}
      <div className="back-navigation-toolbar sticky top-14 sm:top-[72px] z-30 bg-white/95 backdrop-blur-md border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-12 sm:h-16 flex items-center justify-between gap-2 sm:gap-4">
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 text-gray-700 hover:text-rose-600 font-bold text-xs sm:text-sm transition-colors py-1.5 px-2.5 sm:py-2 sm:px-3 rounded-full hover:bg-rose-50 min-h-[36px]"
            aria-label="Back to restaurants"
          >
            <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
            <span className="hidden xs:inline">Back</span>
          </button>

          <div className="flex items-center gap-2 truncate">
            <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-rose-600 animate-pulse shrink-0" />
            <h1 className="font-extrabold text-sm sm:text-lg text-gray-900 font-display truncate max-w-[140px] xs:max-w-[200px] sm:max-w-md">
              {restaurant.name}
            </h1>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              onClick={() => setIsFavorite(!isFavorite)}
              className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center transition-colors border ${
                isFavorite ? 'bg-rose-50 text-rose-600 border-rose-200' : 'bg-gray-50 text-gray-600 hover:bg-gray-100 border-gray-200'
              }`}
              aria-label="Save to favorites"
            >
              <Heart className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${isFavorite ? 'fill-rose-600 text-rose-600' : ''}`} />
            </button>
            <button
              onClick={() => alert(`Share link for ${restaurant.name} copied to clipboard!`)}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-gray-50 hover:bg-gray-100 text-gray-600 flex items-center justify-center transition-colors border border-gray-200"
              aria-label="Share restaurant"
            >
              <Share2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Hero Carousel Gallery Section (3 to 4 Photos) */}
      <div
        className="relative bg-black text-white h-72 sm:h-96 md:h-[440px] lg:h-[480px] w-full overflow-hidden select-none group"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        {/* Photos Layer with smooth crossfade */}
        {photos.map((photo, idx) => {
          const photoUrl = typeof photo === 'string' ? photo : photo.url;
          const photoTitle = typeof photo === 'string' ? `${restaurant.name} photo ${idx + 1}` : photo.title;
          const isActive = idx === activePhotoIndex;

          return (
            <div
              key={idx}
              className={`absolute inset-0 transition-all duration-700 ease-out ${
                isActive ? 'opacity-100 scale-100 z-10' : 'opacity-0 scale-105 pointer-events-none z-0'
              }`}
            >
              <img
                src={photoUrl}
                alt={photoTitle || restaurant.name}
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = restaurant.image || localImages.dineSkyline;
                }}
                className="w-full h-full object-cover"
              />
            </div>
          );
        })}

        {/* Cinematic Gradient Overlays */}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent z-10 pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-transparent z-10 pointer-events-none" />


        {/* Prev / Next Carousel Navigation Arrows */}
        <button
          onClick={handlePrevPhoto}
          className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-black/45 hover:bg-black/80 text-white flex items-center justify-center backdrop-blur-md border border-white/25 transition-all duration-200 hover:scale-110 active:scale-95 shadow-2xl"
          aria-label="Previous photo"
        >
          <ChevronLeft className="w-6 h-6 sm:w-7 sm:h-7" />
        </button>

        <button
          onClick={handleNextPhoto}
          className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-black/45 hover:bg-black/80 text-white flex items-center justify-center backdrop-blur-md border border-white/25 transition-all duration-200 hover:scale-110 active:scale-95 shadow-2xl"
          aria-label="Next photo"
        >
          <ChevronRight className="w-6 h-6 sm:w-7 sm:h-7" />
        </button>


        {/* Bottom Hero Info Bar: Name, Rating, Address & Dineout Exclusive Badge */}
        <div className="absolute bottom-3 sm:bottom-6 left-3 right-3 sm:left-8 sm:right-8 max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4 z-20 pointer-events-auto">
          <div>
            <div className="flex items-center gap-2 mb-1.5 flex-wrap">
              <span className="bg-emerald-600 text-white text-[11px] sm:text-xs font-black px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-lg flex items-center gap-1 shadow-md">
                <span>{restaurant.rating || '4.8'}</span>
                <Star className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-white" />
              </span>
              <span className="text-[11px] sm:text-xs font-bold text-white/90">
                (2.8k+ diners)
              </span>
              <span className="text-[11px] sm:text-xs font-bold text-rose-300">
                • {restaurant.priceForTwo || '₹1,500 for two'}
              </span>
            </div>

            <h2 className="text-2xl sm:text-4xl lg:text-5xl font-black font-display tracking-tight text-white drop-shadow-md">
              {restaurant.name}
            </h2>

            <p className="text-[11px] sm:text-sm text-gray-200 flex items-center gap-1.5 mt-1 font-medium truncate">
              <MapPin className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-rose-400 shrink-0" />
              <span className="truncate">{restaurant.location || 'Indiranagar 100ft Road • Open 12:00 PM - 11:30 PM'}</span>
              <span className="hidden xs:inline">• Open 12:00 PM - 11:30 PM</span>
            </p>
          </div>

          {/* Dineout Discount Badge */}
          {restaurant.offer && (
            <div className="self-start sm:self-auto bg-gradient-to-r from-[#0A2540] to-[#1E3A8A] text-white px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl sm:rounded-2xl shadow-xl flex items-center gap-2 shrink-0 border border-white/20">
              <Tag className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
              <div>
                <span className="text-[9px] sm:text-[10px] uppercase font-bold text-white/80 block leading-tight">Dineout Exclusive</span>
                <span className="text-xs sm:text-sm font-black leading-tight">{restaurant.offer}</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Main Content Grid: Booking Card + Restaurant Info */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-6 sm:pt-8 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column (8 cols): Overview, Menu & Ambiance */}
          <div className="lg:col-span-7 space-y-8">
            
            {/* Quick Highlights Bar */}
            <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-card grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
              <div>
                <span className="text-[10px] text-gray-400 block font-bold uppercase">Cuisine</span>
                <span className="text-xs sm:text-sm font-extrabold text-gray-900 mt-0.5 block truncate">
                  {restaurant.cuisine || 'Continental, Italian, Bar'}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-gray-400 block font-bold uppercase">Seating</span>
                <span className="text-xs sm:text-sm font-extrabold text-gray-900 mt-0.5 block">
                  Rooftop & AC Lounge
                </span>
              </div>
              <div>
                <span className="text-[10px] text-gray-400 block font-bold uppercase">Cost for Two</span>
                <span className="text-xs sm:text-sm font-extrabold text-gray-900 mt-0.5 block">
                  {restaurant.priceForTwo || '₹1,500'}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-gray-400 block font-bold uppercase">Table Reservation</span>
                <span className="text-xs sm:text-sm font-black text-emerald-600 mt-0.5 block">
                  FREE
                </span>
              </div>
            </div>

            {/* Chef's Curated Dine-in Menu */}
            <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-card space-y-5">
              <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-blue-100 text-brand-orange flex items-center justify-center">
                    <Utensils className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-lg text-gray-900 font-display">
                      Popular Dine-in Menu
                    </h3>
                    <p className="text-xs text-gray-500">Signature specialties crafted by master executive chefs</p>
                  </div>
                </div>
                <span className="text-xs font-bold text-rose-600 bg-rose-50 px-2.5 py-1 rounded-full border border-rose-200">
                  Flat 25% Off Applies
                </span>
              </div>

              <div className="space-y-4">
                {dineMenu.map((m, idx) => (
                  <div key={idx} className="flex items-start justify-between gap-4 p-3.5 rounded-2xl hover:bg-gray-50 transition border border-gray-50">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`w-3.5 h-3.5 border flex items-center justify-center rounded-sm ${m.isVeg ? 'border-emerald-600' : 'border-red-600'}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${m.isVeg ? 'bg-emerald-600' : 'bg-red-600'}`} />
                        </span>
                        <h4 className="font-bold text-sm text-gray-900">{m.name}</h4>
                      </div>
                      <p className="text-xs text-gray-500 leading-relaxed max-w-lg">{m.desc}</p>
                    </div>
                    <span className="text-sm font-black text-gray-900 shrink-0">{m.price}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Amenities & Vibe */}
            <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-card">
              <h3 className="font-extrabold text-lg text-gray-900 font-display mb-4">
                Facilities & Dining Features
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {[
                  'Valet Parking Available',
                  'Full Bar & Cocktails',
                  'Outdoor Rooftop Seating',
                  'Live Sports Screening',
                  'Air Conditioned Lounge',
                  'Pure Hygiene Certified'
                ].map((amenity, idx) => (
                  <div key={idx} className="flex items-center gap-2 p-2.5 rounded-xl bg-gray-50 text-xs font-bold text-gray-700">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{amenity}</span>
                  </div>
                ))}
              </div>
            </div>


          </div>

          {/* Right Column (5 cols): Table Reservation Widget matching user reference */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 w-full" id="reservation-card-container">
            <div className="bg-white rounded-3xl p-5 sm:p-7 border border-blue-100 shadow-xl space-y-5 sm:space-y-6 relative overflow-hidden">
              
              {/* Header (Details Form Mode) */}
              {bookingStep === 'form' && (
                <div className="flex flex-col xs:flex-row xs:items-center justify-between gap-3 pb-2 border-b border-gray-100">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-[#0066FF] text-white flex items-center justify-center shrink-0 shadow-md">
                      <Utensils className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-xl sm:text-2xl text-gray-900 font-display tracking-tight leading-tight">
                        Reserve a Table
                      </h3>
                      <p className="text-xs text-gray-500 font-medium">
                        Good food. Great company.
                      </p>
                    </div>
                  </div>

                  <div className="self-start xs:self-auto bg-blue-50/70 border border-blue-100 px-3 py-1.5 rounded-2xl flex items-center gap-2 shrink-0">
                    <Calendar className="w-4 h-4 text-[#0066FF] shrink-0" />
                    <div>
                      <span className="text-[11px] font-bold text-[#0066FF] block leading-tight">
                        Instant Confirmation
                      </span>
                      <span className="text-[9px] text-gray-500 font-medium block">
                        Free reservation
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Step 3: Successfully Reserved Table View */}
              {bookingStep === 'success' && (
                <div className="py-6 text-center space-y-4 animate-fade-in">
                  <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto border-2 border-emerald-200 shadow-sm animate-bounce">
                    <CheckCircle2 className="w-9 h-9" />
                  </div>

                  <div className="space-y-1">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-100 px-3 py-1 rounded-full">
                      <Sparkles className="w-3.5 h-3.5" />
                      {reservation?.status === 'CANCELLED' ? 'Reservation Cancelled - FREE' : 'Reservation Confirmed - FREE'}
                    </span>
                    <h4 className="text-2xl font-black text-gray-900 font-display">
                      {reservation?.status === 'CANCELLED' ? 'Reservation Cancelled' : 'Table Successfully Reserved!'}
                    </h4>
                    <p className="text-xs sm:text-sm text-gray-600 max-w-xs mx-auto">
                      Your table reservation at <strong>{restaurant.name}</strong> has been successfully confirmed.
                    </p>
                  </div>

                  {/* Reservation Details Pass */}
                  <div className="bg-gradient-to-br from-blue-50/80 to-indigo-50/80 p-4 rounded-2xl border border-blue-100 text-left space-y-3">
                    <div className="flex items-center justify-between border-b border-blue-100 pb-2">
                      <div>
                        <span className="text-[10px] font-bold text-blue-900 uppercase tracking-wider block">SMS Pass Code</span>
                        <span className="text-base font-black text-gray-900">OXRO-DINE25</span>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Table Assigned</span>
                        <span className="text-sm font-black text-[#0066FF]">{assignedTable}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <span className="text-[10px] text-gray-400 font-bold block">DATE & TIME</span>
                        <span className="font-extrabold text-gray-900">{selectedDate}</span>
                        <span className="text-[11px] text-gray-600 block">{selectedSlot}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-gray-400 font-bold block">GUESTS</span>
                        <span className="font-extrabold text-gray-900">{guestCount}</span>
                        <span className="text-[11px] text-gray-600 block">Lead: {guestName}</span>
                      </div>
                    </div>

                    {specialRequests && (
                      <div className="pt-2 border-t border-blue-100 text-[11px] text-gray-600 italic">
                        Special Request: "{specialRequests}"
                      </div>
                    )}

                    <div className="pt-2 border-t border-blue-100 flex items-center justify-between text-[11px] font-bold text-gray-500">
                      <span>Reservation fee</span>
                      <span className="text-emerald-600 font-extrabold">FREE</span>
                    </div>
                  </div>

                  <div className="bg-emerald-50/80 p-3 rounded-xl border border-emerald-100 text-xs text-emerald-800 font-semibold text-left flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>
                      {reservation?.status === 'CANCELLED'
                        ? 'Your table reservation has been cancelled.'
                        : <>Instant confirmation sent to <strong>{guestPhone}</strong> via SMS & WhatsApp. Show your pass to your host upon arrival.</>}
                    </span>
                  </div>

                  {cancellationError && (
                    <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700">
                      {cancellationError}
                    </div>
                  )}

                  {canCancelReservation && (
                    <div className="space-y-1">
                      <button
                        type="button"
                        onClick={handleCancelReservation}
                        disabled={isCancellingReservation}
                        className="w-full py-3 rounded-2xl border border-rose-200 bg-rose-50 hover:bg-rose-100 disabled:opacity-50 text-rose-700 font-extrabold text-xs transition flex items-center justify-center gap-2 cursor-pointer"
                      >
                        {isCancellingReservation ? <Loader2 className="w-4 h-4 animate-spin" /> : <X className="w-4 h-4" />}
                        {isCancellingReservation ? 'Cancelling Reservation...' : 'Cancel Reservation'}
                      </button>
                      <p className="text-[10px] text-gray-500 text-center">
                        Cancellation is available until 2 hours before your reservation.
                      </p>
                    </div>
                  )}

                  {reservation?.status === 'CONFIRMED' && !canCancelReservation && (
                    <p className="text-[10px] text-gray-500 text-center">
                      The cancellation window has closed. Reservations can only be cancelled at least 2 hours before.
                    </p>
                  )}

                  <div className="flex items-center gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setReservation(null);
                        setCancellationError('');
                        setBookingStep('form');
                      }}
                      className="flex-1 py-3 rounded-2xl bg-gray-100 hover:bg-gray-200 text-gray-800 font-extrabold text-xs transition cursor-pointer"
                    >
                      Book Another Table
                    </button>
                    <button
                      type="button"
                      onClick={onBack}
                      className="flex-1 py-3 rounded-2xl bg-[#0066FF] hover:bg-blue-950 text-white font-extrabold text-xs transition cursor-pointer shadow-md"
                    >
                      Done / Back to Dineout
                    </button>
                  </div>
                </div>
              )}

              {/* Step 2: Free Reservation Confirmation */}
              {bookingStep === 'confirmation' && (
                <div className="space-y-4 sm:space-y-5 animate-fade-in">
                  {/* Top Bar with Back Button & Title */}
                  <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                    <button
                      type="button"
                      onClick={() => setBookingStep('form')}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-600 hover:text-gray-900 transition py-1.5 px-2.5 rounded-xl hover:bg-gray-100 cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Back</span>
                    </button>
                    <div className="flex items-center gap-1.5 text-xs font-black text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100">
                      <Check className="w-3 h-3" />
                      <span>Free Reservation</span>
                    </div>
                  </div>

                  {/* Booking Summary Box */}
                  <div className="p-4 rounded-2xl bg-gradient-to-br from-blue-50/70 to-indigo-50/50 border border-blue-100/80 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-bold text-blue-900 uppercase tracking-wider block">Table Reservation</span>
                        <h4 className="font-extrabold text-sm text-gray-900">{restaurant.name}</h4>
                        <p className="text-xs text-gray-600 mt-0.5">
                          {guestCount} • {selectedDate} • {selectedSlot}
                        </p>
                        <p className="text-[11px] text-gray-500 mt-0.5">
                          Guest: <strong>{guestName}</strong> ({guestPhone})
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="text-[10px] font-bold text-gray-400 block uppercase">Reservation Fee</span>
                        <span className="text-xl font-black text-emerald-600 block">FREE</span>
                      </div>
                    </div>
                  </div>

                  {bookingError && (
                    <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700">
                      {bookingError}
                    </div>
                  )}

                  {/* Free Reservation Button */}
                  <button
                    type="button"
                    disabled={isConfirmingReservation}
                    onClick={handleConfirmReservation}
                    className="w-full py-4 rounded-2xl bg-[#0066FF] hover:bg-blue-950 disabled:opacity-50 disabled:cursor-not-allowed text-white font-extrabold text-sm sm:text-base transition-all shadow-md hover:shadow-lg active:scale-98 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {isConfirmingReservation ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <span>Confirming Reservation...</span>
                      </>
                    ) : (
                      <>
                        <Utensils className="w-4 h-4" />
                        <span>Confirm Free Reservation</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>
              )}

              {/* Step 1: Details Form */}
              {bookingStep === 'form' && (
                <form onSubmit={handleProceedToPayment} className="space-y-4 sm:space-y-5">
                  {/* Row 1: Date & Number of Guests */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {/* Date */}
                    <div>
                      <label className="text-xs font-bold text-gray-800 flex items-center gap-1.5 mb-1.5">
                        <Calendar className="w-3.5 h-3.5 text-[#0066FF]" />
                        <span>Date</span>
                      </label>
                      <input
                        type="date"
                        value={selectedDate}
                        onChange={(e) => setSelectedDate(e.target.value)}
                        min={getLocalDateString()}
                        className="w-full text-xs font-semibold px-3 py-2.5 rounded-xl border border-gray-200 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0066FF] min-h-[44px] cursor-pointer"
                        required
                      />
                    </div>

                    {/* Number of Guests */}
                    <div>
                      <label className="text-xs font-bold text-gray-800 flex items-center gap-1.5 mb-1.5">
                        <Users className="w-3.5 h-3.5 text-[#0066FF]" />
                        <span>Number of Guests</span>
                      </label>
                      <div className="grid grid-cols-[repeat(4,minmax(0,1fr))_minmax(0,1.5fr)] gap-1 xs:gap-1.5">
                        {['2', '4', '6', '8'].map((num) => {
                          const isSelected = !isCustomGuests && guestCount === `${num} Guests`;
                          return (
                            <button
                              key={num}
                              type="button"
                              onClick={() => {
                                setIsCustomGuests(false);
                                setGuestCount(`${num} Guests`);
                              }}
                              className={`py-2 px-0.5 xs:px-1 rounded-xl text-[11px] xs:text-xs sm:text-sm font-bold border transition min-h-[44px] flex items-center justify-center cursor-pointer ${
                                isSelected
                                  ? 'bg-[#0066FF] text-white border-[#0066FF] shadow-xs'
                                  : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                              }`}
                            >
                              {num}
                            </button>
                          );
                        })}
                        <button
                          type="button"
                          onClick={() => {
                            setIsCustomGuests(true);
                            setGuestCount(`${customGuestNumber} Guests`);
                          }}
                          className={`py-2 px-1 rounded-xl text-[10px] xs:text-[11px] font-bold tracking-normal border transition min-h-[44px] flex items-center justify-center cursor-pointer whitespace-nowrap ${
                            isCustomGuests
                              ? 'bg-[#0066FF] text-white border-[#0066FF] shadow-xs'
                              : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                          }`}
                        >
                          Custom
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Custom Guests stepper */}
                  {isCustomGuests && (
                    <div className="p-3 rounded-2xl bg-blue-50/80 border border-blue-100 flex items-center justify-between animate-fade-in">
                      <span className="text-xs font-bold text-gray-800">
                        Party size: <strong className="text-[#0066FF]">{customGuestNumber} Guests</strong>
                      </span>
                      <div className="flex items-center gap-2 bg-white px-2 py-1 rounded-xl border border-blue-200 shadow-2xs">
                        <button
                          type="button"
                          onClick={() => {
                            const val = Math.max(1, customGuestNumber - 1);
                            setCustomGuestNumber(val);
                            setGuestCount(`${val} Guests`);
                          }}
                          className="w-6 h-6 rounded-lg bg-gray-100 hover:bg-blue-100 text-gray-700 flex items-center justify-center font-bold"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="font-bold text-xs w-5 text-center">{customGuestNumber}</span>
                        <button
                          type="button"
                          onClick={() => {
                            const val = customGuestNumber + 1;
                            setCustomGuestNumber(val);
                            setGuestCount(`${val} Guests`);
                          }}
                          className="w-6 h-6 rounded-lg bg-gray-100 hover:bg-blue-100 text-gray-700 flex items-center justify-center font-bold"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Row 2: Select Time Slot Box */}
                  <div className="bg-[#F8FAFF] border border-blue-100 rounded-2xl p-4 space-y-3.5">
                    {/* Header with Radio Toggles */}
                    <div className="flex flex-col xs:flex-row xs:items-center justify-between gap-2 pb-2.5 border-b border-blue-100/90">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-gray-900">
                        <Clock className="w-3.5 h-3.5 text-[#0066FF]" />
                        <span>Select Time Slot</span>
                      </div>

                      {/* Radio Toggles */}
                      <div className="flex items-center gap-4 text-xs font-bold text-gray-700">
                        <label className="flex items-center gap-1.5 cursor-pointer">
                          <input
                            type="radio"
                            name="timeSlotMode"
                            checked={timeMode === 'quick'}
                            onChange={() => setTimeMode('quick')}
                            className="w-4 h-4 text-[#0066FF] focus:ring-[#0066FF]"
                          />
                          <span>Quick Select</span>
                        </label>

                        <label className="flex items-center gap-1.5 cursor-pointer">
                          <input
                            type="radio"
                            name="timeSlotMode"
                            checked={timeMode === 'custom'}
                            onChange={() => setTimeMode('custom')}
                            className="w-4 h-4 text-[#0066FF] focus:ring-[#0066FF]"
                          />
                          <span>Custom Time</span>
                        </label>
                      </div>
                    </div>

                    {/* Mode 1: Quick Select View */}
                    {timeMode === 'quick' ? (
                      <div className="space-y-2 animate-fade-in">
                        <div className="text-[11px] font-bold text-gray-500">Popular Dining Slots</div>
                        <div className="grid grid-cols-2 xs:grid-cols-3 sm:grid-cols-5 gap-2">
                          {[
                            { time: '1:00 PM', meal: 'Lunch' },
                            { time: '1:45 PM', meal: 'Lunch' },
                            { time: '7:30 PM', meal: 'Dinner' },
                            { time: '8:00 PM', meal: 'Dinner' },
                            { time: '9:30 PM', meal: 'Dinner' },
                          ].map((slot) => {
                            const slotStr = `${slot.time} (${slot.meal})`;
                            const isSelected = selectedSlot === slotStr;
                            return (
                              <button
                                key={slot.time}
                                type="button"
                                onClick={() => setSelectedSlot(slotStr)}
                                className={`p-2.5 rounded-xl border text-center transition min-h-[50px] flex flex-col items-center justify-center cursor-pointer ${
                                  isSelected
                                    ? 'bg-[#0066FF] text-white border-[#0066FF] shadow-sm'
                                    : 'bg-white text-gray-800 border-gray-200 hover:border-blue-300 hover:bg-blue-50/30'
                                }`}
                              >
                                <span className="text-xs font-black leading-tight block">
                                  {slot.time}
                                </span>
                                <span className={`text-[10px] font-medium mt-0.5 block ${
                                  isSelected ? 'text-blue-100' : 'text-gray-400'
                                }`}>
                                  {slot.meal}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ) : (
                      /* Mode 2: Custom Time Picker View (Spacious and elegant) */
                      <div className="space-y-3 animate-fade-in">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-gray-500">Pick Exact Hour, Minute & Period</span>
                          <span className="text-xs font-extrabold text-[#0066FF] bg-blue-50 px-2 py-0.5 rounded-lg border border-blue-100">
                            {selectedSlot}
                          </span>
                        </div>

                        <div className="grid grid-cols-3 gap-2.5">
                          {/* Hour */}
                          <div className="space-y-1">
                            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Hour</span>
                            <div className="relative">
                              <select
                                value={customHour}
                                onChange={(e) => {
                                  const hVal = e.target.value;
                                  setCustomHour(hVal);
                                  const hNum = parseInt(hVal, 10);
                                  let meal = customPeriod === 'PM' ? (hNum >= 7 ? 'Dinner' : 'Lunch') : 'Breakfast';
                                  setSelectedSlot(`${parseInt(hVal, 10)}:${customMinute} ${customPeriod} (${meal})`);
                                }}
                                className="w-full text-sm font-black py-2.5 px-3 rounded-xl border border-gray-200 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0066FF] focus:border-[#0066FF] cursor-pointer shadow-xs appearance-none"
                              >
                                {Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0')).map((h) => (
                                  <option key={h} value={h}>{h}</option>
                                ))}
                              </select>
                              <ChevronDown className="w-4 h-4 text-gray-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                            </div>
                          </div>

                          {/* Minute */}
                          <div className="space-y-1">
                            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Minute</span>
                            <div className="relative">
                              <select
                                value={customMinute}
                                onChange={(e) => {
                                  const mVal = e.target.value;
                                  setCustomMinute(mVal);
                                  const hNum = parseInt(customHour, 10);
                                  let meal = customPeriod === 'PM' ? (hNum >= 7 ? 'Dinner' : 'Lunch') : 'Breakfast';
                                  setSelectedSlot(`${parseInt(customHour, 10)}:${mVal} ${customPeriod} (${meal})`);
                                }}
                                className="w-full text-sm font-black py-2.5 px-3 rounded-xl border border-gray-200 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0066FF] focus:border-[#0066FF] cursor-pointer shadow-xs appearance-none"
                              >
                                {['00', '15', '30', '45'].map((m) => (
                                  <option key={m} value={m}>{m}</option>
                                ))}
                              </select>
                              <ChevronDown className="w-4 h-4 text-gray-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                            </div>
                          </div>

                          {/* Period */}
                          <div className="space-y-1">
                            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Period</span>
                            <div className="relative">
                              <select
                                value={customPeriod}
                                onChange={(e) => {
                                  const pVal = e.target.value;
                                  setCustomPeriod(pVal);
                                  const hNum = parseInt(customHour, 10);
                                  let meal = pVal === 'PM' ? (hNum >= 7 ? 'Dinner' : 'Lunch') : 'Breakfast';
                                  setSelectedSlot(`${parseInt(customHour, 10)}:${customMinute} ${pVal} (${meal})`);
                                }}
                                className="w-full text-sm font-black py-2.5 px-3 rounded-xl border border-gray-200 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0066FF] focus:border-[#0066FF] cursor-pointer shadow-xs appearance-none"
                              >
                                <option value="AM">AM</option>
                                <option value="PM">PM</option>
                              </select>
                              <ChevronDown className="w-4 h-4 text-gray-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            const hNum = parseInt(customHour, 10);
                            let meal = customPeriod === 'PM' ? (hNum >= 7 ? 'Dinner' : 'Lunch') : 'Breakfast';
                            setSelectedSlot(`${parseInt(customHour, 10)}:${customMinute} ${customPeriod} (${meal})`);
                          }}
                          className="w-full py-2.5 rounded-xl bg-[#0066FF] hover:bg-blue-950 text-white font-bold text-xs transition shadow-xs cursor-pointer flex items-center justify-center gap-1.5"
                        >
                          <span>Apply Custom Time: {parseInt(customHour, 10)}:{customMinute} {customPeriod}</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Row 3: Your Name & Phone Number */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {/* Your Name */}
                    <div>
                      <label className="text-xs font-bold text-gray-800 flex items-center gap-1.5 mb-1.5">
                        <User className="w-3.5 h-3.5 text-[#0066FF]" />
                        <span>Your Name</span>
                      </label>
                      <input
                        type="text"
                        value={guestName}
                        onChange={(e) => setGuestName(e.target.value)}
                        placeholder="Enter your name"
                        className="w-full text-xs sm:text-sm font-semibold px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0066FF] min-h-[44px]"
                        required
                      />
                    </div>

                    {/* Phone Number with crisp Indian flag */}
                    <div>
                      <label className="text-xs font-bold text-gray-800 flex items-center gap-1.5 mb-1.5">
                        <Phone className="w-3.5 h-3.5 text-[#0066FF]" />
                        <span>Phone Number</span>
                      </label>
                      <div className="flex items-center rounded-xl border border-gray-200 bg-white overflow-hidden focus-within:ring-2 focus-within:ring-[#0066FF] min-h-[44px]">
                        <div className="flex items-center gap-1.5 px-3 py-2.5 border-r border-gray-200 bg-gray-50/80 shrink-0">
                          <svg className="w-4 h-3 rounded-xs shadow-xs" viewBox="0 0 640 480">
                            <path fill="#f93" d="M0 0h640v160H0z"/>
                            <path fill="#fff" d="M0 160h640v160H0z"/>
                            <path fill="#138808" d="M0 320h640v160H0z"/>
                            <circle cx="320" cy="240" r="45" fill="none" stroke="#000080" strokeWidth="8"/>
                            <circle cx="320" cy="240" r="12" fill="#000080"/>
                          </svg>
                          <span className="text-xs font-bold text-gray-700">+91</span>
                          <ChevronDown className="w-3 h-3 text-gray-400" />
                        </div>
                        <input
                          type="tel"
                          value={guestPhone.replace('+91 ', '').replace('+91', '')}
                          onChange={(e) => setGuestPhone('+91 ' + e.target.value.replace('+91 ', '').replace('+91', ''))}
                          placeholder="98765 43210"
                          className="min-w-0 flex-1 px-3 py-2.5 text-xs sm:text-sm font-semibold text-gray-900 placeholder:text-gray-400 focus:outline-none bg-transparent"
                          required
                        />
                      </div>
                    </div>
                  </div>

                  {/* Row 4: Special Requests (Optional) */}
                  <div>
                    <label className="text-xs font-bold text-gray-800 flex items-center gap-1.5 mb-1.5">
                      <FileText className="w-3.5 h-3.5 text-[#0066FF]" />
                      <span>Special Requests (Optional)</span>
                    </label>
                    <textarea
                      value={specialRequests}
                      onChange={(e) => setSpecialRequests(e.target.value)}
                      rows={2}
                      placeholder="e.g. Window seat, Birthday celebration, etc."
                      className="w-full text-xs sm:text-sm font-normal p-3 rounded-xl border border-gray-200 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0066FF] resize-none"
                    />
                  </div>

                  {/* Reservation Fee Breakdown */}
                  <div className="bg-blue-50/50 rounded-2xl p-3.5 border border-blue-100/80 space-y-2">
                    <div className="flex items-center justify-between text-xs font-semibold text-gray-600">
                      <span>Table Reservation</span>
                      <span className="text-emerald-600 font-bold">FREE</span>
                    </div>
                    <div className="pt-2 border-t border-blue-100 flex items-center justify-between text-xs sm:text-sm font-extrabold text-gray-900">
                      <span>Total Payable</span>
                      <span className="text-base font-black text-emerald-600">FREE</span>
                    </div>
                  </div>

                  {/* Row 5: Submit Button */}
                  <button
                    type="submit"
                    className="w-full py-4 rounded-2xl bg-[#0066FF] hover:bg-blue-950 text-white font-extrabold text-sm sm:text-base transition-all shadow-md hover:shadow-lg active:scale-98 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Utensils className="w-4 h-4" />
                    <span>Confirm Reservation</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                </form>
              )}

            </div>
          </div>

        </div>
      </div>

    </div>
  );
};

export default DineoutDetailPage;
