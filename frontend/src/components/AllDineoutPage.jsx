import React, { useState, useMemo } from 'react';
import {
  ArrowLeft,
  Search,
  Star,
  MapPin,
  Clock,
  Sparkles,
  Soup,
  Percent,
  ChevronRight,
  SlidersHorizontal,
  X,
  Utensils,
  Tag,
  CheckCircle2,
  Calendar,
  Users,
  ShieldCheck,
  GlassWater
} from 'lucide-react';
import { DINEOUT_RESTAURANTS } from '../data/mockData';
import { localImages } from '../assets/images';

export const AllDineoutPage = ({
  onBack,
  onSelectRestaurant,
  onBookTableSuccess
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('all'); // 'all' | 'restaurants' | 'dishes'
  const [activeFilter, setActiveFilter] = useState('all'); // 'all', '50off', 'rooftop', 'buffet', 'cocktails'
  const [bookingToast, setBookingToast] = useState(null);

  // Curated Signature Dishes served across Dineout club restaurants
  const DINEOUT_SIGNATURE_DISHES = [
    {
      id: 'dine-dish-1',
      name: 'Chef Signature Black Truffle Risotto',
      restaurantName: 'The Glasshouse & Sky Lounge',
      restaurantId: 'dine-4',
      price: '₹480',
      rating: 4.9,
      isVeg: true,
      cuisine: 'Modern European',
      description: 'Slow-simmered carnaroli rice with black summer truffle, wild porcini and 24-month aged parmesan.',
      image: 'https://images.unsplash.com/photo-1633964913295-ceb43826e7c9?w=800&auto=format&fit=crop&q=80',
      offer: 'Flat 50% Off via Dineout Club'
    },
    {
      id: 'dine-dish-2',
      name: 'Woodfired Burrata Margherita Pizza',
      restaurantName: 'Skyline Terrace & Rooftop Lounge',
      restaurantId: 'dine-1',
      price: '₹520',
      rating: 4.8,
      isVeg: true,
      cuisine: 'Italian & Woodfired',
      description: 'San Marzano tomato coulis, fresh creamy Pugliese burrata globe, sweet basil and cold-pressed extra virgin olive oil.',
      image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=800&auto=format&fit=crop&q=80',
      offer: 'Flat 25% Off on Food & Drinks'
    },
    {
      id: 'dine-dish-3',
      name: 'Hickory-Smoked BBQ Ribs & Crisp Slaw',
      restaurantName: 'Oceanic Seafood & Grill Room',
      restaurantId: 'dine-2',
      price: '₹640',
      rating: 4.9,
      isVeg: false,
      cuisine: 'Grill & Smokehouse',
      description: 'Slow flame-smoked prime ribs glazed with cider bourbon glaze, served with seasoned potato wedges.',
      image: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=800&auto=format&fit=crop&q=80',
      offer: 'Flat 30% Off with oxro Gold'
    },
    {
      id: 'dine-dish-4',
      name: 'Charcoal Grilled Jumbo Tiger Prawns',
      restaurantName: 'Coastal Bay & Seafood Shack',
      restaurantId: 'dine-6',
      price: '₹680',
      rating: 4.8,
      isVeg: false,
      cuisine: 'Coastal Seafood',
      description: 'Charcoal grilled jumbo Arabian sea prawns tossed in lemon herb garlic butter with crusty sourdough bread.',
      image: 'https://images.unsplash.com/photo-1559737558-245cb311a2f6?w=800&auto=format&fit=crop&q=80',
      offer: '1+1 Cocktails + 25% Off Dining'
    },
    {
      id: 'dine-dish-5',
      name: 'Royal Awadhi Dum Gosht Biryani',
      restaurantName: 'Bawarchi Royal Courtyard',
      restaurantId: 'dine-5',
      price: '₹580',
      rating: 4.9,
      isVeg: false,
      cuisine: 'Awadhi & Mughlai',
      description: 'Fragrant basmati rice layered with succulent saffron lamb cuts sealed in purdah with fresh mint raita.',
      image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=800&auto=format&fit=crop&q=80',
      offer: 'Flat 30% Off + Free Dessert'
    },
    {
      id: 'dine-dish-6',
      name: 'Belgian Molten Chocolate Lava Fondant',
      restaurantName: 'The Heritage Courtyard',
      restaurantId: 'dine-3',
      price: '₹340',
      rating: 4.9,
      isVeg: true,
      cuisine: 'Desserts & Bakes',
      description: 'Decadent 70% dark Belgian chocolate sponge cake with gooey lava core and Madagascar vanilla bean gelato.',
      image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=800&auto=format&fit=crop&q=80',
      offer: 'Buy 1 Buffet Get 1 Free'
    }
  ];

  // Filter restaurants
  const filteredPlaces = useMemo(() => {
    let result = [...DINEOUT_RESTAURANTS];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          r.cuisine.toLowerCase().includes(q) ||
          r.location.toLowerCase().includes(q) ||
          (r.tags && r.tags.some((t) => t.toLowerCase().includes(q)))
      );
    }

    if (activeFilter === '50off') {
      result = result.filter((r) => r.offer.includes('50%'));
    } else if (activeFilter === 'rooftop') {
      result = result.filter((r) => (r.tags || []).some((t) => t.toLowerCase().includes('rooftop')));
    } else if (activeFilter === 'buffet') {
      result = result.filter((r) => r.offer.toLowerCase().includes('buffet') || (r.tags || []).some((t) => t.toLowerCase().includes('family')));
    } else if (activeFilter === 'cocktails') {
      result = result.filter((r) => r.cuisine.toLowerCase().includes('cocktail') || (r.tags || []).some((t) => t.toLowerCase().includes('beer') || t.toLowerCase().includes('cocktail')));
    }

    return result;
  }, [searchQuery, activeFilter]);

  // Filter dishes
  const filteredDishes = useMemo(() => {
    let result = [...DINEOUT_SIGNATURE_DISHES];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (d) =>
          d.name.toLowerCase().includes(q) ||
          d.restaurantName.toLowerCase().includes(q) ||
          d.cuisine.toLowerCase().includes(q) ||
          d.description.toLowerCase().includes(q)
      );
    }

    if (activeFilter === '50off') {
      result = result.filter((d) => d.offer.includes('50%'));
    }

    return result;
  }, [searchQuery, activeFilter]);

  const handleSelectPlace = (place) => {
    if (onSelectRestaurant) {
      onSelectRestaurant(place);
    }
  };

  const handleDishBooking = (dish) => {
    const targetPlace = DINEOUT_RESTAURANTS.find((r) => r.id === dish.restaurantId) || {
      id: dish.restaurantId,
      name: dish.restaurantName,
      location: 'Salem',
      cuisine: dish.cuisine,
      rating: dish.rating,
      offer: dish.offer,
      timing: '12:00 PM - 11:30 PM',
      priceForTwo: '₹1,500 for two',
      image: dish.image,
      tags: ['Chef Curated', 'Fine Dining']
    };
    onSelectRestaurant(targetPlace);
  };

  return (
    <div className="min-h-screen bg-[#FBFBFC] text-[#1E1E24] animate-fade-in pb-28 pt-16 sm:pt-20">
      
      {/* Top Sticky Navigation Bar */}
      <div className="back-navigation-toolbar sticky top-14 sm:top-[72px] z-30 bg-white/90 backdrop-blur-xl border-b border-gray-100 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-3 sm:gap-4">
          
          {/* Back button & Breadcrumb */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={onBack}
              className="inline-flex items-center gap-1.5 text-gray-700 hover:text-rose-600 font-bold text-xs sm:text-sm transition-all py-1.5 px-3 rounded-full hover:bg-rose-50/80 border border-gray-200/80 hover:border-rose-200 cursor-pointer shadow-2xs active:scale-95"
              aria-label="Back to home"
            >
              <ArrowLeft className="w-4 h-4 stroke-[2.5]" />
              <span>Back</span>
            </button>
            <div className="hidden xs:flex items-center gap-1.5 text-xs text-gray-400">
              <span className="hover:text-gray-600 transition-colors cursor-pointer" onClick={onBack}>Home</span>
              <ChevronRight className="w-3.5 h-3.5 text-gray-300" />
              <span className="font-extrabold text-gray-900">Eat Out & Save More</span>
            </div>
          </div>

          {/* Dineout Club Tag */}
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-full bg-rose-50/90 border border-rose-200 text-rose-700 text-xs font-black shadow-2xs whitespace-nowrap">
              <Percent className="w-3.5 h-3.5" />
              <span className="hidden xs:inline">Instant Discounts 25% - 50%</span>
              <span className="xs:hidden">25% - 50% Off</span>
            </span>
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 mt-3 sm:mt-5">

        {/* Alternative: Signature Dining Warm Radiant Showcase Banner */}
        <div className="relative rounded-3xl sm:rounded-[36px] overflow-hidden bg-gradient-to-r from-rose-600 via-red-500 to-amber-500 text-white p-6 sm:p-10 lg:p-12 shadow-xl border border-rose-400/30 mb-7">
          
          {/* Subtle Ambient Glow and Geometric Ring Accents */}
          <div className="absolute -top-24 -right-24 w-80 h-80 bg-white/10 rounded-full blur-2xl pointer-events-none" />
          <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-rose-900/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute top-1/2 right-1/4 w-96 h-96 border-[40px] border-white/5 rounded-full pointer-events-none" />

          {/* 2-Column Responsive Layout: Left Content, Right Visual Showcase */}
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            
            {/* Left Content (7 Cols) */}
            <div className="lg:col-span-7 space-y-4">
              
              {/* Top Badge */}
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md border border-white/25 text-white text-[11px] sm:text-xs font-black uppercase tracking-wider shadow-sm">
                  <Soup className="w-3.5 h-3.5 text-amber-200" />
                  <span>Dineout Club • Table Reservations & Dining Bill Discounts</span>
                </div>
              </div>

              {/* Title & Subtitle */}
              <div className="space-y-1.5">
                <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black font-display tracking-tight text-white drop-shadow-md leading-tight">
                  Eat Out & Save More — Premier Lounges & Menus
                </h1>
                <p className="text-xs sm:text-sm md:text-base text-rose-50 font-medium leading-relaxed max-w-xl">
                  Reserve prime tables for free across top-rated rooftops, cafes, luxury buffets & fine dining. Unlock flat 25% to 50% instant discount on your dining bill.
                </p>
              </div>

              {/* Trust Indicators */}
              <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] sm:text-xs font-extrabold text-white">
                <span className="bg-white/15 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/20 flex items-center gap-1.5 shadow-2xs">
                  <Calendar className="w-3.5 h-3.5 text-amber-200" />
                  <span>Free Table Reservation</span>
                </span>
                <span className="bg-white/15 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/20 flex items-center gap-1.5 shadow-2xs">
                  <Percent className="w-3.5 h-3.5 text-amber-200" />
                  <span>Flat 25% - 50% Off Total Bill</span>
                </span>
                <span className="bg-white/15 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/20 flex items-center gap-1.5 shadow-2xs">
                  <Star className="w-3.5 h-3.5 text-amber-200 fill-amber-200" />
                  <span>Curated Dining Lounges</span>
                </span>
                <span className="bg-white/15 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/20 flex items-center gap-1.5 shadow-2xs">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
                  <span>Instant SMS Confirmation</span>
                </span>
              </div>

              {/* Prominent High-Contrast Search Bar */}
              <div className="pt-2">
                <div className="relative group max-w-xl">
                  <Search className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none group-focus-within:text-rose-500 transition-colors" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search dining lounges, rooftops, buffets, Italian, or chef dishes..."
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
              <div className="relative w-full max-w-sm">
                
                {/* Main Visual Dish Card */}
                <div className="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-white/40 transform hover:scale-102 transition-transform duration-300 aspect-[4/3] bg-white/20">
                  <img
                    src={localImages.dineSkyline}
                    alt="Featured Dineout Lounge"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = localImages.dineSeafood;
                    }}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  
                  {/* Floating Overlay Badge on Lounge */}
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white">
                    <div>
                      <span className="text-[10px] font-black uppercase tracking-wider text-amber-300 block">
                        Rooftop Lounge Pick
                      </span>
                      <h4 className="font-black text-sm drop-shadow-md">Skyline Terrace Lounge</h4>
                    </div>
                    <span className="bg-rose-600 px-2.5 py-1 rounded-xl text-xs font-black shadow-md">
                      Flat 50% OFF
                    </span>
                  </div>
                </div>

                {/* Floating Micro Badge: Free Booking */}
                <div className="absolute -top-3 -right-3 bg-white/95 backdrop-blur-md text-gray-900 rounded-2xl px-3 py-1.5 shadow-xl border border-white flex items-center gap-2 animate-bounce-subtle">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                  <span className="text-xs font-black text-gray-900">Free Reservation</span>
                </div>

                {/* Floating Micro Badge: Rating */}
                <div className="absolute -bottom-3 -left-3 bg-white/95 backdrop-blur-md text-gray-900 rounded-2xl px-3.5 py-1.5 shadow-xl border border-white flex items-center gap-1.5">
                  <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                  <span className="text-xs font-black text-gray-900">4.8 (2.8k+ Diners)</span>
                </div>

              </div>
            </div>

          </div>
        </div>

        {/* Elegant Toolbar: Segmented Tabs & Filters */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
          
          {/* Segmented Control Tabs */}
          <div className="inline-flex p-1.5 bg-gray-100/90 rounded-2xl border border-gray-200/70 shadow-xs self-start max-w-full overflow-x-auto scrollbar-none">
            <button
              onClick={() => setActiveTab('all')}
              className={`px-4 sm:px-5 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
                activeTab === 'all'
                  ? 'bg-white text-rose-600 shadow-sm scale-[1.01]'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              All Dining Hubs & Dishes ({filteredPlaces.length + filteredDishes.length})
            </button>
            <button
              onClick={() => setActiveTab('restaurants')}
              className={`px-4 sm:px-5 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
                activeTab === 'restaurants'
                  ? 'bg-white text-rose-600 shadow-sm scale-[1.01]'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Dining Places Only ({filteredPlaces.length})
            </button>
            <button
              onClick={() => setActiveTab('dishes')}
              className={`px-4 sm:px-5 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
                activeTab === 'dishes'
                  ? 'bg-white text-rose-600 shadow-sm scale-[1.01]'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Signature Dishes ({filteredDishes.length})
            </button>
          </div>
        </div>

        {/* Refined Filter Pills Strip */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none mb-8">
          <button
            onClick={() => setActiveFilter('all')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-extrabold border transition-all cursor-pointer shrink-0 shadow-2xs active:scale-95 ${
              activeFilter === 'all'
                ? 'bg-rose-600 text-white border-rose-600 shadow-sm'
                : 'bg-white text-gray-700 border-gray-200 hover:bg-rose-50/70'
            }`}
          >
            <span>All Deals</span>
          </button>

          <button
            onClick={() => setActiveFilter('50off')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-extrabold border transition-all cursor-pointer shrink-0 shadow-2xs active:scale-95 ${
              activeFilter === '50off'
                ? 'bg-rose-600 text-white border-rose-600 shadow-sm'
                : 'bg-white text-rose-700 border-rose-200 hover:bg-rose-50/70'
            }`}
          >
            <Percent className="w-3.5 h-3.5" />
            <span>Flat 50% Off Total Bill</span>
          </button>

          <button
            onClick={() => setActiveFilter('rooftop')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-extrabold border transition-all cursor-pointer shrink-0 shadow-2xs active:scale-95 ${
              activeFilter === 'rooftop'
                ? 'bg-rose-600 text-white border-rose-600 shadow-sm'
                : 'bg-white text-purple-700 border-purple-200 hover:bg-purple-50/70'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Rooftop & Lounges</span>
          </button>

          <button
            onClick={() => setActiveFilter('buffet')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-extrabold border transition-all cursor-pointer shrink-0 shadow-2xs active:scale-95 ${
              activeFilter === 'buffet'
                ? 'bg-rose-600 text-white border-rose-600 shadow-sm'
                : 'bg-white text-amber-800 border-amber-200 hover:bg-amber-50/70'
            }`}
          >
            <Soup className="w-3.5 h-3.5" />
            <span>Buffet & 1+1 Deals</span>
          </button>

          <button
            onClick={() => setActiveFilter('cocktails')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-extrabold border transition-all cursor-pointer shrink-0 shadow-2xs active:scale-95 ${
              activeFilter === 'cocktails'
                ? 'bg-rose-600 text-white border-rose-600 shadow-sm'
                : 'bg-white text-blue-800 border-blue-200 hover:bg-blue-50/70'
            }`}
          >
            <Utensils className="w-3.5 h-3.5" />
            <span>Craft Beers & Cocktails</span>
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

        {/* SECTION 1: ALL DINING HUBS (Shown in 'all' or 'restaurants' tab) */}
        {(activeTab === 'all' || activeTab === 'restaurants') && (
          <div className="mb-14">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl sm:text-2xl font-black text-gray-900 font-display tracking-tight flex items-center gap-2">
                  <Soup className="w-5 h-5 text-rose-500" />
                  <span>All Dineout Places with Guaranteed Savings</span>
                  <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-700">
                    {filteredPlaces.length} places
                  </span>
                </h2>
                <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                  Select any restaurant to reserve prime tables for free and unlock guaranteed discounts
                </p>
              </div>
            </div>

            {filteredPlaces.length === 0 ? (
              <div className="p-10 text-center bg-white rounded-3xl border border-gray-100 shadow-sm text-gray-500">
                <Soup className="w-10 h-10 text-gray-300 mx-auto mb-2.5" />
                <p className="font-extrabold text-gray-800 text-base">No dining places match your search</p>
                <button
                  onClick={() => {
                    setActiveFilter('all');
                    setSearchQuery('');
                  }}
                  className="mt-3 text-xs font-black text-rose-600 hover:underline cursor-pointer"
                >
                  Reset filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
                {filteredPlaces.map((place) => (
                  <div
                    key={place.id}
                    onClick={() => handleSelectPlace(place)}
                    className="bg-white rounded-3xl overflow-hidden border border-gray-100 shadow-card hover:shadow-card-hover transition-all duration-300 flex flex-col justify-between group cursor-pointer hover:-translate-y-1"
                  >
                    <div>
                      {/* Image Banner */}
                      <div className="relative aspect-[16/10] w-full overflow-hidden bg-gray-100">
                        <img
                          src={place.image || localImages.dineSeafood}
                          alt={place.name}
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = localImages.dineSeafood;
                          }}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          loading="lazy"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                        {/* Rating pill */}
                        <div className="absolute top-3 right-3 flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-xs text-gray-900 text-xs font-black shadow-md">
                          <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                          <span>{place.rating}</span>
                        </div>

                        {/* Discount Banner on Bottom */}
                        <div className="absolute bottom-3 left-3 right-3">
                          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-gradient-to-r from-[#0A2540] to-[#1E3A8A] text-white text-xs font-black uppercase tracking-wider shadow-md">
                            <Tag className="w-3.5 h-3.5" />
                            <span>{place.offer}</span>
                          </div>
                        </div>
                      </div>

                      {/* Info Body */}
                      <div className="p-5">
                        <h3 className="text-lg sm:text-xl font-black text-gray-900 font-display group-hover:text-rose-600 transition-colors truncate">
                          {place.name}
                        </h3>

                        {/* Cuisine */}
                        <p className="text-xs text-gray-500 truncate mt-1">
                          {place.cuisine}
                        </p>

                        {/* Location & Price */}
                        <div className="flex items-center justify-between mt-3.5 text-xs font-semibold text-gray-600 border-t border-gray-100 pt-3">
                          <div className="flex items-center gap-1 truncate max-w-[55%]">
                            <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                            <span className="truncate">{place.location}</span>
                          </div>
                          <span className="text-gray-400">•</span>
                          <span className="font-bold text-gray-800 shrink-0">{place.priceForTwo}</span>
                        </div>

                        {/* Tags */}
                        {place.tags && (
                          <div className="flex items-center gap-1.5 flex-wrap mt-3.5">
                            {place.tags.map((tag, idx) => (
                              <span
                                key={idx}
                                className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-gray-100 text-gray-600"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Footer Action */}
                    <div className="p-5 pt-0">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectPlace(place);
                        }}
                        className="w-full py-3 rounded-2xl bg-gradient-to-r from-[#0A2540] to-[#1E3A8A] hover:from-[#061830] hover:to-[#172554] text-white font-extrabold text-xs sm:text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
                      >
                        <Calendar className="w-4 h-4" />
                        <span>View Details & Book Free</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* SECTION 2: SIGNATURE DINING DISHES & CHEF MENUS (Shown in 'all' or 'dishes' tab) */}
        {(activeTab === 'all' || activeTab === 'dishes') && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl sm:text-2xl font-black text-gray-900 font-display tracking-tight flex items-center gap-2">
                  <Utensils className="w-5 h-5 text-rose-500" />
                  <span>Curated Dining Dishes & Chef Specialties</span>
                  <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-700">
                    {filteredDishes.length} dishes
                  </span>
                </h2>
                <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                  Taste high-end culinary masterpieces prepared by master chefs at partner restaurants
                </p>
              </div>
            </div>

            {filteredDishes.length === 0 ? (
              <div className="p-10 text-center bg-white rounded-3xl border border-gray-100 shadow-sm text-gray-500">
                <Utensils className="w-10 h-10 text-gray-300 mx-auto mb-2.5" />
                <p className="font-extrabold text-gray-800 text-base">No dishes match your filters</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
                {filteredDishes.map((dish) => (
                  <div
                    key={dish.id}
                    onClick={() => handleDishBooking(dish)}
                    className="bg-white rounded-3xl p-4 border border-gray-100 shadow-card hover:shadow-card-hover transition-all duration-300 flex flex-col justify-between group cursor-pointer hover:-translate-y-1"
                  >
                    <div>
                      {/* Image */}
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
                        {/* Veg badge */}
                        <div className="absolute top-2.5 left-2.5 bg-white/95 backdrop-blur-xs p-1 rounded-md shadow-xs">
                          <span
                            className={`w-3 h-3 rounded-full block border ${
                              dish.isVeg ? 'bg-emerald-500 border-emerald-600' : 'bg-red-500 border-red-600'
                            }`}
                          />
                        </div>

                        {/* Cuisine badge */}
                        <span className="absolute bottom-2.5 left-2.5 text-[10px] font-black px-2.5 py-0.5 rounded-lg bg-black/60 text-white backdrop-blur-xs">
                          {dish.cuisine}
                        </span>

                        {/* Rating */}
                        <div className="absolute top-2.5 right-2.5 bg-white/95 backdrop-blur-xs px-2 py-0.5 rounded-lg shadow-xs flex items-center gap-1 text-[11px] font-black text-gray-900">
                          <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                          <span>{dish.rating}</span>
                        </div>
                      </div>

                      {/* Restaurant badge */}
                      <span className="text-[11px] font-extrabold text-rose-600 block mb-0.5">
                        📍 {dish.restaurantName}
                      </span>

                      {/* Dish name */}
                      <h3 className="font-extrabold text-base text-gray-900 group-hover:text-rose-600 transition-colors line-clamp-1">
                        {dish.name}
                      </h3>

                      {/* Description */}
                      <p className="text-xs text-gray-500 line-clamp-2 mt-1 leading-relaxed">
                        {dish.description}
                      </p>
                    </div>

                    {/* Bottom Bar */}
                    <div className="mt-4 pt-3.5 border-t border-gray-100 flex items-center justify-between gap-2">
                      <div className="flex flex-col">
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Price</span>
                        <span className="text-base sm:text-lg font-black text-gray-900 font-display">
                          {dish.price}
                        </span>
                      </div>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDishBooking(dish);
                        }}
                        className="px-4 py-2 rounded-2xl bg-rose-50 hover:bg-rose-500 text-rose-600 hover:text-white font-extrabold text-xs border border-rose-200 hover:border-rose-500 transition-all cursor-pointer active:scale-95 flex items-center gap-1.5"
                      >
                        <Calendar className="w-3.5 h-3.5" />
                        <span>Reserve Table</span>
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

export default AllDineoutPage;
