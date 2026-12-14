import React, { useState } from 'react';
import { Soup, Star, MapPin, Tag, Calendar, Users, CheckCircle2, ArrowRight, ChevronRight } from 'lucide-react';
import { DINEOUT_RESTAURANTS } from '../data/mockData';
import { localImages } from '../assets/images';

export const DineoutSection = ({ onBookTableSuccess, onSelectRestaurant, onViewAll }) => {
  const INITIAL_COUNT = 3;
  const [visibleCount, setVisibleCount] = useState(INITIAL_COUNT);
  const [bookingRestaurant, setBookingRestaurant] = useState(null);
  const [bookedState, setBookedState] = useState(null);

  const displayedPlaces = DINEOUT_RESTAURANTS.slice(0, visibleCount);

  const handleBook = (e, restaurant) => {
    e.stopPropagation();
    if (onSelectRestaurant) {
      onSelectRestaurant(restaurant);
    } else {
      setBookingRestaurant(restaurant);
    }
  };

  const handleCardClick = (restaurant) => {
    if (onSelectRestaurant) {
      onSelectRestaurant(restaurant);
    }
  };

  const confirmBooking = (e) => {
    e.preventDefault();
    setBookedState(bookingRestaurant.name);
    setTimeout(() => {
      setBookingRestaurant(null);
      setBookedState(null);
    }, 3000);
    if (onBookTableSuccess) {
      onBookTableSuccess(bookingRestaurant.name);
    }
  };

  return (
    <section className="py-8 sm:py-14 max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 w-full">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4 mb-6 sm:mb-8">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-100 text-brand-orange text-[11px] sm:text-xs font-black uppercase tracking-wider mb-2 shadow-xs">
            <Soup className="w-3.5 h-3.5" />
            Dineout Club
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-gray-900 font-display tracking-tight">
            Eat Out & Save More
          </h2>
          <p className="text-xs sm:text-sm text-gray-600 mt-1 max-w-2xl">
            Discover top-rated lounges, book prime tables for free & unlock flat 25% to 50% discounts on your dining bill.
          </p>
        </div>
      </div>

      {/* Booking Success Toast */}
      {bookedState && (
        <div className="mb-6 p-3.5 sm:p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center gap-3 animate-fade-in shadow-md">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span className="font-bold text-xs sm:text-sm">
            Table reserved successfully at {bookedState}! Confirmation SMS sent.
          </span>
        </div>
      )}

      {/* Dineout Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 lg:gap-7">
        {displayedPlaces.map((place) => (
          <div
            key={place.id}
            onClick={() => handleCardClick(place)}
            className="bg-white rounded-3xl overflow-hidden border border-gray-100 shadow-card hover:shadow-card-hover transition-all duration-300 flex flex-col justify-between group cursor-pointer hover:-translate-y-1"
          >
            <div>
              {/* Image banner */}
              <div className="relative h-48 sm:h-56 w-full overflow-hidden">
                <img
                  src={place.image || localImages.dineSeafood}
                  alt={place.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = localImages.dineSeafood;
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                {/* Rating badge */}
                <div className="absolute top-3 right-3 flex items-center gap-1 bg-black/60 backdrop-blur-md text-white text-xs font-black px-2.5 py-1 rounded-xl">
                  <span>{place.rating}</span>
                  <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                </div>

                {/* Exclusive Offer Tag */}
                <div className="absolute bottom-3 left-3 right-3 bg-gradient-to-r from-[#0A2540] to-[#1E3A8A] text-white font-extrabold text-xs px-3.5 py-1.5 rounded-xl shadow-lg flex items-center gap-2">
                  <Tag className="w-4 h-4 shrink-0" />
                  <span className="truncate">{place.offer}</span>
                </div>
              </div>

              {/* Details */}
              <div className="p-4 sm:p-5">
                <h3 className="font-extrabold text-lg sm:text-xl text-gray-900 font-display group-hover:text-rose-600 transition-colors flex items-center justify-between">
                  <span className="truncate">{place.name}</span>
                  <ArrowRight className="w-4 h-4 text-gray-300 group-hover:text-rose-500 group-hover:translate-x-1 transition-all shrink-0 ml-1" />
                </h3>
                <p className="text-xs text-gray-500 font-medium flex items-center gap-1 mt-1 truncate">
                  <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                  <span className="truncate">{place.location}</span>
                </p>
                <p className="text-xs text-gray-600 mt-2 line-clamp-1">
                  {place.cuisine}
                </p>

                {/* Tags */}
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {place.tags.map((t, idx) => (
                    <span
                      key={idx}
                      className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-gray-100 text-gray-600"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="p-4 sm:p-5 pt-0 border-t border-gray-100 mt-2 flex items-center justify-between">
              <div>
                <span className="text-[10px] sm:text-[11px] text-gray-400 block font-medium">Cost</span>
                <span className="text-xs font-extrabold text-gray-800">{place.priceForTwo}</span>
              </div>
              <button
                onClick={(e) => handleBook(e, place)}
                className="px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl bg-gradient-to-r from-[#0A2540] to-[#1E3A8A] hover:from-[#061830] hover:to-[#172554] text-white text-xs font-extrabold shadow-md hover:shadow-lg transition-all active:scale-95 flex items-center gap-1.5 min-h-[38px]"
                aria-label={`Book table at ${place.name}`}
              >
                <span>View & Book Free</span>
              </button>
            </div>

          </div>
        ))}
      </div>

      {/* Bottom 'View All' Button */}
      {DINEOUT_RESTAURANTS.length > 0 && (
        <div className="mt-8 sm:mt-10 flex flex-col items-center justify-center gap-2">
          <button
            onClick={() => {
              if (onViewAll) {
                onViewAll();
              } else {
                setVisibleCount((prev) =>
                  prev >= DINEOUT_RESTAURANTS.length && DINEOUT_RESTAURANTS.length > INITIAL_COUNT
                    ? INITIAL_COUNT
                    : DINEOUT_RESTAURANTS.length
                );
              }
            }}
            className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-2xl bg-white hover:bg-blue-50 text-brand-orange hover:text-blue-900 font-extrabold text-sm border-2 border-blue-200 hover:border-brand-orange shadow-md transition-all active:scale-95 cursor-pointer group"
          >
            <span>View All</span>
            <ChevronRight
              className="w-4 h-4 stroke-[2.5] transition-transform duration-200 group-hover:translate-x-1"
            />
          </button>
          <span className="text-[11px] font-semibold text-gray-400">
            Showing {Math.min(visibleCount, DINEOUT_RESTAURANTS.length)} of {DINEOUT_RESTAURANTS.length} places
          </span>
        </div>
      )}

      {/* Booking Modal */}
      {bookingRestaurant && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl relative border border-gray-100">
            <button
              onClick={() => setBookingRestaurant(null)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 text-xl font-bold w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center"
            >
              ✕
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-2xl bg-rose-50 flex items-center justify-center text-rose-600">
                <Soup className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-extrabold text-lg text-gray-900">
                  Book Table at {bookingRestaurant.name}
                </h3>
                <p className="text-xs text-rose-600 font-bold">
                  {bookingRestaurant.offer}
                </p>
              </div>
            </div>

            <form onSubmit={confirmBooking} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Select Date & Time
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="date"
                    defaultValue={new Date().toISOString().split('T')[0]}
                    className="w-full text-xs font-medium p-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-rose-500"
                    required
                  />
                  <select className="w-full text-xs font-medium p-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-rose-500">
                    <option>7:30 PM (Dinner)</option>
                    <option>8:00 PM (Dinner)</option>
                    <option>8:30 PM (Dinner)</option>
                    <option>1:00 PM (Lunch)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Number of Guests
                </label>
                <select className="w-full text-xs font-medium p-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-rose-500">
                  <option>2 Guests</option>
                  <option>4 Guests</option>
                  <option>6 Guests</option>
                  <option>8+ Guests (Celebration)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Contact Phone Number
                </label>
                <input
                  type="tel"
                  placeholder="+1 (555) 234-5678"
                  defaultValue="+1 (555) 392-8172"
                  className="w-full text-xs font-medium p-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-rose-500"
                  required
                />
              </div>

              {/* Platform Fee Breakdown */}
              <div className="bg-gray-50 p-3 rounded-xl border border-gray-100 flex items-center justify-between text-xs font-semibold">
                <span className="text-gray-600">Platform Fee</span>
                <span className="text-gray-900 font-extrabold">₹7</span>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-gradient-to-r from-[#0A2540] to-[#1E3A8A] text-white font-extrabold text-sm shadow-md hover:shadow-lg transition cursor-pointer"
              >
                Confirm Reservation
              </button>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};

export default DineoutSection;
