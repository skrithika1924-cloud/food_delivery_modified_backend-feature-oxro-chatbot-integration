import React, { useState, useEffect, useRef } from "react";
import Navbar from "./components/Navbar";
import HeroSection from "./components/HeroSection";
import CategoryBar from "./components/CategoryBar";
import RestaurantGrid from "./components/RestaurantGrid";
import DineoutSection from "./components/DineoutSection";
import AppDownloadSection from "./components/AppDownloadSection";
import CartDrawer from "./components/CartDrawer";
import MenuModal from "./components/MenuModal";
import LocationModal from "./components/LocationModal";
import AuthModal from "./components/AuthModal";
import SignupPage from "./components/SignupPage";
import OrderTracker from "./components/OrderTracker";
import CheckoutModal from "./components/CheckoutModal";
import NotFoundPage from "./components/NotFoundPage";
import Footer from "./components/Footer";
import {
  getStoredUser,
  clearAuthSession,
  fetchCurrentUser,
} from "./utils/authService";
import { RESTAURANTS } from "./data/mockData";
import { ALL_30_CATEGORIES } from "./data/categoriesData";
import FoodCategoryPage from "./components/FoodCategoryPage";
import RestaurantDetailPage from "./components/RestaurantDetailPage";
import DineoutDetailPage from "./components/DineoutDetailPage";
import AllDeliveryPage from "./components/AllDeliveryPage";
import AllDineoutPage from "./components/AllDineoutPage";
import HotOffersPage from "./components/HotOffersPage";
import TermsPage from "./components/TermsPage";
import AllCategoriesModal from "./components/AllCategoriesModal";
import FoodBackgroundAnimation from "./components/FoodBackgroundAnimation";
import { Sparkles, CheckCircle2 } from "lucide-react";
import {
  getStoredLocation,
  persistSelectedLocation,
} from "./utils/locationService";
import { API_BASE_URL } from "./utils/apiConfig";
import WalletPage from "./components/WalletPage";
import WalletModal from "./components/WalletModal";
import AdminSmartChangePanel from "./components/AdminSmartChangePanel";
import DeliveryPartnerPortal from "./components/DeliveryPartnerPortal";
import { getWalletBalance } from "./utils/walletService";
import AIChatbot from "./components/AIChatbot";
import { getWishlistItemKey } from "./utils/wishlist";
import InfoPage from "./components/InfoPage";
import {
  routeFromPath,
  pathFromView,
  stateFromRoute,
  normalizePath,
} from "./routes";

/**
 * Resolved once at module load from the URL the visitor actually landed on.
 * Legacy hash deep-links (#404, #terms) are honoured so existing shared links
 * keep working after the move to real paths.
 */
const INITIAL_ROUTE = (() => {
  if (typeof window === "undefined") return routeFromPath("/");
  const hash = window.location.hash || "";
  if (hash === "#404") return routeFromPath("/404");
  if (hash.startsWith("#terms")) return routeFromPath("/terms");
  return routeFromPath(window.location.pathname);
})();

const INITIAL_VIEW = stateFromRoute(INITIAL_ROUTE);

export function App() {
  // Navigation & View state
  const [activeTab, setActiveTab] = useState(INITIAL_VIEW.activeTab);
  const [activeService, setActiveService] = useState("food");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [locationDetails, setLocationDetails] = useState(() =>
    getStoredLocation(),
  );
  const [selectedLocation, setSelectedLocation] = useState(
    () => getStoredLocation().name,
  );

  // Dynamic Location-based Restaurants state
  const [restaurants, setRestaurants] = useState(() => RESTAURANTS);
  const [isRestaurantsLoading, setIsRestaurantsLoading] = useState(false);
  const [wishlist, setWishlist] = useState(() => {
    try {
      const savedWishlist = JSON.parse(
        window.localStorage.getItem("oxro-wishlist") || "[]",
      );
      return Array.isArray(savedWishlist) ? savedWishlist : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    window.localStorage.setItem("oxro-wishlist", JSON.stringify(wishlist));
  }, [wishlist]);

  const toggleWishlist = (restaurant) => {
    const itemKey = getWishlistItemKey(restaurant);
    setWishlist((currentWishlist) =>
      currentWishlist.some(
        (savedItem) => getWishlistItemKey(savedItem) === itemKey,
      )
        ? currentWishlist.filter(
            (savedItem) => getWishlistItemKey(savedItem) !== itemKey,
          )
        : [...currentWishlist, restaurant],
    );
  };

  // Dedicated detail pages state
  const [selectedFoodCategory, setSelectedFoodCategory] = useState(null);
  const [selectedDineoutRestaurant, setSelectedDineoutRestaurant] =
    useState(null);
  const [viewAllSection, setViewAllSection] = useState(
    INITIAL_VIEW.viewAllSection,
  ); // 'delivery' | 'dineout' | 'offers' | null
  const [isAllCategoriesOpen, setIsAllCategoriesOpen] = useState(
    INITIAL_VIEW.isAllCategoriesOpen,
  );

  // Modals & Auth state
  const [user, setUser] = useState(() => getStoredUser());
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [cartViewRequest, setCartViewRequest] = useState({ mode: "cart", key: 0 });
  const [theme, setTheme] = useState(() =>
    window.localStorage.getItem("oxro-theme") === "dark" ? "dark" : "light",
  );
  const [aiChatOpenRequest, setAiChatOpenRequest] = useState(0);
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState("login"); // 'login' | 'signup'
  const [isSignupPageOpen, setIsSignupPageOpen] = useState(false);
  const [selectedMenuRestaurant, setSelectedMenuRestaurant] = useState(null);
  const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);
  const [checkoutData, setCheckoutData] = useState(null);
  const [isNotFoundPageOpen, setIsNotFoundPageOpen] = useState(
    INITIAL_VIEW.isNotFoundPageOpen,
  );
  const [infoPage, setInfoPage] = useState(INITIAL_VIEW.infoPage);
  const [isTermsPageOpen, setIsTermsPageOpen] = useState(
    INITIAL_VIEW.isTermsPageOpen,
  );
  const [termsInitialSection, setTermsInitialSection] = useState(
    INITIAL_VIEW.termsInitialSection,
  );

  // About / Foundation modals. These used to live inside Footer, which meant
  // their URLs could not be deep-linked or restored on reload - state is
  // lifted here so /about and /foundation behave like real routes.
  const [isAboutModalOpen, setIsAboutModalOpen] = useState(
    INITIAL_VIEW.isAboutModalOpen,
  );
  const [isFoundationModalOpen, setIsFoundationModalOpen] = useState(
    INITIAL_VIEW.isFoundationModalOpen,
  );

  useEffect(() => {
    document.documentElement.classList.toggle("dark-theme", theme === "dark");
    window.localStorage.setItem("oxro-theme", theme);
  }, [theme]);

  // Digital Wallet & Admin Modals State
  const [isWalletModalOpen, setIsWalletModalOpen] = useState(false);
  const [isAdminPanelOpen, setIsAdminPanelOpen] = useState(false);
  const [isDeliveryPartnerPortalOpen, setIsDeliveryPartnerPortalOpen] =
    useState(false);
  const [walletBalance, setWalletBalance] = useState(0);

  // ---------------------------------------------------------------------------
  // Routing: URL -> state
  // ---------------------------------------------------------------------------
  // Applies a pathname to the view state. `stateFromRoute` always returns a
  // full patch, so navigating can never leave a stale modal or detail view
  // behind on screen.
  const applyRoute = (route) => {
    const next = stateFromRoute(route);
    setIsNotFoundPageOpen(next.isNotFoundPageOpen);
    setInfoPage(next.infoPage);
    setIsTermsPageOpen(next.isTermsPageOpen);
    setTermsInitialSection(next.termsInitialSection);
    setIsAboutModalOpen(next.isAboutModalOpen);
    setIsFoundationModalOpen(next.isFoundationModalOpen);
    setIsAllCategoriesOpen(next.isAllCategoriesOpen);
    setIsSignupPageOpen(next.isSignupPageOpen);
    setSelectedFoodCategory(next.selectedFoodCategory);
    setSelectedMenuRestaurant(next.selectedMenuRestaurant);
    setSelectedDineoutRestaurant(next.selectedDineoutRestaurant);
    setViewAllSection(next.viewAllSection);
    setActiveTab(next.activeTab);
  };

  // Legacy hash deep-links (#404, #terms) that were shared before this change.
  useEffect(() => {
    const hash = window.location.hash || "";
    if (hash === "#404") applyRoute(routeFromPath("/404"));
    else if (hash.startsWith("#terms")) applyRoute(routeFromPath("/terms"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Browser back / forward.
  useEffect(() => {
    const handlePopState = () => {
      // A legacy hash deep-link may be the entry we are stepping back to.
      const hash = window.location.hash || "";
      if (hash === "#404") applyRoute(routeFromPath("/404"));
      else if (hash.startsWith("#terms")) applyRoute(routeFromPath("/terms"));
      else applyRoute(routeFromPath(window.location.pathname));
    };
    window.addEventListener("popstate", handlePopState);
    window.addEventListener("hashchange", handlePopState);
    return () => {
      window.removeEventListener("popstate", handlePopState);
      window.removeEventListener("hashchange", handlePopState);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---------------------------------------------------------------------------
  // Routing: state -> URL
  // ---------------------------------------------------------------------------
  // The view state stays the single source of truth; this mirrors it onto the
  // address bar. Because every setter change funnels through here, all
  // existing navigation call sites (Navbar, Footer, in-page buttons) pick up
  // correct URLs without being rewritten one by one.
  const routeSynced = useRef(false);
  useEffect(() => {
    const path = pathFromView({
      isNotFoundPageOpen,
      infoPage,
      isTermsPageOpen,
      termsInitialSection,
      isAboutModalOpen,
      isFoundationModalOpen,
      isAllCategoriesOpen,
      viewAllSection,
      activeTab,
    });
    const current = normalizePath(window.location.pathname);
    if (path === current) {
      routeSynced.current = true;
      return;
    }
    // First pass: leave the URL the visitor landed on untouched, then start
    // writing history entries from the next navigation onwards. The one
    // exception is a legacy hash deep-link (#terms, #404), which we quietly
    // rewrite to its canonical path so the address bar matches the screen.
    if (!routeSynced.current) {
      routeSynced.current = true;
      const hash = window.location.hash || "";
      if (hash === "#404" || hash.startsWith("#terms")) {
        window.history.replaceState(null, "", path);
      }
      return;
    }
    window.history.pushState(null, "", path);
  }, [
    isNotFoundPageOpen,
    infoPage,
    isTermsPageOpen,
    termsInitialSection,
    isAboutModalOpen,
    isFoundationModalOpen,
    isAllCategoriesOpen,
    viewAllSection,
    activeTab,
  ]);

  // Sync wallet balance in real-time
  useEffect(() => {
    const syncWallet = () => {
      getWalletBalance(user?.id || "user-demo-001").then((w) => {
        if (w) setWalletBalance(Number(w.balance) || 0);
      });
    };

    syncWallet();

    const handleWalletUpdated = (e) => {
      if (e.detail?.balance !== undefined) {
        setWalletBalance(Number(e.detail.balance) || 0);
      } else {
        syncWallet();
      }
    };

    window.addEventListener("oxro-wallet-updated", handleWalletUpdated);
    return () =>
      window.removeEventListener("oxro-wallet-updated", handleWalletUpdated);
  }, [user]);

  // Fetch restaurants dynamically based on location coordinates & name
  useEffect(() => {
    let isMounted = true;
    const fetchRestaurants = async () => {
      setIsRestaurantsLoading(true);
      const lat = locationDetails?.lat ?? 12.9784;
      const lng = locationDetails?.lng ?? 77.6408;
      const locStr = encodeURIComponent(selectedLocation || "");

      try {
        const res = await fetch(
          `${API_BASE_URL}/restaurants?lat=${lat}&lng=${lng}&location=${locStr}`,
          {
            headers: { Accept: "application/json" },
          },
        );
        if (res.ok) {
          const data = await res.json();
          if (isMounted && data.success && Array.isArray(data.restaurants)) {
            setRestaurants(data.restaurants);
            setIsRestaurantsLoading(false);
            return;
          }
        }
      } catch (err) {
        console.warn(
          "Backend restaurant fetch failed, calculating local serviceability:",
          err.message,
        );
      }

      // Local fallback calculation (Haversine distance & zone match)
      if (isMounted) {
        const q = (selectedLocation || "").toLowerCase();
        const calculated = RESTAURANTS.map((r) => {
          const rLat = r.lat || 12.9784;
          const rLng = r.lng || 77.6408;
          // Haversine distance in km
          const dLat = (rLat - lat) * (Math.PI / 180);
          const dLon = (rLng - lng) * (Math.PI / 180);
          const a =
            Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat * (Math.PI / 180)) *
              Math.cos(rLat * (Math.PI / 180)) *
              Math.sin(dLon / 2) *
              Math.sin(dLon / 2);
          const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
          const distKm = Math.round(6371 * c * 10) / 10;

          const radius = r.deliveryRadiusKm || 12;
          const matchesZone = (r.serviceableZones || []).some(
            (z) => q.includes(z) || z.includes(q),
          );
          const isServiceable = distKm <= radius || matchesZone;

          const estMin = Math.round(18 + distKm * 2.5);
          return {
            ...r,
            distance: `${distKm} km`,
            time: `${estMin}-${estMin + 5} mins`,
            deliveryFee: distKm <= 2 ? 0 : 25,
            isServiceable,
          };
        }).filter((r) => r.isServiceable);

        setRestaurants(calculated);
        setIsRestaurantsLoading(false);
      }
    };

    fetchRestaurants();

    return () => {
      isMounted = false;
    };
  }, [locationDetails?.lat, locationDetails?.lng, selectedLocation]);

  // Validate session with backend on startup
  useEffect(() => {
    fetchCurrentUser().then((remoteUser) => {
      setUser(remoteUser);
    });
  }, []);

  const handleOpenAuthModal = (modeArg) => {
    const validMode =
      typeof modeArg === "string" && modeArg === "signup" ? "signup" : "login";
    setAuthModalMode(validMode);
    setIsAuthModalOpen(true);
  };

  // Toast message
  const [toast, setToast] = useState(null);

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(null), 3000);
  };

  // Cart state
  const [cartItems, setCartItems] = useState([]);
  const [appliedCoupon, setAppliedCoupon] = useState(null);

  // Active tracking order
  const [activeOrder, setActiveOrder] = useState(null);

  // Cart operations
  const handleAddToCart = (item) => {
    setCartItems((prev) => {
      const existing = prev.find((ci) => ci.id === item.id);
      if (existing) {
        return prev.map((ci) =>
          ci.id === item.id ? { ...ci, quantity: ci.quantity + 1 } : ci,
        );
      }
      return [...prev, { ...item, quantity: 1 }];
    });
    showToast(`Added "${item.name}" to cart`);
  };

  const handleUpdateQuantity = (itemId, change) => {
    setCartItems((prev) =>
      prev
        .map((ci) => {
          if (ci.id === itemId) {
            const newQty = ci.quantity + change;
            return newQty > 0 ? { ...ci, quantity: newQty } : null;
          }
          return ci;
        })
        .filter(Boolean),
    );
  };

  const handleRemoveItem = (itemId) => {
    setCartItems((prev) => prev.filter((ci) => ci.id !== itemId));
  };

  const handleCheckoutSuccess = (orderData) => {
    setActiveOrder(orderData);
    setCartItems([]);
    setAppliedCoupon(null);
    setIsCartOpen(false);
    try {
      const existing = JSON.parse(
        localStorage.getItem("oxro_order_history") || "[]",
      );
      const updated = [
        orderData,
        ...existing.filter((o) => o?.orderId !== orderData?.orderId),
      ];
      localStorage.setItem("oxro_order_history", JSON.stringify(updated));
    } catch (e) {
      console.warn("Could not save to order history localStorage:", e);
    }
    showToast("🎉 Order placed successfully! Live tracker started.");
  };

  const handleProceedToCheckout = (data) => {
    setCheckoutData(data);
    setIsCartOpen(false);
    setIsCheckoutModalOpen(true);
  };

  const handleUpdateLocation = (newLocName, fullDetails = null) => {
    setSelectedLocation(newLocName);
    const details = fullDetails || { name: newLocName };
    setLocationDetails(details);
    persistSelectedLocation(details);
    setCheckoutData((current) =>
      current
        ? {
            ...current,
            deliveryAddress: details.formattedAddress || newLocName,
          }
        : current,
    );
    showToast(`📍 Delivery location set to ${newLocName}`);
  };

  const handleSelectService = (serviceId) => {
    setActiveService(serviceId);
    if (serviceId === "food") {
      // In-page jump: land on the home view first, because the section anchors
      // only exist there and any routed overlay (info/terms/404) must clear.
      applyRoute(routeFromPath("/"));
      const el = document.getElementById("food-section");
      if (el) el.scrollIntoView({ behavior: "smooth" });
    } else if (serviceId === "dineout") {
      applyRoute(routeFromPath("/"));
      const el = document.getElementById("dineout-section");
      if (el) el.scrollIntoView({ behavior: "smooth" });
    } else if (serviceId === "offers") {
      applyRoute(routeFromPath("/offers"));
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  const cartTotal = cartItems.reduce(
    (acc, item) => acc + item.price * item.quantity,
    0,
  );

  return (
    <div className="min-h-screen bg-white text-[#1E1E24] flex flex-col font-sans selection:bg-brand-orange selection:text-white relative w-full max-w-full overflow-x-hidden">
      {/* Navigation Bar */}
      {!isNotFoundPageOpen && (
        <Navbar
          activeTab={activeTab}
          setActiveTab={(tab) => {
            setActiveTab(tab);
            setIsTermsPageOpen(false);
            setSelectedFoodCategory(null);
            setSelectedDineoutRestaurant(null);
            if (tab === "home") {
              setViewAllSection(null);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }
            if (tab === "food") handleSelectService("food");
            if (tab === "dineout") handleSelectService("dineout");
            if (tab === "offers") handleSelectService("offers");
            if (tab === "wallet") {
              setViewAllSection(null);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }
          }}
          selectedLocation={selectedLocation}
          onOpenLocationModal={() => setIsLocationModalOpen(true)}
          onOpenAuthModal={handleOpenAuthModal}
          user={user}
          cartCount={cartCount}
          cartTotal={cartTotal}
          onOpenCart={() => setIsCartOpen(true)}
          walletBalance={walletBalance}
          onOpenWallet={() => setIsWalletModalOpen(true)}
          onOpenAdminPanel={() => setIsAdminPanelOpen(true)}
          onOpenDeliveryPartnerPortal={() =>
            setIsDeliveryPartnerPortalOpen(true)
          }
          isSolid={
            !!selectedFoodCategory ||
            !!selectedDineoutRestaurant ||
            !!viewAllSection ||
            isSignupPageOpen ||
            isTermsPageOpen ||
            activeTab === "wallet"
          }
        />
      )}

      {/* Main Content Area */}
      <main className="flex-1">
        {isNotFoundPageOpen ? (
          <NotFoundPage
            onGoHome={() => {
              setIsNotFoundPageOpen(false);
              setActiveTab("home");
              setViewAllSection(null);
              setSelectedFoodCategory(null);
              setSelectedDineoutRestaurant(null);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            onBack={() => {
              setIsNotFoundPageOpen(false);
              if (window.history.length > 1) {
                window.history.back();
              } else {
                setActiveTab("home");
              }
            }}
            onSearchFood={(query) => {
              setIsNotFoundPageOpen(false);
              setSearchQuery(query);
              setActiveTab("home");
              setViewAllSection(null);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        ) : isSignupPageOpen ? (
          <SignupPage
            onSignupSuccess={(newUser) => {
              setUser(newUser);
              setIsSignupPageOpen(false);
              showToast(`🎉 Welcome to Oxro, ${newUser.name}!`);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            onSwitchToLogin={() => {
              setIsSignupPageOpen(false);
              handleOpenAuthModal("login");
            }}
            onBackToHome={() => {
              setIsSignupPageOpen(false);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        ) : isTermsPageOpen ? (
          <TermsPage
            initialSectionId={termsInitialSection}
            onBack={() => {
              setIsTermsPageOpen(false);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            onGoHome={() => {
              setIsTermsPageOpen(false);
              setActiveTab("home");
              setViewAllSection(null);
              setSelectedFoodCategory(null);
              setSelectedDineoutRestaurant(null);
              setIsSignupPageOpen(false);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        ) : infoPage ? (
          <InfoPage
            page={infoPage}
            onGoHome={() => {
              setInfoPage(null);
              setActiveTab("home");
              setViewAllSection(null);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        ) : activeTab === "wallet" ? (
          <WalletPage
            onNavigateToHome={() => {
              setActiveTab("home");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        ) : selectedFoodCategory ? (
          <FoodCategoryPage
            category={selectedFoodCategory}
            wishlist={wishlist}
            onToggleWishlist={toggleWishlist}
            onBack={() => {
              setSelectedFoodCategory(null);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            onAddToCart={handleAddToCart}
            onUpdateQuantity={handleUpdateQuantity}
            cartItems={cartItems}
            onOpenCart={() => setIsCartOpen(true)}
            onSelectCategory={(cat) => {
              setSelectedFoodCategory(cat);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            allCategories={ALL_30_CATEGORIES}
          />
        ) : selectedMenuRestaurant ? (
          <RestaurantDetailPage
            restaurant={selectedMenuRestaurant}
            wishlist={wishlist}
            onToggleWishlist={toggleWishlist}
            onBack={() => {
              setSelectedMenuRestaurant(null);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            onAddToCart={handleAddToCart}
            onUpdateQuantity={handleUpdateQuantity}
            cartItems={cartItems}
            onOpenCart={() => setIsCartOpen(true)}
            selectedLocation={selectedLocation}
            appliedCoupon={appliedCoupon}
            onApplyCoupon={(c) => {
              setAppliedCoupon(c);
              showToast(
                `🎉 Coupon ${c.code} applied! Saved ₹${c.discountAmount}`,
              );
            }}
            onRemoveCoupon={() => {
              setAppliedCoupon(null);
              showToast("Coupon removed");
            }}
          />
        ) : selectedDineoutRestaurant ? (
          <DineoutDetailPage
            restaurant={selectedDineoutRestaurant}
            onBack={() => {
              setSelectedDineoutRestaurant(null);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            onBookTableSuccess={(resName) =>
              showToast(
                `🎉 Table confirmed at ${resName}! Check SMS for details.`,
              )
            }
          />
        ) : viewAllSection === "delivery" ? (
          <AllDeliveryPage
            restaurants={restaurants}
            wishlist={wishlist}
            onToggleWishlist={toggleWishlist}
            onBack={() => {
              setViewAllSection(null);
              setActiveTab("home");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            onOpenMenu={(res) => {
              setSelectedMenuRestaurant(res);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            onAddToCart={handleAddToCart}
            onUpdateQuantity={handleUpdateQuantity}
            cartItems={cartItems}
            onOpenCart={() => setIsCartOpen(true)}
            selectedLocation={selectedLocation}
            locationDetails={locationDetails}
            onOpenLocationModal={() => setIsLocationModalOpen(true)}
          />
        ) : viewAllSection === "dineout" ? (
          <AllDineoutPage
            onBack={() => {
              setViewAllSection(null);
              setActiveTab("home");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            onSelectRestaurant={(res) => {
              setSelectedDineoutRestaurant(res);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            onBookTableSuccess={(resName) =>
              showToast(
                `🎉 Table confirmed at ${resName}! Check SMS for details.`,
              )
            }
          />
        ) : viewAllSection === "offers" ? (
          <HotOffersPage
            restaurants={restaurants}
            onBack={() => {
              setViewAllSection(null);
              setActiveTab("home");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            onOpenMenu={(res) => setSelectedMenuRestaurant(res)}
            onAddToCart={handleAddToCart}
            onUpdateQuantity={handleUpdateQuantity}
            cartItems={cartItems}
            onOpenCart={() => setIsCartOpen(true)}
            selectedLocation={selectedLocation}
            locationDetails={locationDetails}
            onOpenLocationModal={() => setIsLocationModalOpen(true)}
          />
        ) : (
          <div className="relative bg-white overflow-hidden">
            {/* Elegant Floating Vector Food Background Animation */}
            <FoodBackgroundAnimation />

            {/* Home Page Content on Top of Background */}
            <div className="relative z-10">
              {/* Exact Hero Section as requested in user design */}
              <HeroSection
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                selectedLocation={selectedLocation}
                onOpenLocationModal={() => setIsLocationModalOpen(true)}
                onSelectService={handleSelectService}
                activeService={activeService}
              />

              {/* Category Scroll Strip with All 30 Categories & See All */}
              <CategoryBar
                selectedCategory={selectedCategory}
                setSelectedCategory={setSelectedCategory}
                onSelectCategory={(cat) => {
                  setSelectedFoodCategory(cat);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                onOpenAllCategories={() => setIsAllCategoriesOpen(true)}
                onOpenOffers={() => handleSelectService("offers")}
              />

              {/* Restaurant Delivery Section */}
              <div id="food-section">
                <RestaurantGrid
                  restaurants={restaurants}
                  wishlist={wishlist}
                  onToggleWishlist={toggleWishlist}
                  isLoading={isRestaurantsLoading}
                  onOpenMenu={(res) => {
                    setSelectedMenuRestaurant(res);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  onAddToCart={handleAddToCart}
                  searchQuery={searchQuery}
                  selectedCategory={selectedCategory}
                  selectedLocation={selectedLocation}
                  locationDetails={locationDetails}
                  onOpenLocationModal={() => setIsLocationModalOpen(true)}
                  onViewAll={() => {
                    setViewAllSection("delivery");
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                />
              </div>

              {/* Dineout Table Reservation & Offers Section */}
              <div id="dineout-section">
                <DineoutSection
                  onSelectRestaurant={(res) => {
                    setSelectedDineoutRestaurant(res);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  onBookTableSuccess={(resName) =>
                    showToast(
                      `Table confirmed at ${resName}! Check SMS for details.`,
                    )
                  }
                  onViewAll={() => {
                    setViewAllSection("dineout");
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                />
              </div>

              {/* Standalone Mobile App Download Section */}
              <AppDownloadSection />
            </div>
          </div>
        )}
      </main>

      {/* All 30 Categories Directory Modal */}
      <AllCategoriesModal
        isOpen={isAllCategoriesOpen}
        onClose={() => setIsAllCategoriesOpen(false)}
        onSelectCategory={(cat) => {
          setSelectedFoodCategory(cat);
          setIsAllCategoriesOpen(false);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
      />

      {/* Live Order Tracking Floating Bar */}
      <OrderTracker
        order={activeOrder}
        onDismiss={() => setActiveOrder(null)}
      />

      {/* Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => {
          setIsCartOpen(false);
          setCartViewRequest((prev) => ({ mode: "cart", key: prev.key + 1 }));
        }}
        cartItems={cartItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onCheckoutSuccess={handleCheckoutSuccess}
        onProceedToCheckout={handleProceedToCheckout}
        selectedLocation={selectedLocation}
        locationDetails={locationDetails}
        restaurants={restaurants}
        onOpenLocationModal={() => {
          setIsCartOpen(false);
          setIsLocationModalOpen(true);
        }}
        appliedCoupon={appliedCoupon}
        onApplyCoupon={(c) => {
          setAppliedCoupon(c);
          showToast(`🎉 Coupon ${c.code} applied! Saved ₹${c.discountAmount}`);
        }}
        onRemoveCoupon={() => {
          setAppliedCoupon(null);
          showToast("Coupon removed");
        }}
        onAddToCart={handleAddToCart}
        onTrackOrder={(order) => {
          setActiveOrder(order);
          setIsCartOpen(false);
          showToast(`📍 Tracking order #${order.orderId}`);
        }}
        wishlist={wishlist}
        onToggleWishlist={toggleWishlist}
        theme={theme}
        onThemeChange={setTheme}
        onOpenAIChat={() => setAiChatOpenRequest((request) => request + 1)}
        user={user}
        onUserUpdate={(updatedUser) => {
          setUser(updatedUser);
          showToast("Mobile number saved in Settings!");
        }}
        onOpenAuthModal={handleOpenAuthModal}
        requestedView={cartViewRequest}
      />

      {/* Razorpay Checkout & Payment Modal */}
      <CheckoutModal
        isOpen={isCheckoutModalOpen}
        onClose={() => setIsCheckoutModalOpen(false)}
        cartItems={checkoutData?.items || cartItems}
        deliveryAddress={checkoutData?.deliveryAddress || selectedLocation}
        locationDetails={locationDetails}
        restaurants={restaurants}
        user={user}
        onOpenProfile={() => {
          setIsCheckoutModalOpen(false);
          handleOpenAuthModal("login");
        }}
        onOpenSettings={() => {
          setIsCheckoutModalOpen(false);
          setCartViewRequest({ mode: "settings", key: Date.now() });
          setIsCartOpen(true);
        }}
        onOpenLocationModal={() => {
          setIsCheckoutModalOpen(false);
          setIsLocationModalOpen(true);
        }}
        couponCode={appliedCoupon?.code || checkoutData?.couponCode || ""}
        appliedDiscount={
          appliedCoupon?.discountAmount ?? checkoutData?.appliedDiscount ?? 0
        }
        tip={checkoutData?.tip || 0}
        donation={checkoutData?.donation || 0}
        onCheckoutSuccess={(confirmedOrder) => {
          handleCheckoutSuccess(confirmedOrder);
        }}
        onClearCart={() => {
          setCartItems([]);
          setAppliedCoupon(null);
        }}
        onApplyCoupon={(c) => {
          setAppliedCoupon(c);
          showToast(`🎉 Coupon ${c.code} applied! Saved ₹${c.discountAmount}`);
        }}
        onRemoveCoupon={() => {
          setAppliedCoupon(null);
          showToast("Coupon removed");
        }}
      />

      {/* Location Selector Modal */}
      <LocationModal
        isOpen={isLocationModalOpen}
        onClose={() => setIsLocationModalOpen(false)}
        selectedLocation={selectedLocation}
        selectedLocationDetails={locationDetails}
        user={user}
        onSelectLocation={handleUpdateLocation}
      />

      {/* User Login / Auth Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        user={user}
        initialMode={authModalMode}
        onLogin={(userData) => {
          setUser(userData);
          showToast(`Welcome back, ${userData.name}!`);
        }}
        onLogout={() => {
          clearAuthSession();
          setUser(null);
          showToast("Signed out successfully.");
        }}
      />

      {/* OXRO Digital Wallet Modal */}
      <WalletModal
        isOpen={isWalletModalOpen}
        onClose={() => setIsWalletModalOpen(false)}
        userId={user?.id}
        userName={user?.name}
        onOpenDeliveryPartnerPortal={() => {
          setIsWalletModalOpen(false);
          setIsDeliveryPartnerPortalOpen(true);
        }}
      />

      {/* Admin Wallet & Smart Change Panel */}
      <AdminSmartChangePanel
        isOpen={isAdminPanelOpen}
        onClose={() => setIsAdminPanelOpen(false)}
      />

      {/* Delivery Partner Portal Simulator */}
      <DeliveryPartnerPortal
        isOpen={isDeliveryPartnerPortalOpen}
        onClose={() => setIsDeliveryPartnerPortalOpen(false)}
      />

      {/* Footer */}
      {!isNotFoundPageOpen && (
        <Footer
          onGoHome={() => {
            applyRoute(routeFromPath("/"));
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          onOpenRestaurants={() => {
            applyRoute(routeFromPath("/restaurants"));
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          onOpenCuisines={() => {
            applyRoute(routeFromPath("/cuisines"));
          }}
          onOpenAIChat={() => setAiChatOpenRequest((request) => request + 1)}
          onOpenOffers={() => {
            handleSelectService("offers");
          }}
          onOpenDineout={() => {
            applyRoute(routeFromPath("/dineout"));
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          onOpen404={() => {
            applyRoute(routeFromPath("/404"));
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          onOpenTerms={(secId) => {
            applyRoute(routeFromPath(secId === 13 ? "/privacy" : "/terms"));
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          // About / Foundation modal state lives in App so /about and
          // /foundation are real, reloadable routes.
          isAboutModalOpen={isAboutModalOpen}
          setIsAboutModalOpen={setIsAboutModalOpen}
          isFoundationModalOpen={isFoundationModalOpen}
          setIsFoundationModalOpen={setIsFoundationModalOpen}
          // Generic route navigation for the Footer's "For Restaurants" links,
          // which were dead href="#" anchors before the route table existed.
          onNavigate={(path) => {
            applyRoute(routeFromPath(path));
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        />
      )}

      <AIChatbot openRequest={aiChatOpenRequest} />
    </div>
  );
}

export default App;
