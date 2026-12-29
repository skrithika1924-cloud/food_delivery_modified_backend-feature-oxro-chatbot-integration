import React, { useState, useEffect } from "react";
import {
  ShoppingBag,
  X,
  Plus,
  Minus,
  Trash2,
  Tag,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  Check,
  MapPin,
  Info,
  Ticket,
  ChevronDown,
  ChevronUp,
  Percent,
  Copy,
  AlertCircle,
  History,
  Clock,
  Receipt,
  RotateCcw,
  CheckCircle2,
  Truck,
  Calendar,
  RefreshCw,
  Settings,
  Bot,
  Heart,
  Phone,
} from "lucide-react";
import confetti from "canvas-confetti";
import { localImages } from "../assets/images";
import OxroFoundationCard from "./OxroFoundationCard";
import DeliveryTipSection from "./DeliveryTipSection";
import { calculateSmallCartFee } from "../utils/cartFeeService";
import {
  calculateDeliveryFeeFromDistance,
  calculateOrderFees,
  findMatchingRestaurant,
  resolveDistanceKm,
} from "../utils/pricing";
import { RESTAURANTS } from "../data/mockData";
import { couponService } from "../utils/couponService";
import { getWishlistItemKey } from "../utils/wishlist";
import { getStoredUser, updateProfile } from "../utils/authService";
import { API_BASE_URL } from "../utils/apiConfig";
import BillSummaryCard, { OrderBillDetails } from "./BillSummaryCard";

export const CartDrawer = ({
  isOpen,
  onClose,
  cartItems = [],
  onUpdateQuantity,
  onRemoveItem,
  onCheckoutSuccess,
  onProceedToCheckout,
  selectedLocation,
  locationDetails = null,
  restaurants = [],
  onOpenLocationModal,
  appliedCoupon = null,
  onApplyCoupon,
  onRemoveCoupon,
  onAddToCart,
  onTrackOrder,
  wishlist = [],
  onToggleWishlist,
  theme = "light",
  onThemeChange,
  onOpenAIChat,
  user = null,
  onUserUpdate,
  onOpenAuthModal,
  requestedView = null,
}) => {
  const [viewMode, setViewMode] = useState("cart"); // 'cart' | 'history' | 'settings'
  const [orders, setOrders] = useState([]);
  const [isLoadingOrders, setIsLoadingOrders] = useState(false);
  const [expandedOrderId, setExpandedOrderId] = useState(null);
  const [reorderNotice, setReorderNotice] = useState(null);
  const activeSettingsUser = user || getStoredUser();
  const [settingsPhone, setSettingsPhone] = useState(
    activeSettingsUser?.phone || "",
  );
  const [isSavingPhone, setIsSavingPhone] = useState(false);
  const [phoneError, setPhoneError] = useState("");
  const [phoneSuccess, setPhoneSuccess] = useState("");

  const [couponCodeInput, setCouponCodeInput] = useState("");
  const [internalAppliedCoupon, setInternalAppliedCoupon] = useState(null);
  const [couponMsg, setCouponMsg] = useState(null);
  const [isApplying, setIsApplying] = useState(false);
  const [tip, setTip] = useState(0);
  const [donation, setDonation] = useState(0);

  // Fetch orders from API and localStorage (real customer orders only, no dummy data)
  const fetchOrders = async () => {
    setIsLoadingOrders(true);
    try {
      const historyCutoff = Date.now() - 7 * 24 * 60 * 60 * 1000;
      const isWithinHistoryWindow = (order) => {
        const orderTime = new Date(
          order.createdAt || order.paidAt || 0,
        ).getTime();
        return (
          Number.isFinite(orderTime) &&
          orderTime >= historyCutoff &&
          orderTime <= Date.now()
        );
      };
      const isDummyOrder = (o) => {
        if (!o || !o.orderId) return true;
        if (o.orderId === "OXRO-100245") return true;
        if (
          o.customerName === "Priya Sharma" ||
          o.customerEmail === "priya.foodie@example.com"
        )
          return true;
        if (o.isDummy || o.isMock) return true;
        return false;
      };

      let remoteOrders = [];
      try {
        const res = await fetch(`${API_BASE_URL}/orders`);
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.orders)) {
            remoteOrders = data.orders.filter((o) => !isDummyOrder(o));
          }
        }
      } catch (err) {
        console.warn("Could not fetch orders from backend:", err);
      }

      let localOrders = [];
      try {
        const raw = localStorage.getItem("oxro_order_history");
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            localOrders = parsed.filter(
              (o) => !isDummyOrder(o) && isWithinHistoryWindow(o),
            );
            if (localOrders.length !== parsed.length) {
              localStorage.setItem(
                "oxro_order_history",
                JSON.stringify(localOrders),
              );
            }
          }
        }
      } catch (err) {
        console.warn("Could not read order history from localStorage:", err);
      }

      // Merge and deduplicate by orderId
      const map = new Map();
      [...localOrders, ...remoteOrders].forEach((o) => {
        if (o && o.orderId && !isDummyOrder(o)) {
          if (!map.has(o.orderId)) {
            map.set(o.orderId, o);
          } else {
            map.set(o.orderId, { ...map.get(o.orderId), ...o });
          }
        }
      });

      const merged = Array.from(map.values())
        .filter(isWithinHistoryWindow)
        .sort((a, b) => {
          const dateA = new Date(a.createdAt || a.paidAt || 0).getTime();
          const dateB = new Date(b.createdAt || b.paidAt || 0).getTime();
          return dateB - dateA;
        });

      setOrders(merged);
    } catch (e) {
      console.error("Error fetching orders:", e);
    } finally {
      setIsLoadingOrders(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchOrders();
      const latestUser = user || getStoredUser();
      setSettingsPhone(latestUser?.phone || "");
      setPhoneError("");
      setPhoneSuccess("");
      if (requestedView?.mode) {
        setViewMode(requestedView.mode);
      }
    }
  }, [isOpen, requestedView?.key, user?.phone]);

  const handleReorder = (order) => {
    if (!order?.items || order.items.length === 0) return;
    if (onAddToCart) {
      order.items.forEach((item) => {
        const qty = Number(item.quantity) || 1;
        for (let i = 0; i < qty; i++) {
          onAddToCart({
            id: item.id || `dish-${Date.now()}-${Math.random()}`,
            name: item.name,
            price: Number(item.price) || 0,
            image: item.image || null,
            restaurantId: item.restaurantId || order.restaurantId,
          });
        }
      });
    }
    setReorderNotice(
      `Added ${order.items.length} item${order.items.length === 1 ? "" : "s"} from #${order.orderId} to cart!`,
    );
    setTimeout(() => {
      setReorderNotice(null);
      setViewMode("cart");
    }, 1000);
  };

  // Available coupons list & UI state
  const [availableCoupons, setAvailableCoupons] = useState([
    {
      id: "coupon-welcome50",
      code: "WELCOME50",
      title: "50% OFF up to ₹100",
      description: "Get 50% OFF on your first order.",
      discountType: "percentage",
      discountValue: 50,
      minOrderAmount: 199,
      maxDiscountAmount: 100,
      firstOrderOnly: true,
      terms: [
        "Offer valid on first order per customer.",
        "Minimum order ₹199.",
        "Maximum discount ₹100.",
      ],
    },
    {
      id: "coupon-oxro100",
      code: "OXRO100",
      title: "Flat ₹100 OFF",
      description: "Get ₹100 OFF on orders above ₹499.",
      discountType: "fixed",
      discountValue: 100,
      minOrderAmount: 499,
      maxDiscountAmount: 100,
      firstOrderOnly: false,
      terms: [
        "Flat ₹100 discount on orders above ₹499.",
        "Valid across all payment modes.",
      ],
    },
    {
      id: "coupon-save20",
      code: "SAVE20",
      title: "20% OFF up to ₹75",
      description: "Get 20% OFF on orders above ₹249.",
      discountType: "percentage",
      discountValue: 20,
      minOrderAmount: 249,
      maxDiscountAmount: 75,
      firstOrderOnly: false,
      terms: [
        "20% discount on order above ₹249.",
        "Max savings capped at ₹75.",
      ],
    },
    {
      id: "coupon-freedel",
      code: "FREEDEL",
      title: "Free Delivery",
      description: "Enjoy free delivery on eligible orders.",
      discountType: "fixed",
      discountValue: 35,
      minOrderAmount: 149,
      maxDiscountAmount: 35,
      firstOrderOnly: false,
      terms: ["Free delivery on minimum order of ₹149."],
    },
  ]);
  const [showAllCoupons, setShowAllCoupons] = useState(true);
  const [selectedTermsCoupon, setSelectedTermsCoupon] = useState(null);
  const [copiedCode, setCopiedCode] = useState(null);

  const safeCartItems = Array.isArray(cartItems) ? cartItems : [];
  const activeCoupon = appliedCoupon || internalAppliedCoupon;
  const appliedDiscount = activeCoupon?.discountAmount || 0;
  const currentCouponCode = activeCoupon?.code || "";

  const itemTotal = safeCartItems.reduce(
    (acc, item) =>
      acc + (Number(item?.price) || 0) * (Number(item?.quantity) || 1),
    0,
  );
  const restaurantPool =
    Array.isArray(restaurants) && restaurants.length > 0
      ? restaurants
      : RESTAURANTS;
  const deliveryLat = locationDetails?.lat ?? 12.9784;
  const deliveryLng = locationDetails?.lng ?? 77.6408;
  const matchedRestaurant = findMatchingRestaurant({
    items: safeCartItems,
    restaurants: restaurantPool,
  });
  const distanceKm = resolveDistanceKm({
    items: safeCartItems,
    deliveryLat,
    deliveryLng,
    restaurants: restaurantPool,
  });
  const rawDeliveryFee = calculateDeliveryFeeFromDistance(distanceKm);
  const baseSmallCartFee = calculateSmallCartFee(itemTotal);
  const { deliveryFee, smallCartFee, platformFee, restaurantGst, platformGst, deliveryGst, taxesAndCharges } =
    calculateOrderFees({
      subtotal: itemTotal,
      deliveryFee: rawDeliveryFee,
      smallCartFee: baseSmallCartFee,
    });
  const grandTotal = Number(
    Math.max(
      0,
      itemTotal -
        appliedDiscount +
        deliveryFee +
        platformFee +
        smallCartFee +
        taxesAndCharges +
        tip +
        donation,
    ).toFixed(2),
  );

  // Load available coupons from backend
  useEffect(() => {
    if (isOpen) {
      couponService
        .getAvailableCoupons({
          restaurantId: safeCartItems[0]?.restaurantId,
          subtotal: itemTotal,
        })
        .then((data) => {
          if (Array.isArray(data) && data.length > 0) {
            setAvailableCoupons(data);
          }
        })
        .catch((e) => console.warn("Coupons fetch notice:", e));
    }
  }, [isOpen, safeCartItems[0]?.restaurantId, itemTotal]);

  if (!isOpen) return null;

  const handleApplyCoupon = async (codeToApply) => {
    const code = (codeToApply || couponCodeInput).trim().toUpperCase();
    if (!code) {
      setCouponMsg({ type: "error", text: "Please enter a coupon code." });
      return;
    }

    setIsApplying(true);
    setCouponMsg(null);

    try {
      const res = await couponService.applyCoupon({
        code,
        subtotal: itemTotal,
        restaurantId: cartItems[0]?.restaurantId,
      });

      const couponObj = {
        code: res.coupon.code,
        discountAmount: res.discountAmount,
        coupon: res.coupon,
      };

      setInternalAppliedCoupon(couponObj);
      setCouponMsg({
        type: "success",
        text: `🎉 ${res.coupon.code} applied! Saved ₹${res.discountAmount}.`,
      });
      setCouponCodeInput("");

      if (onApplyCoupon) {
        onApplyCoupon(couponObj);
      }
    } catch (err) {
      setCouponMsg({
        type: "error",
        text: err.message || "Invalid coupon code.",
      });
    } finally {
      setIsApplying(false);
    }
  };

  const handleRemoveCoupon = async () => {
    if (currentCouponCode) {
      try {
        await couponService.removeCoupon(currentCouponCode);
      } catch (e) {
        console.warn("Remove coupon err:", e);
      }
    }
    setInternalAppliedCoupon(null);
    setCouponMsg({ type: "success", text: "Coupon removed." });
    if (onRemoveCoupon) {
      onRemoveCoupon();
    }
  };

  const handleCheckout = () => {
    if (onProceedToCheckout) {
      onProceedToCheckout({
        items: cartItems,
        couponCode: currentCouponCode,
        appliedDiscount,
        tip,
        donation,
        itemTotal,
        deliveryFee,
        smallCartFee,
        platformFee,
        taxesAndCharges,
        deliveryLat,
        deliveryLng,
        restaurantId:
          matchedRestaurant?.id ?? safeCartItems[0]?.restaurantId ?? undefined,
        restaurantName:
          matchedRestaurant?.name ??
          safeCartItems[0]?.restaurantName ??
          undefined,
        grandTotal,
        deliveryAddress: selectedLocation || "Indiranagar, Bengaluru",
      });
      return;
    }

    try {
      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.6 },
      });
    } catch (e) {
      console.log("confetti error:", e);
    }

    if (onCheckoutSuccess) {
      const generatedOrderId = `OXRO-${Math.floor(100000 + Math.random() * 900000)}`;
      onCheckoutSuccess({
        orderId: generatedOrderId,
        items: cartItems,
        total: grandTotal,
        totalAmount: grandTotal,
        discount: appliedDiscount,
        deliveryFee,
        smallCartFee,
        platformFee,
        taxesAndCharges,
        donation,
        status: "confirmed",
        createdAt: new Date().toISOString(),
        deliveryAddress: selectedLocation || "Indiranagar, Bengaluru",
      });
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
      />

      <div className="absolute inset-y-0 right-0 max-w-full flex pl-0 sm:pl-10">
        <div className="w-screen max-w-full sm:max-w-md bg-white shadow-2xl flex flex-col justify-between">
          {/* Header */}
          <div className="relative p-3 xs:p-4 sm:p-5 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-[#0A2540] to-[#1E3A8A] text-white gap-2">
            <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
              <div className="w-7 h-7 xs:w-8 xs:h-8 sm:w-9 sm:h-9 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                {viewMode === "history" ? (
                  <Receipt className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                ) : viewMode === "settings" ? (
                  <Settings className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                ) : (
                  <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                )}
              </div>
              <div className="min-w-0">
                <h3 className="font-extrabold text-sm xs:text-base sm:text-lg font-display truncate">
                  {viewMode === "history"
                    ? "Order History"
                    : viewMode === "settings"
                      ? "Settings"
                      : "My Cart"}
                </h3>
                <p className="text-[11px] xs:text-xs text-white/80 truncate">
                  {viewMode === "history"
                    ? `${orders.length} order${orders.length === 1 ? "" : "s"}`
                    : viewMode === "settings"
                      ? "Preferences and tools"
                      : `${cartItems.length} items`}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 xs:gap-2 shrink-0">
              <button
                type="button"
                onClick={() =>
                  setViewMode((mode) =>
                    mode === "settings" ? "cart" : "settings",
                  )
                }
                className={`w-8 h-8 rounded-full flex items-center justify-center transition active:scale-95 cursor-pointer ${
                  viewMode === "settings"
                    ? "bg-white text-blue-900"
                    : "bg-white/20 hover:bg-white/30 text-white"
                }`}
                aria-label={
                  viewMode === "settings" ? "Back to cart" : "Settings"
                }
                aria-expanded={viewMode === "settings"}
                title={viewMode === "settings" ? "Back to cart" : "Settings"}
              >
                {viewMode === "settings" ? (
                  <ShoppingBag className="w-4 h-4" />
                ) : (
                  <Settings className="w-4 h-4" />
                )}
              </button>
              {/* Order History Button - Exactly at the place marked in red */}
              <button
                type="button"
                onClick={() =>
                  setViewMode((prev) =>
                    prev === "history" ? "cart" : "history",
                  )
                }
                className={`flex items-center gap-1 xs:gap-1.5 px-2 xs:px-3 py-1 xs:py-1.5 rounded-full text-[11px] xs:text-xs font-bold transition active:scale-95 cursor-pointer backdrop-blur-xs border shadow-xs ${
                  viewMode === "history"
                    ? "bg-white text-blue-900 border-white hover:bg-blue-50"
                    : "bg-white/20 hover:bg-white/30 text-white border-white/20"
                }`}
                title={
                  viewMode === "history"
                    ? "Switch back to Cart"
                    : "View Order History"
                }
                aria-label={
                  viewMode === "history"
                    ? "Switch back to Cart"
                    : "View Order History"
                }
              >
                {viewMode === "history" ? (
                  <>
                    <ShoppingBag className="w-3.5 h-3.5 stroke-[2.5]" />
                    <span>Cart</span>
                    {cartItems.length > 0 && (
                      <span className="w-4 h-4 rounded-full bg-blue-950 text-white text-[10px] font-black flex items-center justify-center">
                        {cartItems.length}
                      </span>
                    )}
                  </>
                ) : (
                  <>
                    <History className="w-3.5 h-3.5 stroke-[2.5]" />
                    <span>History</span>
                    {orders.length > 0 && (
                      <span className="w-4 h-4 rounded-full bg-white/30 text-white text-[10px] font-black flex items-center justify-center">
                        {orders.length}
                      </span>
                    )}
                  </>
                )}
              </button>

              <button
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center transition active:scale-95 cursor-pointer"
                aria-label="Close cart"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Main Body: Settings, Order History, or Cart */}
          {viewMode === "settings" ? (
            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
              <section className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-900">
                    <Settings className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="text-sm font-extrabold text-gray-900">
                      Settings
                    </h4>
                    <p className="mt-1 text-xs text-gray-500">
                      Preferences and tools for your Oxro experience.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenAIChat?.()}
                  className="mt-4 flex w-full items-center gap-3 rounded-xl border border-gray-200 px-3 py-3 text-left transition hover:border-blue-200 hover:bg-blue-50"
                >
                  <Bot className="h-4 w-4 shrink-0 text-blue-900" />
                  <span className="text-sm font-semibold text-gray-800">
                    Open AI chatbot
                  </span>
                </button>
              </section>

              {/* Mobile Number (Required to place orders) */}
              <section className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-brand-orange" />
                    <h4 className="text-sm font-extrabold text-gray-900">
                      Mobile Number
                    </h4>
                  </div>
                  {activeSettingsUser?.phone ? (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
                      Saved
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                      Required to order
                    </span>
                  )}
                </div>

                {activeSettingsUser ? (
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      const digits = settingsPhone.replace(/\D/g, "");
                      if (digits.length < 10 || digits.length > 15) {
                        setPhoneError(
                          "Please enter a valid 10-digit mobile number.",
                        );
                        setPhoneSuccess("");
                        return;
                      }
                      setIsSavingPhone(true);
                      setPhoneError("");
                      setPhoneSuccess("");
                      const res = await updateProfile({
                        phone: settingsPhone.trim(),
                      });
                      setIsSavingPhone(false);
                      if (res.ok && res.success && res.user) {
                        setSettingsPhone(
                          res.user.phone || settingsPhone.trim(),
                        );
                        setPhoneSuccess("Mobile number saved!");
                        onUserUpdate?.(res.user);
                      } else {
                        setPhoneError(
                          res.message || "Could not save mobile number.",
                        );
                      }
                    }}
                    className="space-y-2"
                  >
                    <div className="flex gap-2">
                      <input
                        type="tel"
                        value={settingsPhone}
                        onChange={(e) => {
                          setSettingsPhone(e.target.value);
                          if (phoneError) setPhoneError("");
                          if (phoneSuccess) setPhoneSuccess("");
                        }}
                        placeholder="Enter 10-digit mobile number"
                        className="flex-1 min-w-0 px-3 py-2 text-xs sm:text-sm rounded-xl border border-gray-300 bg-white focus:outline-hidden focus:ring-2 focus:ring-brand-orange font-semibold text-gray-900"
                      />
                      <button
                        type="submit"
                        disabled={isSavingPhone}
                        className="px-3.5 py-2 rounded-xl bg-brand-orange hover:bg-blue-950 disabled:opacity-60 text-white text-xs font-bold transition active:scale-95 shrink-0 cursor-pointer"
                      >
                        {isSavingPhone
                          ? "Saving..."
                          : activeSettingsUser.phone
                            ? "Update"
                            : "Save"}
                      </button>
                    </div>
                    {phoneError && (
                      <p className="text-[11px] font-semibold text-red-600 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{phoneError}</span>
                      </p>
                    )}
                    {phoneSuccess && (
                      <p className="text-[11px] font-semibold text-emerald-700 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        <span>{phoneSuccess}</span>
                      </p>
                    )}
                  </form>
                ) : (
                  <div className="rounded-xl bg-gray-50 px-3 py-3 flex items-center justify-between gap-2">
                    <p className="text-xs text-gray-600">
                      Sign in first to save your mobile number.
                    </p>
                    {onOpenAuthModal && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenAuthModal("login");
                        }}
                        className="px-3 py-1.5 rounded-xl bg-brand-orange hover:bg-blue-950 text-white text-xs font-bold shrink-0 cursor-pointer"
                      >
                        Sign In
                      </button>
                    )}
                  </div>
                )}
              </section>
              <section className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <Heart className="h-4 w-4 text-rose-500" />
                    <h4 className="text-sm font-extrabold text-gray-900">
                      Wishlist
                    </h4>
                  </div>
                  <span className="text-xs font-semibold text-gray-500">
                    {wishlist.length} saved
                  </span>
                </div>
                {wishlist.length > 0 ? (
                  <div className="mt-3 space-y-2">
                    {wishlist.map((restaurant) => (
                      <div
                        key={getWishlistItemKey(restaurant)}
                        className="flex items-center gap-3 rounded-xl border border-gray-100 p-2.5"
                      >
                        <img
                          src={restaurant.image || localImages.resBurgerBarn}
                          alt=""
                          className="h-11 w-11 shrink-0 rounded-lg object-cover"
                        />
                        <span className="min-w-0 flex-1 truncate text-sm font-semibold text-gray-800">
                          {restaurant.name || "Restaurant"}
                        </span>
                        <button
                          type="button"
                          onClick={() => onToggleWishlist?.(restaurant)}
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-gray-500 transition hover:bg-rose-50 hover:text-rose-600"
                          aria-label={`Remove ${restaurant.name || "restaurant"} from wishlist`}
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-3 rounded-xl bg-gray-50 px-3 py-3 text-xs text-gray-500">
                    Your wishlist is empty. Save a restaurant with its heart
                    button to see it here.
                  </p>
                )}
              </section>
            </div>
          ) : viewMode === "history" ? (
            <div className="flex-1 overflow-y-auto p-3.5 sm:p-5 space-y-3.5">
              {/* Order History Banner */}
              <div className="flex items-center justify-between bg-blue-50/80 border border-blue-200/80 rounded-2xl p-3 shadow-2xs">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-brand-orange text-white flex items-center justify-center shadow-xs">
                    <Receipt className="w-4 h-4 stroke-[2.5]" />
                  </div>
                  <div>
                    <h4 className="text-xs sm:text-sm font-black text-gray-900 leading-tight">
                      Order History & Receipts
                    </h4>
                    <p className="text-[11px] text-gray-500 font-medium">
                      Track live orders, inspect bills, or reorder dishes
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={fetchOrders}
                  disabled={isLoadingOrders}
                  className="p-2 rounded-xl bg-white border border-blue-200 text-gray-600 hover:text-brand-orange hover:bg-blue-50 transition active:scale-95 disabled:opacity-50 shadow-2xs cursor-pointer"
                  title="Refresh orders"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${isLoadingOrders ? "animate-spin" : ""}`}
                  />
                </button>
              </div>

              {reorderNotice && (
                <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2 animate-in fade-in duration-200">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{reorderNotice}</span>
                </div>
              )}

              {isLoadingOrders && orders.length === 0 ? (
                <div className="space-y-3 py-2">
                  {[1, 2, 3].map((n) => (
                    <div
                      key={n}
                      className="p-4 rounded-2xl border border-gray-100 bg-gray-50/60 animate-pulse space-y-3"
                    >
                      <div className="flex justify-between items-center">
                        <div className="h-4 bg-gray-200 rounded w-28"></div>
                        <div className="h-5 bg-gray-200 rounded-full w-20"></div>
                      </div>
                      <div className="h-3 bg-gray-200 rounded w-44"></div>
                      <div className="h-10 bg-gray-200 rounded-xl"></div>
                    </div>
                  ))}
                </div>
              ) : orders.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12 px-4">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-blue-50 text-brand-orange flex items-center justify-center mb-4">
                    <History className="w-8 h-8 sm:w-10 sm:h-10" />
                  </div>
                  <h4 className="text-lg sm:text-xl font-bold text-gray-800">
                    No past orders yet
                  </h4>
                  <p className="text-xs sm:text-sm text-gray-500 max-w-xs mt-1">
                    Once you place an order, its live tracking, bill breakdown,
                    and reorder options will appear here!
                  </p>
                  <button
                    type="button"
                    onClick={() => setViewMode("cart")}
                    className="mt-6 px-6 py-2.5 rounded-full bg-brand-orange text-white text-xs sm:text-sm font-bold shadow hover:bg-blue-950 transition active:scale-95 cursor-pointer"
                  >
                    Return to Cart
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {orders.map((order) => {
                    const isExpanded = expandedOrderId === order.orderId;
                    const orderDate =
                      order.createdAt || order.paidAt
                        ? new Date(
                            order.createdAt || order.paidAt,
                          ).toLocaleString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : "Recent";

                    const isDelivered = order.status === "delivered";
                    const isCancelled = order.status === "cancelled";
                    const isActive = !isDelivered && !isCancelled;

                    return (
                      <div
                        key={order.orderId}
                        className={`bg-white rounded-2xl border transition-all shadow-xs hover:shadow-sm overflow-hidden ${
                          isActive
                            ? "border-blue-300 ring-1 ring-blue-200/80 bg-gradient-to-b from-blue-50/20 to-white"
                            : "border-gray-200/90"
                        }`}
                      >
                        {/* Order Card Header */}
                        <div className="p-3.5 border-b border-gray-100 flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-black text-gray-900 font-display">
                                #{order.orderId}
                              </span>
                              {isActive && (
                                <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-black uppercase tracking-wider bg-blue-100 text-brand-orange animate-pulse">
                                  Live
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-1 text-[11px] text-gray-400 mt-0.5">
                              <Calendar className="w-3 h-3 shrink-0" />
                              <span>{orderDate}</span>
                            </div>
                          </div>

                          {/* Status Badge */}
                          <div>
                            {isDelivered ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-black bg-emerald-50 text-emerald-700 border border-emerald-200/80">
                                <CheckCircle2 className="w-3 h-3 stroke-[2.5]" />
                                Delivered
                              </span>
                            ) : isCancelled ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-black bg-red-50 text-red-700 border border-red-200/80">
                                <AlertCircle className="w-3 h-3 stroke-[2.5]" />
                                Cancelled
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-black bg-amber-50 text-amber-800 border border-amber-200/80">
                                <Clock className="w-3 h-3 stroke-[2.5]" />
                                {order.status === "on_the_way"
                                  ? "On The Way"
                                  : order.status === "preparing"
                                    ? "Preparing"
                                    : "Confirmed"}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Order Items Summary */}
                        <div className="p-3.5 space-y-2">
                          <div className="space-y-1.5">
                            {Array.isArray(order.items) &&
                              order.items.map((it, idx) => (
                                <div
                                  key={idx}
                                  className="flex items-center justify-between text-xs text-gray-700"
                                >
                                  <div className="flex items-center gap-2 min-w-0">
                                    <span className="px-1.5 py-0.5 rounded bg-gray-100 text-gray-800 font-black text-[10px] shrink-0">
                                      {it.quantity || 1}×
                                    </span>
                                    <span className="font-semibold truncate text-gray-800">
                                      {it.name}
                                    </span>
                                  </div>
                                  <span className="font-bold text-gray-900 shrink-0 ml-2">
                                    ₹
                                    {(
                                      (Number(it.price) || 0) *
                                      (Number(it.quantity) || 1)
                                    ).toFixed(0)}
                                  </span>
                                </div>
                              ))}
                          </div>

                          {/* Delivery Address and Total */}
                          <div className="pt-2 border-t border-dashed border-gray-200 flex items-center justify-between gap-2 text-xs">
                            <div className="flex items-center gap-1 text-[11px] text-gray-500 truncate max-w-[60%]">
                              <MapPin className="w-3 h-3 text-brand-orange shrink-0" />
                              <span className="truncate">
                                {order.deliveryAddress || "Standard Delivery"}
                              </span>
                            </div>
                            <div className="text-right">
                              <span className="text-[10px] text-gray-400 block uppercase font-bold">
                                Total Paid
                              </span>
                              <span className="text-sm font-black text-brand-orange">
                                ₹
                                {Number(
                                  order.totalAmount || order.total || 0,
                                ).toFixed(0)}
                              </span>
                            </div>
                          </div>

                          {/* Expandable Detailed Bill */}
                          {isExpanded && (
                            <div className="pt-3 mt-2 border-t border-gray-100 bg-gray-50/70 -mx-3.5 -mb-3.5 p-3.5 animate-in fade-in duration-150">
                              <OrderBillDetails order={order} showHeader={true} />
                            </div>
                          )}

                          {/* Action Buttons */}
                          <div className="pt-2 flex items-center justify-between gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedOrderId(
                                  isExpanded ? null : order.orderId,
                                )
                              }
                              className="text-[11px] font-bold text-gray-500 hover:text-gray-800 flex items-center gap-0.5 cursor-pointer"
                            >
                              <span>
                                {isExpanded ? "Hide Bill" : "View Bill Details"}
                              </span>
                              {isExpanded ? (
                                <ChevronUp className="w-3.5 h-3.5" />
                              ) : (
                                <ChevronDown className="w-3.5 h-3.5" />
                              )}
                            </button>

                            <div className="flex items-center gap-1.5">
                              {isActive && onTrackOrder && (
                                <button
                                  type="button"
                                  onClick={() => onTrackOrder(order)}
                                  className="px-2.5 py-1 rounded-xl bg-blue-100 hover:bg-blue-200 text-brand-orange text-xs font-black flex items-center gap-1 transition active:scale-95 cursor-pointer"
                                >
                                  <Truck className="w-3 h-3" />
                                  <span>Track Live</span>
                                </button>
                              )}

                              <button
                                type="button"
                                onClick={() => handleReorder(order)}
                                className="px-3 py-1 rounded-xl bg-brand-orange hover:bg-blue-950 text-white text-xs font-black flex items-center gap-1 transition active:scale-95 shadow-2xs cursor-pointer"
                              >
                                <RotateCcw className="w-3 h-3" />
                                <span>Reorder</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            /* Cart Items List */
            <div className="flex-1 overflow-y-auto p-3.5 sm:p-5 space-y-3 sm:space-y-4">
              {cartItems.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12 px-4">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-blue-50 text-brand-orange flex items-center justify-center mb-4">
                    <ShoppingBag className="w-8 h-8 sm:w-10 sm:h-10" />
                  </div>
                  <h4 className="text-lg sm:text-xl font-bold text-gray-800">
                    Your cart is empty
                  </h4>
                  <p className="text-xs sm:text-sm text-gray-500 max-w-xs mt-1">
                    Good food is always cooking! Add delicious dishes from top
                    restaurants to get started.
                  </p>
                  <button
                    onClick={onClose}
                    className="mt-6 px-6 py-2.5 rounded-full bg-brand-orange text-white text-xs sm:text-sm font-bold shadow hover:bg-blue-950 transition active:scale-95 min-h-[40px]"
                  >
                    Browse Delicious Food
                  </button>
                </div>
              ) : (
                <>
                  {/* Delivery Address Card */}
                  <div className="bg-blue-50/70 rounded-2xl p-3 border border-blue-200/80 flex items-center justify-between gap-2.5 shadow-xs">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-xl bg-brand-orange text-white flex items-center justify-center shrink-0 shadow-xs">
                        <MapPin className="w-4 h-4 stroke-[2.5]" />
                      </div>
                      <div className="min-w-0">
                        <span className="text-[10px] font-black uppercase tracking-wider text-brand-orange block">
                          Delivering to Doorstep
                        </span>
                        <p className="text-xs font-bold text-gray-900 truncate">
                          {selectedLocation || "Select Delivery Address"}
                        </p>
                      </div>
                    </div>
                    {onOpenLocationModal && (
                      <button
                        onClick={onOpenLocationModal}
                        className="text-xs font-bold text-brand-orange hover:text-blue-700 bg-white px-2.5 py-1 rounded-xl border border-blue-200 shadow-xs hover:bg-blue-50 transition shrink-0 active:scale-95"
                      >
                        Change
                      </button>
                    )}
                  </div>

                  {/* Free delivery bar */}
                  <div className="bg-emerald-50 rounded-2xl p-2.5 sm:p-3 border border-emerald-100 text-emerald-800 text-[11px] sm:text-xs font-semibold flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
                    {itemTotal >= 299 ? (
                      <span>Congratulations! You unlocked FREE Delivery!</span>
                    ) : (
                      <span>
                        Add ₹{(299 - itemTotal).toFixed(0)} more for FREE
                        Delivery!
                      </span>
                    )}
                  </div>

                  {/* Small Cart Fee Alert Banner (Automatically removed at ₹99+) */}
                  {smallCartFee > 0 && (
                    <div className="bg-amber-50/90 rounded-2xl p-2.5 sm:p-3 border border-amber-200 text-amber-900 text-[11px] sm:text-xs font-semibold flex items-center justify-between gap-2 shadow-2xs animate-in fade-in duration-200">
                      <div className="flex items-center gap-2 min-w-0">
                        <Info className="w-4 h-4 text-amber-600 shrink-0" />
                        <span className="truncate">
                          Small cart fee of ₹{smallCartFee} applies. Add ₹
                          {(99 - itemTotal).toFixed(0)} more to waive!
                        </span>
                      </div>
                      <span className="text-[10px] font-black text-amber-700 bg-amber-200/80 px-2 py-0.5 rounded-full shrink-0">
                        ₹0 at ₹99
                      </span>
                    </div>
                  )}

                  {/* Items */}
                  <div className="space-y-2.5 sm:space-y-3">
                    {cartItems.map((item) => (
                      <div
                        key={item.id}
                        className="p-3 rounded-2xl bg-gray-50 border border-gray-100 flex flex-col xs:flex-row xs:items-center justify-between gap-2.5 sm:gap-3"
                      >
                        <div className="flex items-center gap-2.5 sm:gap-3 flex-1 min-w-0">
                          <img
                            src={item.image || localImages.dishPaneer}
                            alt={item.name}
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = localImages.dishPaneer;
                            }}
                            className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl object-cover shrink-0 shadow-sm"
                          />
                          <div className="flex-1 min-w-0">
                            <h5 className="font-bold text-xs sm:text-sm text-gray-900 truncate">
                              {item.name}
                            </h5>
                            <span className="text-[11px] sm:text-xs text-gray-500 font-medium">
                              ₹{item.price} each
                            </span>
                          </div>
                        </div>

                        {/* Quantity Controls & Price */}
                        <div className="flex items-center justify-between xs:justify-end gap-3 shrink-0 pt-1 xs:pt-0 border-t xs:border-t-0 border-gray-200/60">
                          <div className="flex items-center gap-1.5 sm:gap-2 bg-white px-2 py-1 rounded-xl border border-gray-200 shadow-sm">
                            <button
                              onClick={() => onUpdateQuantity(item.id, -1)}
                              className="w-6 h-6 flex items-center justify-center text-gray-500 hover:text-red-500 transition active:scale-90"
                              aria-label="Decrease quantity"
                            >
                              {item.quantity === 1 ? (
                                <Trash2 className="w-3.5 h-3.5" />
                              ) : (
                                <Minus className="w-3.5 h-3.5" />
                              )}
                            </button>
                            <span className="text-xs font-black w-4 text-center text-gray-800">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => onUpdateQuantity(item.id, 1)}
                              className="w-6 h-6 flex items-center justify-center text-brand-orange hover:text-blue-900 transition active:scale-90"
                              aria-label="Increase quantity"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          {/* Total */}
                          <div className="text-xs sm:text-sm font-extrabold text-gray-900 min-w-[50px] text-right">
                            ₹{(item.price * item.quantity).toFixed(0)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Promo Code & Coupon Cards Segment */}
                  <div className="bg-gray-50 p-3 sm:p-3.5 rounded-2xl border border-gray-200/90 space-y-3">
                    {/* Applied Coupon Banner */}
                    {currentCouponCode ? (
                      <div className="flex items-center justify-between bg-white p-3 rounded-2xl border-2 border-emerald-500 shadow-2xs">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-black">
                            <Check className="w-4 h-4 stroke-[3]" />
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-black text-gray-900 uppercase tracking-wide">
                                {currentCouponCode}
                              </span>
                              <span className="text-[10px] font-black uppercase text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                                Applied
                              </span>
                            </div>
                            <div className="text-[11px] text-emerald-700 font-extrabold mt-0.5">
                              You saved ₹{appliedDiscount} on this order!
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={handleRemoveCoupon}
                          className="text-xs font-extrabold text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-xl transition cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    ) : (
                      /* Manual Code Input */
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="ENTER COUPON CODE (E.G. WELCOME50)"
                          value={couponCodeInput}
                          onChange={(e) => {
                            setCouponCodeInput(e.target.value.toUpperCase());
                            setCouponMsg(null);
                          }}
                          className="flex-1 bg-white text-xs px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-orange uppercase font-bold min-h-[40px]"
                        />
                        <button
                          onClick={() => handleApplyCoupon()}
                          disabled={isApplying || !couponCodeInput.trim()}
                          className="px-5 py-2 bg-gray-900 hover:bg-black disabled:opacity-50 text-white text-xs font-black rounded-xl transition active:scale-95 shrink-0 min-h-[40px] cursor-pointer"
                        >
                          {isApplying ? "Checking..." : "Apply"}
                        </button>
                      </div>
                    )}

                    {couponMsg && (
                      <div
                        className={`p-2.5 rounded-xl text-xs font-bold flex items-center gap-2 animate-fade-in ${
                          couponMsg.type === "success"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-red-50 text-red-700 border border-red-200"
                        }`}
                      >
                        {couponMsg.type === "success" ? (
                          <Check className="w-3.5 h-3.5 shrink-0" />
                        ) : (
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        )}
                        <span>{couponMsg.text}</span>
                      </div>
                    )}

                    {/* Header: Available Coupon Cards Toggle */}
                    <div className="pt-1 border-t border-gray-200/70 flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="p-1 rounded-md bg-blue-100 text-brand-orange">
                          <Ticket className="w-3.5 h-3.5 stroke-[2.5]" />
                        </span>
                        <span className="text-xs font-black text-gray-900 uppercase tracking-tight">
                          Offers For You ({availableCoupons.length})
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => setShowAllCoupons(!showAllCoupons)}
                        className="text-[11px] font-bold text-brand-orange hover:text-blue-700 flex items-center gap-0.5 cursor-pointer"
                      >
                        <span>
                          {showAllCoupons ? "Hide Cards" : "View Cards"}
                        </span>
                        {showAllCoupons ? (
                          <ChevronUp className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>

                    {/* Coupon Cards List */}
                    {showAllCoupons && (
                      <div className="space-y-2.5 pt-0.5 animate-fade-in max-h-72 overflow-y-auto pr-1">
                        {availableCoupons.map((coupon) => {
                          const isApplied = currentCouponCode === coupon.code;
                          const meetsMinOrder =
                            itemTotal >= (coupon.minOrderAmount || 0);
                          const diff = (coupon.minOrderAmount || 0) - itemTotal;

                          return (
                            <div
                              key={coupon.id || coupon.code}
                              className={`relative rounded-2xl bg-white border p-3 transition-all flex flex-col justify-between overflow-hidden shadow-2xs hover:shadow-xs ${
                                isApplied
                                  ? "border-brand-orange ring-2 ring-blue-200 bg-blue-50/15"
                                  : "border-gray-200/90 hover:border-blue-300"
                              }`}
                            >
                              {/* Ticket edge notch cutouts */}
                              <div className="absolute -left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-gray-50 border-r border-gray-200" />
                              <div className="absolute -right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-gray-50 border-l border-gray-200" />

                              <div>
                                {/* Top Row: Prominent Discount Highlight + First Order Badge */}
                                <div className="flex items-center justify-between gap-2 mb-1.5">
                                  <div className="flex items-center gap-1.5">
                                    <span className="p-1 rounded-md bg-blue-100 text-brand-orange">
                                      {coupon.discountType === "percentage" ? (
                                        <Percent className="w-3 h-3 stroke-[3]" />
                                      ) : (
                                        <Tag className="w-3 h-3 stroke-[3]" />
                                      )}
                                    </span>
                                    <span className="text-sm font-black text-brand-orange tracking-tight">
                                      {coupon.discountType === "percentage"
                                        ? `${coupon.discountValue}% OFF`
                                        : `₹${coupon.discountValue} OFF`}
                                    </span>
                                  </div>

                                  {coupon.firstOrderOnly && (
                                    <span className="bg-amber-100 text-amber-900 text-[9px] font-black uppercase px-2 py-0.5 rounded-md">
                                      1st Order
                                    </span>
                                  )}
                                </div>

                                {/* Title & Description */}
                                <h4 className="text-xs font-black text-gray-900 leading-snug">
                                  {coupon.title}
                                </h4>
                                <p className="text-[11px] text-gray-500 mt-0.5 line-clamp-1">
                                  {coupon.description}
                                </p>

                                {/* Condition / Minimum Order Tag */}
                                <div className="mt-2 text-[10px] font-bold">
                                  {coupon.minOrderAmount > 0 &&
                                    (meetsMinOrder ? (
                                      <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md inline-flex items-center gap-1">
                                        <Check className="w-3 h-3 stroke-[3]" />{" "}
                                        Min order ₹{coupon.minOrderAmount} met
                                      </span>
                                    ) : (
                                      <span className="text-amber-800 bg-amber-50 px-2 py-0.5 rounded-md inline-block">
                                        Add ₹{diff.toFixed(0)} more to unlock
                                      </span>
                                    ))}
                                </div>
                              </div>

                              {/* Bottom Card Controls: Code Pill + Terms + Apply */}
                              <div className="mt-2.5 pt-2 border-t border-dashed border-gray-200 flex items-center justify-between gap-2">
                                {/* Code Badge */}
                                <div className="flex items-center gap-1.5 bg-gray-50 border border-dashed border-gray-300 rounded-lg px-2 py-1">
                                  <span className="text-[11px] font-black uppercase text-gray-900 tracking-wider">
                                    {coupon.code}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      navigator.clipboard?.writeText(
                                        coupon.code,
                                      );
                                      setCopiedCode(coupon.code);
                                      setTimeout(
                                        () => setCopiedCode(null),
                                        1800,
                                      );
                                    }}
                                    className="text-gray-400 hover:text-gray-700"
                                    title="Copy code"
                                  >
                                    {copiedCode === coupon.code ? (
                                      <Check className="w-3 h-3 text-emerald-600 stroke-[3]" />
                                    ) : (
                                      <Copy className="w-3 h-3" />
                                    )}
                                  </button>
                                </div>

                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setSelectedTermsCoupon(coupon)
                                    }
                                    className="text-[10px] font-bold text-gray-500 hover:text-gray-800 underline underline-offset-2 cursor-pointer"
                                  >
                                    Terms
                                  </button>

                                  {isApplied ? (
                                    <button
                                      type="button"
                                      onClick={handleRemoveCoupon}
                                      className="bg-emerald-600 text-white text-[11px] font-black px-2.5 py-1 rounded-lg flex items-center gap-1 cursor-pointer"
                                    >
                                      <Check className="w-3 h-3 stroke-[3]" />
                                      <span>Applied</span>
                                    </button>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleApplyCoupon(coupon.code)
                                      }
                                      className="bg-brand-orange hover:bg-blue-950 text-white text-[11px] font-black px-3 py-1 rounded-lg transition active:scale-95 shadow-xs cursor-pointer"
                                    >
                                      Apply
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <DeliveryTipSection tip={tip} setTip={setTip} />

                  {/* Bill Summary Card */}
                  <BillSummaryCard
                    itemTotal={itemTotal}
                    gstAmount={taxesAndCharges}
                    restaurantGst={restaurantGst}
                    platformGst={platformGst}
                    deliveryGst={deliveryGst}
                    deliveryFee={deliveryFee}
                    smallCartFee={smallCartFee}
                    platformFee={platformFee}
                    discount={appliedDiscount}
                    couponCode={currentCouponCode}
                    tip={tip}
                    donation={donation}
                    totalAmount={grandTotal}
                  />

                  {/* OXRO Foundation Card - Rendered directly after the bill breakdown */}
                  <OxroFoundationCard
                    donation={donation}
                    setDonation={setDonation}
                  />
                </>
              )}
            </div>
          )}

          {/* Footer Checkout Action / Return to Cart */}
          {viewMode === "history"
            ? viewMode === "cart" &&
              cartItems.length > 0 && (
                <div className="p-3.5 sm:p-4 border-t border-gray-100 bg-white flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <span className="text-[11px] text-gray-500 font-medium block truncate">
                      {cartItems.length} dish
                      {cartItems.length === 1 ? "" : "es"} in your cart
                    </span>
                    <span className="text-sm font-black text-gray-900">
                      ₹{grandTotal.toFixed(0)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setViewMode("cart")}
                    className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#0A2540] to-[#1E3A8A] hover:from-[#061830] hover:to-[#172554] text-white text-xs font-black flex items-center gap-1.5 transition active:scale-95 shadow-md cursor-pointer shrink-0"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>View Cart</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )
            : cartItems.length > 0 && (
                <div className="p-3 xs:p-3.5 sm:p-4 border-t border-gray-100 bg-white">
                  <button
                    onClick={handleCheckout}
                    className="w-full py-3.5 px-3 xs:px-4 sm:px-6 rounded-2xl bg-gradient-to-r from-[#0A2540] to-[#1E3A8A] hover:from-[#061830] hover:to-[#172554] text-white font-extrabold text-xs xs:text-sm sm:text-base shadow-xl flex items-center justify-between group transition-all active:scale-[0.98] min-h-[50px] gap-2"
                    aria-label="Place Order and Proceed to Checkout"
                  >
                    <div className="text-left shrink-0">
                      <span className="block text-[10px] sm:text-xs uppercase opacity-85">
                        Total to pay
                      </span>
                      <span className="text-sm xs:text-base sm:text-lg font-black leading-none">
                        ₹{grandTotal.toFixed(0)}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 sm:gap-1.5 font-bold">
                      <span>Proceed to Checkout</span>
                      <ArrowRight className="w-3.5 h-3.5 xs:w-4 xs:h-4 sm:w-5 sm:h-5 group-hover:translate-x-1 transition-transform shrink-0" />
                    </div>
                  </button>
                </div>
              )}

          {/* Terms & Conditions Modal */}
          {selectedTermsCoupon && (
            <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
              <div className="bg-white w-full max-w-sm rounded-3xl p-5 shadow-2xl border border-gray-100 relative">
                <button
                  onClick={() => setSelectedTermsCoupon(null)}
                  className="absolute top-4 right-4 w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-600 transition"
                >
                  <X className="w-3.5 h-3.5" />
                </button>

                <div className="flex items-center gap-2 mb-3">
                  <span className="p-1.5 rounded-xl bg-blue-100 text-brand-orange">
                    <Ticket className="w-4 h-4 stroke-[2.5]" />
                  </span>
                  <div>
                    <span className="text-[9px] uppercase font-black text-brand-orange tracking-widest block">
                      Offer Conditions
                    </span>
                    <h3 className="text-sm font-black text-gray-900 font-display">
                      {selectedTermsCoupon.code}
                    </h3>
                  </div>
                </div>

                <div className="bg-blue-50/80 p-2.5 rounded-xl border border-blue-200 mb-3 text-xs">
                  <p className="font-extrabold text-gray-900">
                    {selectedTermsCoupon.title}
                  </p>
                  <p className="text-gray-600 text-[11px] mt-0.5">
                    {selectedTermsCoupon.description}
                  </p>
                </div>

                <div className="space-y-1.5 text-xs text-gray-700 max-h-48 overflow-y-auto pr-1">
                  <div className="flex items-start gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    <span>
                      <strong>Min Order:</strong> ₹
                      {selectedTermsCoupon.minOrderAmount || 0} subtotal.
                    </span>
                  </div>
                  {selectedTermsCoupon.maxDiscountAmount && (
                    <div className="flex items-start gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>
                        <strong>Max Discount:</strong> ₹
                        {selectedTermsCoupon.maxDiscountAmount}.
                      </span>
                    </div>
                  )}
                  {selectedTermsCoupon.firstOrderOnly && (
                    <div className="flex items-start gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                      <span>
                        <strong>Eligibility:</strong> Valid only on first order.
                      </span>
                    </div>
                  )}
                  {selectedTermsCoupon.terms &&
                    selectedTermsCoupon.terms.map((t, idx) => (
                      <div key={idx} className="flex items-start gap-1.5">
                        <Check className="w-3 h-3 text-gray-400 shrink-0 mt-0.5" />
                        <span>{t}</span>
                      </div>
                    ))}
                </div>

                <div className="mt-4 flex items-center justify-end gap-2 border-t border-gray-100 pt-3">
                  <button
                    type="button"
                    onClick={() => setSelectedTermsCoupon(null)}
                    className="px-3 py-1.5 rounded-xl text-xs font-bold text-gray-600 bg-gray-100 hover:bg-gray-200"
                  >
                    Close
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const c = selectedTermsCoupon.code;
                      setSelectedTermsCoupon(null);
                      handleApplyCoupon(c);
                    }}
                    className="px-4 py-1.5 rounded-xl text-xs font-black text-white bg-brand-orange hover:bg-blue-950 transition shadow-xs"
                  >
                    Apply Coupon
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CartDrawer;
