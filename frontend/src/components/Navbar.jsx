import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  MapPin,
  ChevronDown,
  ShoppingCart,
  User,
  Sparkles,
  Menu,
  X,
  Home,
  Info,
  Utensils,
  Soup,
  Percent,
  ChevronRight,
  LogOut,
  Wallet
} from 'lucide-react';
import Logo from './Logo';

export const Navbar = ({
  activeTab,
  setActiveTab,
  selectedLocation,
  onOpenLocationModal,
  onOpenAuthModal,
  user,
  cartCount,
  cartTotal,
  onOpenCart,
  isSolid = false,
  walletBalance = 200,
  onOpenWallet,
  onOpenDeliveryPartnerPortal,
  onOpenAdminPanel
}) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 30);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Prevent background scroll when mobile menu is open & listen for ESC
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsMobileMenuOpen(false);
      }
    };

    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMobileMenuOpen]);

  const navLinks = [
    { id: 'home', label: 'Home', shortLabel: 'Home', icon: Home },
    { id: 'about', label: 'About Us', shortLabel: 'About', icon: Info },
    { id: 'food', label: 'Food Delivery', shortLabel: 'Food', icon: Utensils },
    { id: 'dineout', label: 'Dineout', shortLabel: 'Dineout', icon: Soup },
    { id: 'offers', label: 'Offers', shortLabel: 'Offers', icon: Sparkles, badge: 'HOT' },
  ];

  const handleNavClick = (tabId) => {
    setActiveTab(tabId);
    setIsMobileMenuOpen(false);
  };

  const handleLocationClick = () => {
    setIsMobileMenuOpen(false);
    onOpenLocationModal();
  };

  const handleAuthClick = (mode = 'login') => {
    setIsMobileMenuOpen(false);
    onOpenAuthModal(mode);
  };

  const handleCartClick = () => {
    setIsMobileMenuOpen(false);
    onOpenCart();
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 w-full ${
          isScrolled || isSolid
            ? 'bg-[#0A2540]/95 backdrop-blur-md shadow-xl py-2.5 sm:py-3 border-b border-[#1D4ED8]/30'
            : 'bg-gradient-to-b from-[#0A2540]/85 via-[#1E3A8A]/45 to-transparent py-3 sm:py-5'
        }`}
      >
        <div className="max-w-7xl mx-auto px-2 xs:px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-1.5 sm:gap-2 lg:gap-3">
            
            {/* Left: Brand Identity */}
            <div
              className="flex items-center gap-1.5 xs:gap-2 sm:gap-3 cursor-pointer group shrink-0 min-w-0"
              onClick={() => handleNavClick('home')}
            >
              <Logo size="md" className="group-hover:scale-105 transition-transform shrink-0" />
              <div className="flex flex-col min-w-0">
                <span className="text-lg xs:text-xl sm:text-2xl font-black tracking-tight text-white font-display flex items-center gap-1 lowercase">
                  oxro
                  <span className="inline-block w-2 h-2 rounded-full bg-brand-orange animate-ping" />
                </span>
              </div>
            </div>

            {/* Center: Desktop Navigation Links */}
            <nav className="hidden md:flex items-center gap-3 lg:gap-7 xl:gap-8">
              {navLinks.map((link) => {
                const isActive = activeTab === link.id;
                return (
                  <button
                    key={link.id}
                    onClick={() => handleNavClick(link.id)}
                    className={`relative whitespace-nowrap text-[13px] lg:text-[15px] font-semibold transition-all duration-200 flex items-center gap-1.5 py-1 ${
                      isActive
                        ? 'text-white font-bold'
                        : 'text-white/80 hover:text-white'
                    }`}
                  >
                    <span>{link.shortLabel}</span>
                    {link.badge && (
                      <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded-full bg-amber-400 text-black">
                        {link.badge}
                      </span>
                    )}
                    {isActive && (
                      <span className="absolute bottom-[-6px] left-0 right-0 h-[3px] bg-white rounded-full shadow-sm" />
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Right: Location, Cart, Auth & Hamburger (Mobile) */}
            <div className="flex items-center gap-1 xs:gap-1.5 sm:gap-3 shrink-0">
              
              {/* Mobile Compact Location Selector (xs & sm) */}
              <button
                onClick={onOpenLocationModal}
                className="flex sm:hidden items-center gap-1 px-1.5 xs:px-2 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/15 transition max-w-[70px] 2xs:max-w-[90px] xs:max-w-[130px] active:scale-95 text-left shrink-0"
                title="Change delivery location"
                aria-label="Change delivery location"
              >
                <MapPin className="w-3.5 h-3.5 text-brand-orange shrink-0 animate-pulse" />
                <span className="text-[10px] xs:text-[11px] font-bold truncate">
                  {selectedLocation?.split(',')[0] || 'Location'}
                </span>
                <ChevronDown className="w-3 h-3 text-white/70 shrink-0" />
              </button>

              {/* Location selector (Desktop & Tablet) */}
              <button
                onClick={onOpenLocationModal}
                className="hidden sm:flex items-center gap-2.5 text-white text-left px-3 py-1.5 rounded-2xl hover:bg-white/10 transition-all border border-transparent hover:border-white/15 group cursor-pointer"
                title="Update Delivery Location"
                aria-label="Update Delivery Location"
              >
                <div className="w-8 h-8 rounded-xl bg-white/15 group-hover:bg-brand-orange text-brand-orange group-hover:text-white flex items-center justify-center transition-colors shrink-0">
                  <MapPin className="w-4 h-4 stroke-[2.5]" />
                </div>
                <div className="flex flex-col min-w-0 md:hidden lg:flex">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-white/70 group-hover:text-amber-300 transition-colors">
                      Delivering to
                    </span>
                    <span className="hidden lg:inline text-[9px] font-bold px-1 py-0.2 rounded bg-white/15 text-white/90 group-hover:bg-brand-orange group-hover:text-white transition-colors">
                      Update
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-xs sm:text-sm font-bold text-white max-w-[120px] md:max-w-[90px] lg:max-w-[200px] truncate leading-tight">
                      {selectedLocation || 'Select Location'}
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 text-white/70 group-hover:translate-y-0.5 transition-transform shrink-0" />
                  </div>
                </div>
              </button>

              {/* OXRO Wallet Button */}
              <button
                type="button"
                onClick={onOpenWallet}
                className="flex items-center justify-center w-8 h-8 xs:w-9 xs:h-9 sm:w-10 sm:h-10 rounded-full bg-white/15 hover:bg-white/25 text-white border border-white/20 transition-all active:scale-95 shadow-xs cursor-pointer shrink-0"
                title={`OXRO Wallet (₹${walletBalance})`}
                aria-label="View OXRO Wallet"
              >
                <Wallet className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-300" />
              </button>

              {/* Cart Button */}
              <button
                onClick={onOpenCart}
                className="relative flex items-center justify-center gap-1 px-2 xs:px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-full bg-white/15 hover:bg-white/25 text-white border border-white/20 transition-all active:scale-95 h-8 xs:h-9 sm:h-10 shrink-0"
                aria-label="View Shopping Cart"
              >
                <ShoppingCart className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" />
                {cartCount > 0 && (
                  <span className="text-[10px] sm:text-xs font-black bg-brand-orange text-white px-1.5 sm:px-2 py-0.2 sm:py-0.5 rounded-full shadow-sm min-w-[16px] sm:min-w-[18px] text-center">
                    {cartCount}
                  </span>
                )}
              </button>

              {/* Desktop Sign In / Profile */}
              <div className="hidden md:flex items-center">
                {user ? (
                  <Link
                    to="/account"
                    className="flex items-center gap-2 cursor-pointer bg-white text-brand-orange px-4 py-2 rounded-full font-bold text-sm shadow-md hover:bg-gray-100 transition active:scale-95"
                    aria-label="Open my account"
                  >
                    <User className="w-4 h-4" />
                    <span className="max-w-[100px] truncate">{(user.name || 'Account').split(' ')[0]}</span>
                  </Link>
                ) : (
                  <Link
                    to="/account"
                    className="px-4 lg:px-5 py-2 rounded-full font-bold text-sm text-white bg-transparent border-2 border-white/80 hover:bg-white hover:text-brand-orange transition-all duration-200 shadow-sm active:scale-95 cursor-pointer"
                  >
                    Sign In
                  </Link>
                )}
              </div>

              {/* Mobile Hamburger Toggle Button (md:hidden) */}
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="md:hidden flex items-center justify-center w-8 h-8 xs:w-9 xs:h-9 sm:w-10 sm:h-10 rounded-full bg-white/15 hover:bg-white/25 active:bg-white/30 text-white border border-white/20 transition-all focus:outline-none shrink-0"
                aria-label={isMobileMenuOpen ? 'Close Navigation Menu' : 'Open Navigation Menu'}
                aria-expanded={isMobileMenuOpen}
              >
                {isMobileMenuOpen ? (
                  <X className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                ) : (
                  <Menu className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                )}
              </button>

            </div>

          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer & Backdrop */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex justify-end">
          {/* Backdrop overlay */}
          <div
            onClick={() => setIsMobileMenuOpen(false)}
            className="fixed inset-0 bg-black/65 backdrop-blur-sm transition-opacity animate-fade-in-fast"
            aria-hidden="true"
          />

          {/* Drawer container */}
          <div
            className="relative w-[85vw] max-w-[340px] h-full bg-[#0A2540] text-white z-50 flex flex-col justify-between shadow-2xl border-l border-[#1D4ED8]/25 overflow-y-auto animate-drawer-right"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation"
          >
            {/* Drawer Header */}
            <div className="p-4 sm:p-5 border-b border-[#1D4ED8]/20 flex items-center justify-between bg-[#061830]">
              <div
                className="flex items-center gap-2.5 cursor-pointer"
                onClick={() => handleNavClick('home')}
              >
                <Logo size="sm" />
                <span className="text-xl font-black lowercase tracking-tight font-display text-white">
                  oxro
                </span>
                <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-brand-orange text-white">
                  Express
                </span>
              </div>

              <button
                onClick={() => setIsMobileMenuOpen(false)}
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition active:scale-95"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Drawer Body Content */}
            <div className="p-4 sm:p-5 flex-1 space-y-5 overflow-y-auto">
              
              {/* User / Authentication Card */}
              {user ? (
                <Link
                  to="/account"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-3.5 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-between cursor-pointer hover:bg-white/15 transition active:scale-98"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-brand-orange to-amber-500 text-white font-black text-sm flex items-center justify-center shadow-md">
                      {(user.name || 'U').charAt(0)}
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-white truncate max-w-[140px]">{user.name}</h4>
                      <p className="text-[11px] text-amber-300 font-semibold">★ oxro VIP Member</p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-white/60" />
                </Link>
              ) : (
                <div className="p-3.5 rounded-2xl bg-gradient-to-r from-[#1E3A8A] to-[#0A2540] shadow-lg text-white">
                  <div className="flex items-center gap-2.5 mb-2">
                    <User className="w-5 h-5 text-white" />
                    <span className="font-bold text-sm">Welcome to oxro</span>
                  </div>
                  <p className="text-xs text-white/90 mb-3">
                    Sign in to track orders, save favorites & unlock 50% discounts!
                  </p>
                  <Link
                    to="/account"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="w-full py-2.5 rounded-xl bg-white text-brand-orange font-black text-xs shadow hover:bg-gray-100 transition active:scale-95 text-center block cursor-pointer"
                  >
                    Sign In
                  </Link>
                </div>
              )}

              {/* Delivery Location Card on Mobile */}
              <div
                onClick={handleLocationClick}
                className="p-3.5 rounded-2xl bg-white/5 border border-white/10 cursor-pointer hover:bg-white/10 transition group"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] font-extrabold text-amber-300 uppercase tracking-wider block">
                    Delivering to
                  </span>
                  <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-brand-orange text-white">
                    Update Location
                  </span>
                </div>
                <div className="flex items-center gap-2.5 mt-1.5">
                  <div className="w-8 h-8 rounded-xl bg-white/10 text-brand-orange flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4 stroke-[2.5]" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="text-xs font-bold text-white block truncate">
                      {selectedLocation || 'Select Delivery Location'}
                    </span>
                    <span className="text-[10px] text-white/60 block truncate">
                      Tap to detect GPS or pick on interactive map
                    </span>
                  </div>
                </div>
              </div>

              {/* Mobile Wallet Card */}
              <div
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  if (onOpenWallet) onOpenWallet();
                }}
                className="p-3.5 rounded-2xl bg-gradient-to-r from-blue-900/20 to-amber-500/20 border border-blue-700/30 cursor-pointer hover:bg-blue-900/30 transition flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#1E3A8A] text-white flex items-center justify-center font-bold shadow-xs">
                    <Wallet className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-amber-300 block">OXRO Smart Wallet</span>
                    <span className="text-sm font-black text-white font-display">₹{walletBalance}</span>
                  </div>
                </div>
                <span className="text-xs font-bold text-amber-300">View &rarr;</span>
              </div>

              {/* Navigation Links List */}
              <div className="space-y-1.5 pt-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-white/50 px-2 block mb-2">
                  Navigation
                </span>
                {navLinks.map((link) => {
                  const Icon = link.icon;
                  const isActive = activeTab === link.id;
                  return (
                    <button
                      key={link.id}
                      onClick={() => handleNavClick(link.id)}
                      className={`w-full flex items-center justify-between p-3 rounded-2xl font-bold text-sm transition-all active:scale-98 ${
                        isActive
                          ? 'bg-brand-orange text-white shadow-md'
                          : 'text-white/85 hover:text-white hover:bg-white/10'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className="w-4 h-4" />
                        <span>{link.label}</span>
                      </div>
                      {link.badge && (
                        <span className="text-[10px] uppercase font-black px-2 py-0.5 rounded-full bg-amber-400 text-black">
                          {link.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Cart Drawer Trigger inside Mobile Menu */}
              {cartCount > 0 && (
                <div className="pt-2">
                  <button
                    onClick={handleCartClick}
                    className="w-full p-3.5 rounded-2xl bg-white/10 border border-white/20 hover:bg-white/20 transition flex items-center justify-between"
                  >
                    <div className="flex items-center gap-2.5">
                      <ShoppingCart className="w-4 h-4 text-brand-orange" />
                      <span className="text-xs font-bold text-white">Cart ({cartCount} items)</span>
                    </div>
                    <span className="text-xs font-black text-amber-300">
                      View Cart & Pay →
                    </span>
                  </button>
                </div>
              )}

            </div>

            {/* Drawer Footer */}
            <div className="p-4 border-t border-[#1D4ED8]/20 bg-[#061830] text-center text-[11px] text-white/60">
              <p>oxro Food Delivery & Dining</p>
              <p className="mt-0.5 text-white/40">Always Fast • Always Hot • 2026</p>
            </div>

          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;
