import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import CartDrawer from "./components/CartDrawer";
import MenuModal from "./components/MenuModal";
import LocationModal from "./components/LocationModal";
import AuthModal from "./components/AuthModal";
import OrderTracker from "./components/OrderTracker";
import CheckoutModal from "./components/CheckoutModal";
import Footer from "./components/Footer";
import AppRoutes from "./routes/AppRoutes";
import {
  getStoredUser,
  clearAuthSession,
  fetchCurrentUser,
} from "./utils/authService";
import { RESTAURANTS } from "./data/mockData";
import AllCategoriesModal from "./components/AllCategoriesModal";
import { Sparkles, CheckCircle2 } from "lucide-react";
import {
  getStoredLocation,
  persistSelectedLocation,
} from "./utils/locationService";
import { API_BASE_URL } from "./utils/apiConfig";
import WalletModal from "./components/WalletModal";
import AdminSmartChangePanel from "./components/AdminSmartChangePanel";
import DeliveryPartnerPortal from "./components/DeliveryPartnerPortal";
import { getWalletBalance } from "./utils/walletService";
import AIChatbot from "./components/AIChatbot";
import { getWishlistItemKey } from "./utils/wishlist";

const KNOWN_ROUTE_PATHS = new Set([
  "/",
  "/home",
  "/dineout",
  "/account",
  "/about",
  "/privacy-policy",
  "/privacy",
  "/account-deletion",
  "/terms",
]);

function usePageMeta({ title, description, path = "/home", noindex = false }) {
  useEffect(() => {
    const normalizedPath = path.startsWith("/") ? path : `/${path}`;
    const canonicalUrl = `https://oxro.in${normalizedPath === "/" ? "/home" : normalizedPath}`;
    if (title) document.title = title;
    const descEl = document.querySelector('meta[name="description"]');
    if (descEl && description) descEl.setAttribute("content", description);
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle && title) ogTitle.setAttribute("content", title);
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc && description) ogDesc.setAttribute("content", description);
    const ogUrl = document.querySelector('meta[property="og:url"]');
    if (ogUrl) ogUrl.setAttribute("content", canonicalUrl);
    const canonicalEl = document.querySelector('link[rel="canonical"]');
    if (canonicalEl) canonicalEl.setAttribute("href", canonicalUrl);

    let robotsEl = document.querySelector('meta[name="robots"]');
    if (noindex) {
      if (!robotsEl) {
        robotsEl = document.createElement("meta");
        robotsEl.setAttribute("name", "robots");
        robotsEl.setAttribute("data-oxro-managed", "true");
        document.head.appendChild(robotsEl);
      }
      robotsEl.setAttribute("content", "noindex, nofollow");
    } else if (robotsEl && robotsEl.getAttribute("data-oxro-managed") === "true") {
      robotsEl.remove();
    }
  }, [title, description, path, noindex]);
}

export function App() {
  const location = useLocation();
  const navigate = useNavigate();

  // Navigation & View state
  const [activeTab, setActiveTab] = useState("home");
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
  const [viewAllSection, setViewAllSection] = useState(null); // 'delivery' | 'dineout' | null
  const [isAllCategoriesOpen, setIsAllCategoriesOpen] = useState(false);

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

  const isNotFoundRoute = !KNOWN_ROUTE_PATHS.has(location.pathname);

  const activePageMeta = isNotFoundRoute
    ? {
        title: "Page Not Found — oxro",
        description:
          "The requested page could not be found on oxro. Explore local restaurants and order food online.",
        path: "/404",
      }
    : location.pathname === "/account"
      ? {
          title: "My Account — Sign In & Manage Your OXRO Account | oxro",
          description:
            "Sign in to your OXRO account to view orders, manage saved addresses, check your wallet and update your profile.",
          path: "/account",
          noindex: true,
        }
      : location.pathname === "/account-deletion"
      ? {
          title: "Account Deletion Policy — oxro",
          description:
            "Permanently delete your oxro account and personal data under Google Play, DPDP Act 2023, and IT (SPDI) Rules 2011 guidelines.",
          path: "/account-deletion",
        }
      : location.pathname === "/privacy-policy" || location.pathname === "/privacy"
        ? {
            title: "Privacy Policy — oxro",
            description:
              "Read OXRO Private Limited's Privacy Policy covering personal data protection, location usage, payments, and user rights.",
            path: "/privacy-policy",
          }
        : location.pathname === "/terms"
          ? {
              title: "Terms of Service — oxro",
              description:
                "Read OXRO Private Limited's Terms of Service, Privacy Policy, cancellation rules, food safety standards, and grievance redressal policy.",
              path: "/terms",
            }
          : location.pathname === "/dineout"
            ? {
                title: "Dineout — Table Reservations & Offers | oxro",
                description:
                  "Discover top restaurants, reserve tables, and unlock dining offers on oxro Dineout.",
                path: "/dineout",
              }
            : location.pathname === "/about"
              ? {
                  title: "About Us — Crave It. Tap It. Love It. | oxro",
                  description:
                    "Learn about OXRO — food delivery, zero-fee dineout reservations, hygiene-first kitchens and exclusive member offers in one simple app.",
                  path: "/about",
                }
              : {
                title: "oxro — Food Delivery, Order Food Online",
                description:
                  "oxro - Your everyday food partner. Order delicious meals from top restaurants delivered hot in minutes.",
                path: "/home",
              };

  usePageMeta(activePageMeta);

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

  // Support legacy hash URLs by migrating cleanly to path routes
  useEffect(() => {
    const h = location.hash;
    if (h === "#404") {
      navigate("/404", { replace: true });
    } else if (h === "#account-deletion") {
      navigate("/account-deletion", { replace: true });
    } else if (h.startsWith("#terms")) {
      navigate("/terms", { replace: true });
    }
  }, [location.hash, navigate]);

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

  const handleReorder = (order) => {
    const items = Array.isArray(order?.items)
      ? order.items.filter(Boolean)
      : [];
    if (items.length === 0) {
      showToast("No items available to reorder from this order.");
      return;
    }
    setCartItems((prev) => {
      const next = [...prev];
      items.forEach((item) => {
        const quantity = Math.max(1, Number(item.quantity) || 1);
        const existingIndex = next.findIndex((ci) =>
          item.id ? ci.id === item.id : ci.name === item.name,
        );
        if (existingIndex >= 0) {
          next[existingIndex] = {
            ...next[existingIndex],
            quantity: (Number(next[existingIndex].quantity) || 0) + quantity,
          };
        } else {
          next.push({ ...item, quantity });
        }
      });
      return next;
    });
    setIsCartOpen(true);
    showToast(
      `Added ${items.length} item${items.length > 1 ? "s" : ""} from order #${order.orderId || order.id || ""} to cart`,
    );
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

  const resetHomeSubViews = () => {
    setSelectedFoodCategory(null);
    setSelectedDineoutRestaurant(null);
    setSelectedMenuRestaurant(null);
    setViewAllSection(null);
    setIsSignupPageOpen(false);
  };

  const handleSelectService = (serviceId) => {
    setActiveService(serviceId);
    if (serviceId === "food") {
      setViewAllSection(null);
      if (location.pathname !== "/home") {
        navigate("/home");
        setTimeout(() => {
          document.getElementById("food-section")?.scrollIntoView({ behavior: "smooth" });
        }, 80);
      } else {
        document.getElementById("food-section")?.scrollIntoView({ behavior: "smooth" });
      }
    } else if (serviceId === "dineout") {
      setViewAllSection(null);
      if (location.pathname !== "/home") {
        navigate("/home");
        setTimeout(() => {
          document.getElementById("dineout-section")?.scrollIntoView({ behavior: "smooth" });
        }, 80);
      } else {
        document.getElementById("dineout-section")?.scrollIntoView({ behavior: "smooth" });
      }
    } else if (serviceId === "offers") {
      setSelectedFoodCategory(null);
      setSelectedDineoutRestaurant(null);
      setSelectedMenuRestaurant(null);
      setViewAllSection("offers");
      setActiveTab("offers");
      if (location.pathname !== "/home") {
        navigate("/home");
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  const cartTotal = cartItems.reduce(
    (acc, item) => acc + item.price * item.quantity,
    0,
  );

  const navActiveTab =
    location.pathname === "/account"
      ? "account"
      : location.pathname === "/about"
        ? "about"
        : location.pathname === "/dineout"
          ? "dineout"
          : location.pathname === "/home" && activeTab === "about"
            ? "home"
            : activeTab;

  return (
    <div className="min-h-screen bg-white text-[#1E1E24] flex flex-col font-sans selection:bg-brand-orange selection:text-white relative w-full max-w-full overflow-x-hidden">
      {/* Navigation Bar */}
      {!isNotFoundRoute && (
        <Navbar
          activeTab={navActiveTab}
          setActiveTab={(tab) => {
            resetHomeSubViews();
            setActiveTab(tab);
            if (tab === "dineout") {
              navigate("/dineout");
              window.scrollTo({ top: 0, behavior: "smooth" });
              return;
            }
            if (tab === "about") {
              navigate("/about");
              window.scrollTo({ top: 0, behavior: "smooth" });
              return;
            }
            if (location.pathname !== "/home") {
              navigate("/home");
            }
            if (tab === "home") {
              window.scrollTo({ top: 0, behavior: "smooth" });
            } else if (tab === "food") {
              handleSelectService("food");
            } else if (tab === "offers") {
              handleSelectService("offers");
            } else if (tab === "wallet") {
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
            !!selectedMenuRestaurant ||
            !!viewAllSection ||
            isSignupPageOpen ||
            activeTab === "wallet" ||
            location.pathname !== "/home"
          }
        />
      )}

      {/* Main Content Area */}
      <main className="flex-1">
        <AppRoutes
          homeProps={{
            user,
            setUser,
            showToast,
            activeTab,
            setActiveTab,
            activeService,
            handleSelectService,
            searchQuery,
            setSearchQuery,
            selectedCategory,
            setSelectedCategory,
            selectedLocation,
            locationDetails,
            restaurants,
            isRestaurantsLoading,
            wishlist,
            toggleWishlist,
            cartItems,
            handleAddToCart,
            handleUpdateQuantity,
            appliedCoupon,
            setAppliedCoupon,
            isSignupPageOpen,
            setIsSignupPageOpen,
            selectedFoodCategory,
            setSelectedFoodCategory,
            selectedMenuRestaurant,
            setSelectedMenuRestaurant,
            selectedDineoutRestaurant,
            setSelectedDineoutRestaurant,
            viewAllSection,
            setViewAllSection,
            setIsAllCategoriesOpen,
            setIsCartOpen,
            setIsLocationModalOpen,
            handleOpenAuthModal,
            onOpenDineout: () => {
              resetHomeSubViews();
              setActiveTab("dineout");
              navigate("/dineout");
              window.scrollTo({ top: 0, behavior: "smooth" });
            },
          }}
          dineoutProps={{
            selectedDineoutRestaurant,
            setSelectedDineoutRestaurant,
            showToast,
          }}
          accountProps={{
            user,
            onUserChange: setUser,
            showToast,
            onOpenWallet: () => setIsWalletModalOpen(true),
            onOpenLocationModal: () => setIsLocationModalOpen(true),
            onOpenAIChat: () => setAiChatOpenRequest((request) => request + 1),
            onReorder: handleReorder,
          }}
          onResetHomeState={() => {
            resetHomeSubViews();
            setActiveTab("home");
          }}
          onOpenOffers={() => {
            resetHomeSubViews();
            handleSelectService("offers");
          }}
          onSearchFoodFrom404={(query) => {
            setSearchQuery(query);
            setActiveTab("home");
            setViewAllSection(null);
          }}
        />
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
        user={user}
        onOpenAuthModal={() => handleOpenAuthModal("login")}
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
      {!isNotFoundRoute && (
        <Footer
          onGoHome={() => {
            resetHomeSubViews();
            setActiveTab("home");
            navigate("/home");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          onOpenRestaurants={() => {
            resetHomeSubViews();
            setViewAllSection("delivery");
            setActiveTab("food");
            navigate("/home");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          onOpenCuisines={() => {
            setIsAllCategoriesOpen(true);
          }}
          onOpenOffers={() => {
            resetHomeSubViews();
            handleSelectService("offers");
          }}
          onOpenDineout={() => {
            resetHomeSubViews();
            setActiveTab("dineout");
            navigate("/dineout");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          onOpenAboutUs={() => {
            resetHomeSubViews();
            navigate("/about");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          onOpen404={() => {
            navigate("/404");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          onOpenTerms={(secId) => {
            resetHomeSubViews();
            navigate(secId === 13 ? "/privacy-policy" : "/terms");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          onOpenAccountDeletion={() => {
            resetHomeSubViews();
            navigate("/account-deletion");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          onOpenAIChat={() => setAiChatOpenRequest((request) => request + 1)}
        />
      )}

      <AIChatbot openRequest={aiChatOpenRequest} />
    </div>
  );
}

export default App;
