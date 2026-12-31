import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Headphones,
  Heart,
  Home,
  LogOut,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Plus,
  Receipt,
  RefreshCw,
  RotateCw,
  Save,
  ShieldCheck,
  Sparkles,
  Star,
  Trash2,
  User,
  Utensils,
  Wallet,
  X,
} from "lucide-react";
import { FoodBackgroundAnimation } from "../../components/FoodBackgroundAnimation";
import { updateProfile } from "../../utils/authService";
import {
  getWalletBalance,
  getWalletTransactions,
} from "../../utils/walletService";
import {
  getSavedAddresses,
  persistSavedAddresses,
} from "../../utils/locationService";

const NAV_ITEMS = [
  { id: "overview", label: "Overview", icon: Sparkles },
  { id: "profile", label: "Profile", icon: User },
  { id: "orders", label: "My Orders", icon: Receipt },
  { id: "addresses", label: "Saved Addresses", icon: MapPin },
  { id: "wallet", label: "OXRO Wallet", icon: Wallet },
  { id: "support", label: "Help & Support", icon: Headphones },
];

const EMPTY_ADDRESS = {
  label: "Home",
  recipientName: "",
  phoneNumber: "",
  flat: "",
  street: "",
  area: "",
  landmark: "",
  city: "Bengaluru",
  state: "Karnataka",
  pincode: "",
  isDefault: false,
};

const formatInr = (value) => {
  const num = Number(value || 0);
  return `₹${(Number.isFinite(num) ? num : 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;
};

const formatDate = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const getInitials = (name) =>
  String(name || "OXRO")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("") || "O";

const readOrders = () => {
  try {
    const parsed = JSON.parse(
      localStorage.getItem("oxro_order_history") || "[]",
    );
    return Array.isArray(parsed) ? parsed.filter(Boolean) : [];
  } catch {
    return [];
  }
};

const readAddresses = () => {
  try {
    const raw = localStorage.getItem("oxro_saved_addresses");
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore corrupt local data
  }
  return getSavedAddresses();
};

const titleCaseStatus = (status) => {
  const raw = String(status || "confirmed").replace(/[_-]+/g, " ").trim();
  return raw.charAt(0).toUpperCase() + raw.slice(1).replace(/\b\w/g, (m) => m.toUpperCase());
};

const statusStyle = (status) => {
  const s = String(status || "").toLowerCase();
  if (s.includes("deliver") || s.includes("complete")) {
    return "bg-emerald-50 text-emerald-700 border-emerald-200";
  }
  if (s.includes("cancel") || s.includes("fail")) {
    return "bg-red-50 text-red-700 border-red-200";
  }
  if (s.includes("out") || s.includes("transit") || s.includes("on the way")) {
    return "bg-amber-50 text-amber-700 border-amber-200";
  }
  return "bg-blue-50 text-[#1E3A8A] border-blue-200";
};

const inputClass =
  "w-full rounded-2xl border border-gray-200 bg-gray-50/70 px-4 py-3 text-sm font-semibold text-gray-900 placeholder:text-gray-400 outline-none transition focus:border-[#1E3A8A] focus:bg-white focus:ring-4 focus:ring-blue-100";
const labelClass =
  "block text-[11px] font-black uppercase tracking-wider text-gray-600 mb-1.5";

function SectionHeading({ eyebrow, title, subtitle, action }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
      <div>
        <span className="text-[11px] font-black uppercase tracking-wider text-[#1E3A8A]">
          {eyebrow}
        </span>
        <h2 className="mt-1 text-2xl sm:text-3xl font-black tracking-tight text-gray-900 font-display">
          {title}
        </h2>
        {subtitle && (
          <p className="mt-1.5 text-sm text-gray-600 font-medium leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>
      {action}
    </div>
  );
}

function OrderCard({ order, expanded, onToggle, onReorder }) {
  const items = Array.isArray(order.items) ? order.items : [];
  const total =
    order.totalAmount ?? order.total ?? order.grandTotal ?? order.amount ?? 0;
  const itemCount = items.reduce(
    (acc, item) => acc + (Number(item.quantity) || 1),
    0,
  );
  const orderId = order.orderId || order.id || "OXRO";
  const restaurant =
    order.restaurantName || order.restaurant || order.restaurant?.name || "OXRO Order";

  return (
    <div className="rounded-3xl border border-blue-100 bg-white p-4 sm:p-5 shadow-card">
      <div className="flex flex-col sm:flex-row sm:items-start gap-4">
        <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#0A2540] to-[#1E3A8A] text-white flex items-center justify-center shrink-0 shadow-sm">
          <Receipt className="w-5 h-5" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-black text-gray-900 truncate">
              {restaurant}
            </h3>
            <span
              className={`inline-flex items-center px-2.5 py-1 rounded-full border text-[10px] font-black uppercase tracking-wider ${statusStyle(order.status)}`}
            >
              {titleCaseStatus(order.status)}
            </span>
          </div>
          <p className="mt-1 text-xs font-semibold text-gray-500">
            #{orderId}
            {order.createdAt || order.placedAt || order.date
              ? ` • ${formatDate(order.createdAt || order.placedAt || order.date)}`
              : ""}
            {itemCount > 0 ? ` • ${itemCount} item${itemCount > 1 ? "s" : ""}` : ""}
          </p>
          {items.length > 0 && !expanded && (
            <p className="mt-2 text-xs sm:text-sm text-gray-600 font-medium line-clamp-2">
              {items
                .map((item) => `${item.quantity || 1}× ${item.name || "Item"}`)
                .join(", ")}
            </p>
          )}
        </div>
        <div className="sm:text-right shrink-0">
          <div className="text-lg font-black text-[#0A2540]">
            {formatInr(total)}
          </div>
          <div className="mt-1 flex sm:justify-end gap-2">
            <button
              type="button"
              onClick={onToggle}
              className="inline-flex items-center gap-1 rounded-full border border-blue-100 bg-blue-50/70 px-3 py-1.5 text-[11px] font-black text-[#1E3A8A] hover:bg-blue-100 transition cursor-pointer"
            >
              {expanded ? "Hide details" : "View details"}
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${expanded ? "rotate-180" : ""}`}
              />
            </button>
          </div>
        </div>
      </div>

      {expanded && (
        <div className="mt-4 pt-4 border-t border-gray-100 space-y-3">
          {items.length > 0 ? (
            <ul className="space-y-2">
              {items.map((item, index) => (
                <li
                  key={`${item.id || item.name || "item"}-${index}`}
                  className="flex items-center justify-between gap-3 text-sm"
                >
                  <span className="font-semibold text-gray-700">
                    {item.quantity || 1}× {item.name || "Item"}
                  </span>
                  <span className="font-bold text-gray-900 shrink-0">
                    {formatInr(
                      item.price != null
                        ? Number(item.price) * (Number(item.quantity) || 1)
                        : 0,
                    )}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-gray-500 font-medium">
              Item details are not available for this order.
            </p>
          )}
          {(order.deliveryAddress || order.address) && (
            <p className="text-xs text-gray-500 font-medium flex items-start gap-1.5">
              <MapPin className="w-3.5 h-3.5 mt-0.5 shrink-0 text-[#1E3A8A]" />
              {typeof order.deliveryAddress === "string"
                ? order.deliveryAddress
                : order.deliveryAddress?.formattedAddress ||
                  order.deliveryAddress?.line1 ||
                  order.address}
            </p>
          )}
          {items.length > 0 && onReorder && (
            <button
              type="button"
              onClick={() => onReorder(order)}
              className="inline-flex items-center gap-2 rounded-2xl bg-[#0A2540] px-4 py-2.5 text-xs font-black text-white hover:bg-[#1E3A8A] transition cursor-pointer"
            >
              <RotateCw className="w-3.5 h-3.5" />
              Order again
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default function AccountDashboard({
  user,
  onUserChange,
  onLogout,
  showToast,
  onOpenWallet,
  onOpenLocationModal,
  onOpenAIChat,
  onReorder,
}) {
  const [activeSection, setActiveSection] = useState("overview");
  const [orders, setOrders] = useState(() => readOrders());
  const [expandedOrderId, setExpandedOrderId] = useState(null);
  const [addresses, setAddresses] = useState(() => readAddresses());
  const [wallet, setWallet] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [walletLoading, setWalletLoading] = useState(false);
  const [profileForm, setProfileForm] = useState({
    name: user?.name || "",
    phone: user?.phone || "",
  });
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileError, setProfileError] = useState("");
  const [profileSuccess, setProfileSuccess] = useState("");
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState(null);
  const [addressForm, setAddressForm] = useState(EMPTY_ADDRESS);
  const [addressError, setAddressError] = useState("");

  const firstName = useMemo(
    () => String(user?.name || "Foodie").trim().split(/\s+/)[0],
    [user?.name],
  );

  useEffect(() => {
    setProfileForm({ name: user?.name || "", phone: user?.phone || "" });
  }, [user?.id, user?.name, user?.phone]);

  useEffect(() => {
    if (activeSection === "orders" || activeSection === "overview") {
      setOrders(readOrders());
    }
  }, [activeSection]);

  const loadWallet = async () => {
    if (!user?.id) return;
    setWalletLoading(true);
    try {
      const [balanceData, txData] = await Promise.all([
        getWalletBalance(user.id),
        getWalletTransactions(user.id, { limit: 5 }),
      ]);
      setWallet(balanceData || null);
      setTransactions(Array.isArray(txData?.transactions) ? txData.transactions : []);
    } catch {
      setWallet(null);
      setTransactions([]);
    } finally {
      setWalletLoading(false);
    }
  };

  useEffect(() => {
    loadWallet();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const openSection = (section) => {
    setActiveSection(section);
    setProfileError("");
    setProfileSuccess("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileError("");
    setProfileSuccess("");
    const cleanName = profileForm.name.trim();
    const cleanPhone = profileForm.phone.replace(/\D/g, "");
    if (cleanName.length < 2) {
      setProfileError("Please enter your full name (at least 2 characters).");
      return;
    }
    if (cleanPhone.length < 10 || cleanPhone.length > 15) {
      setProfileError("Please enter a valid 10-digit mobile number.");
      return;
    }
    setProfileSaving(true);
    try {
      const result = await updateProfile({ name: cleanName, phone: cleanPhone });
      if (result.success && result.user) {
        onUserChange?.(result.user);
        setProfileSuccess("Your profile has been updated.");
        showToast?.("Profile updated successfully.");
      } else {
        setProfileError(result.message || "Could not update your profile. Please try again.");
      }
    } catch (err) {
      setProfileError(err?.message || "Could not update your profile. Please try again.");
    } finally {
      setProfileSaving(false);
    }
  };

  const openAddressForm = () => {
    setEditingAddressId(null);
    setAddressError("");
    setAddressForm({
      ...EMPTY_ADDRESS,
      recipientName: user?.name || "",
      phoneNumber: user?.phone || "",
      isDefault: addresses.length === 0,
    });
    setShowAddressForm(true);
  };

  const startEditAddress = (address) => {
    setEditingAddressId(address.id);
    setAddressError("");
    setAddressForm({ ...EMPTY_ADDRESS, ...address });
    setShowAddressForm(true);
  };

  const closeAddressForm = () => {
    setShowAddressForm(false);
    setEditingAddressId(null);
    setAddressError("");
  };

  const saveAddress = (e) => {
    e.preventDefault();
    setAddressError("");
    const recipientName = String(addressForm.recipientName || "").trim();
    const phoneNumber = String(addressForm.phoneNumber || "").replace(/\D/g, "");
    const flat = String(addressForm.flat || "").trim();
    const area = String(addressForm.area || "").trim();
    const city = String(addressForm.city || "").trim();
    const pincode = String(addressForm.pincode || "").replace(/\D/g, "");

    if (recipientName.length < 2) {
      setAddressError("Please enter the recipient's name.");
      return;
    }
    if (phoneNumber.length < 10) {
      setAddressError("Please enter a valid 10-digit phone number.");
      return;
    }
    if (!flat) {
      setAddressError("Please enter your flat, house or building number.");
      return;
    }
    if (!area) {
      setAddressError("Please enter your area or locality.");
      return;
    }
    if (!city) {
      setAddressError("Please enter your city.");
      return;
    }
    if (pincode.length !== 6) {
      setAddressError("Please enter a valid 6-digit pincode.");
      return;
    }

    const existing = editingAddressId
      ? addresses.find((a) => a.id === editingAddressId)
      : null;
    const id = editingAddressId || `addr-${Date.now()}`;
    const makeDefault = Boolean(addressForm.isDefault) || addresses.length === 0;
    const saved = {
      ...addressForm,
      ...(existing?.lat != null ? { lat: existing.lat } : {}),
      ...(existing?.lng != null ? { lng: existing.lng } : {}),
      id,
      recipientName,
      phoneNumber,
      flat,
      street: String(addressForm.street || "").trim(),
      area,
      landmark: String(addressForm.landmark || "").trim(),
      city,
      state: String(addressForm.state || "").trim(),
      pincode,
      label: String(addressForm.label || "Home").trim() || "Home",
      isDefault: makeDefault,
    };

    let next = editingAddressId
      ? addresses.map((a) => (a.id === editingAddressId ? saved : a))
      : [...addresses, saved];

    if (makeDefault) {
      next = next.map((a) => ({ ...a, isDefault: a.id === id }));
    }
    setAddresses(next);
    persistSavedAddresses(next);
    closeAddressForm();
    showToast?.(editingAddressId ? "Address updated." : "Address saved.");
  };

  const setDefaultAddress = (id) => {
    const next = addresses.map((a) => ({ ...a, isDefault: a.id === id }));
    setAddresses(next);
    persistSavedAddresses(next);
    showToast?.("Default address updated.");
  };

  const deleteAddress = (id) => {
    let next = addresses.filter((a) => a.id !== id);
    if (next.length > 0 && !next.some((a) => a.isDefault)) {
      next = next.map((a, index) => ({ ...a, isDefault: index === 0 }));
    }
    setAddresses(next);
    persistSavedAddresses(next);
    if (editingAddressId === id) closeAddressForm();
    showToast?.("Address removed.");
  };

  const refreshOrders = () => {
    setOrders(readOrders());
    showToast?.("Orders refreshed.");
  };

  const displayName = user?.name || "OXRO Member";
  const displayEmail = user?.email || "No email on file";
  const orderCount = orders.length;
  const addressCount = addresses.length;
  const walletBalance = Number(wallet?.balance ?? wallet?.totalBalance ?? 0);
  const defaultAddress = addresses.find((a) => a.isDefault) || addresses[0];

  return (
    <div className="min-h-screen bg-white overflow-hidden animate-fade-in pb-24">
      {/* HERO */}
      <section className="relative overflow-hidden pt-24 pb-12 sm:pt-28 sm:pb-16 lg:pt-32 lg:pb-20 hero-gradient text-white w-full">
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -top-32 -right-32 w-[450px] sm:w-[650px] h-[450px] sm:h-[650px] bg-[#1E3A8A]/25 rounded-full blur-[100px] sm:blur-[120px]" />
          <div className="absolute top-1/2 -left-40 w-[350px] sm:w-[500px] h-[350px] sm:h-[500px] bg-[#1D4ED8]/30 rounded-full blur-[80px] sm:blur-[100px]" />
          <div className="absolute top-24 left-[8%] w-5 h-5 rounded-full bg-emerald-500/80 rotate-45 animate-float opacity-70" />
          <div className="absolute top-48 left-[45%] w-6 h-6 rounded-full bg-red-500/90 shadow-md animate-float-slow opacity-80" />
          <div className="absolute top-16 right-[28%] w-4 h-4 rounded-full bg-emerald-600/70 rotate-12 animate-float opacity-65" />
          <div className="absolute bottom-20 left-[30%] w-4 h-4 rounded-full bg-red-400/70 animate-pulse-subtle opacity-60" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
          <Link
            to="/home"
            className="mb-6 sm:mb-8 inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/15 backdrop-blur-md px-4 py-2 text-xs sm:text-sm font-bold text-white hover:bg-white/25 transition-all active:scale-95 shadow-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-7 space-y-4 sm:space-y-5 text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-white text-[11px] sm:text-xs font-black uppercase tracking-wider">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-300 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-300" />
                </span>
                My OXRO Account
              </div>

              <h1 className="text-3xl xs:text-4xl sm:text-5xl xl:text-6xl font-black tracking-tight leading-[1.08] text-white font-display drop-shadow-md">
                Good to see you,{" "}
                <span className="text-[#93C5FD]">{firstName}.</span>
              </h1>

              <p className="text-sm sm:text-base lg:text-lg text-white/95 max-w-xl font-medium leading-relaxed">
                Your orders, saved addresses, wallet and profile — all in one
                secure place, made for faster cravings.
              </p>

              <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-[11px] sm:text-xs font-bold text-white">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/15 backdrop-blur-sm border border-white/20">
                  <ShieldCheck className="w-3.5 h-3.5 text-amber-300" />
                  Verified member
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/15 backdrop-blur-sm border border-white/20">
                  <Clock className="w-3.5 h-3.5 text-amber-300" />
                  Faster checkout
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/15 backdrop-blur-sm border border-white/20">
                  <Heart className="w-3.5 h-3.5 text-amber-300" />
                  Member perks
                </span>
              </div>

              <div className="pt-1 flex flex-wrap gap-3">
                <Link
                  to="/home"
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white text-[#0A2540] px-5 py-3 text-sm font-black shadow-xl hover:bg-blue-50 transition-all active:scale-95"
                >
                  <Utensils className="w-4 h-4" />
                  Order Food
                </Link>
                <Link
                  to="/dineout"
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white/15 border border-white/30 backdrop-blur-md text-white px-5 py-3 text-sm font-black hover:bg-white/25 transition-all active:scale-95"
                >
                  Dineout
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 relative flex items-center justify-center">
              <div className="absolute inset-0 m-auto w-56 h-56 rounded-full bg-[#1D4ED8]/35 blur-3xl pointer-events-none" />
              <div className="relative w-full max-w-[380px] bg-white rounded-[32px] p-5 sm:p-6 shadow-2xl border border-white/40 text-gray-900">
                <div className="flex items-center gap-3.5">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#0A2540] via-[#1E3A8A] to-[#1D4ED8] text-white font-black text-lg flex items-center justify-center shadow-md shrink-0">
                    {getInitials(displayName)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-black text-gray-900 truncate">
                      {displayName}
                    </h3>
                    <p className="text-xs font-semibold text-gray-500 truncate">
                      {displayEmail}
                    </p>
                    <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-emerald-700">
                      <CheckCircle2 className="w-3 h-3" />
                      Active member
                    </span>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-3 gap-2">
                  <div className="rounded-2xl bg-blue-50/70 border border-blue-100 p-3 text-center">
                    <Receipt className="w-4 h-4 text-[#1E3A8A] mx-auto mb-1" />
                    <div className="text-lg font-black text-gray-900 leading-none">
                      {orderCount}
                    </div>
                    <div className="text-[10px] font-bold text-gray-500 mt-1">
                      Orders
                    </div>
                  </div>
                  <div className="rounded-2xl bg-emerald-50/70 border border-emerald-100 p-3 text-center">
                    <MapPin className="w-4 h-4 text-emerald-700 mx-auto mb-1" />
                    <div className="text-lg font-black text-gray-900 leading-none">
                      {addressCount}
                    </div>
                    <div className="text-[10px] font-bold text-gray-500 mt-1">
                      Addresses
                    </div>
                  </div>
                  <div className="rounded-2xl bg-amber-50/70 border border-amber-100 p-3 text-center">
                    <Wallet className="w-4 h-4 text-amber-600 mx-auto mb-1" />
                    <div className="text-sm font-black text-gray-900 leading-none mt-1.5">
                      {formatInr(walletBalance)}
                    </div>
                    <div className="text-[10px] font-bold text-gray-500 mt-1.5">
                      Wallet
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => openSection("profile")}
                  className="mt-4 w-full inline-flex items-center justify-center gap-2 rounded-2xl border border-blue-100 bg-blue-50/60 px-4 py-2.5 text-xs font-black text-[#1E3A8A] hover:bg-blue-100 transition cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  Edit profile
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BODY */}
      <div className="relative">
        <FoodBackgroundAnimation />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
          <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 items-start">
            {/* Sidebar desktop */}
            <aside className="hidden lg:block w-64 shrink-0 sticky top-24 space-y-4">
              <div className="rounded-3xl border border-blue-100 bg-white p-3 shadow-card">
                <div className="flex items-center gap-3 px-2 py-2 mb-2">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#0A2540] to-[#1E3A8A] text-white font-black text-sm flex items-center justify-center shrink-0">
                    {getInitials(displayName)}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-black text-gray-900 truncate">
                      {displayName}
                    </div>
                    <div className="text-[11px] font-semibold text-emerald-700">
                      Verified member
                    </div>
                  </div>
                </div>
                <nav className="space-y-1" aria-label="Account sections">
                  {NAV_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const active = activeSection === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => openSection(item.id)}
                        className={`w-full flex items-center justify-between gap-2 rounded-2xl px-3.5 py-3 text-sm font-bold transition cursor-pointer ${
                          active
                            ? "bg-gradient-to-r from-[#0A2540] to-[#1E3A8A] text-white shadow-md"
                            : "text-gray-600 hover:bg-blue-50 hover:text-[#1E3A8A]"
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <Icon className="w-4 h-4" />
                          {item.label}
                        </span>
                        {active && <ChevronRight className="w-4 h-4" />}
                      </button>
                    );
                  })}
                </nav>
              </div>

              <div className="rounded-3xl border border-blue-100 bg-white p-3 shadow-card space-y-1">
                <Link
                  to="/account-deletion"
                  className="w-full flex items-center gap-2.5 rounded-2xl px-3.5 py-3 text-sm font-bold text-gray-600 hover:bg-red-50 hover:text-red-700 transition"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete Account
                </Link>
                <button
                  type="button"
                  onClick={onLogout}
                  className="w-full flex items-center gap-2.5 rounded-2xl px-3.5 py-3 text-sm font-bold text-red-600 hover:bg-red-50 transition cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </div>
            </aside>

            {/* Mobile nav */}
            <div className="lg:hidden w-full rounded-3xl border border-blue-100 bg-white p-3 shadow-card">
              <div className="flex flex-wrap items-center gap-2">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = activeSection === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => openSection(item.id)}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-[11px] sm:text-xs font-black transition cursor-pointer ${
                        active
                          ? "bg-[#0A2540] text-white shadow-sm"
                          : "bg-blue-50 text-[#1E3A8A] hover:bg-blue-100"
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {item.label}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={onLogout}
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-[11px] sm:text-xs font-black bg-red-50 text-red-600 hover:bg-red-100 transition cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Logout
                </button>
              </div>
            </div>

            {/* Main content */}
            <div className="flex-1 min-w-0 w-full space-y-6">
              {activeSection === "overview" && (
                <>
                  <SectionHeading
                    eyebrow="Dashboard"
                    title={`Everything at a glance`}
                    subtitle="A quick snapshot of your OXRO activity and saved details."
                  />

                  <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
                    <button
                      type="button"
                      onClick={() => openSection("orders")}
                      className="text-left rounded-3xl border border-blue-100 bg-white p-4 shadow-card hover:shadow-card-hover transition cursor-pointer"
                    >
                      <div className="w-10 h-10 rounded-2xl bg-blue-50 text-[#1E3A8A] flex items-center justify-center mb-3">
                        <Receipt className="w-5 h-5" />
                      </div>
                      <div className="text-2xl font-black text-gray-900 leading-none">
                        {orderCount}
                      </div>
                      <div className="text-xs font-bold text-gray-500 mt-1.5">
                        Total orders
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => openSection("addresses")}
                      className="text-left rounded-3xl border border-emerald-100 bg-white p-4 shadow-card hover:shadow-card-hover transition cursor-pointer"
                    >
                      <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center mb-3">
                        <MapPin className="w-5 h-5" />
                      </div>
                      <div className="text-2xl font-black text-gray-900 leading-none">
                        {addressCount}
                      </div>
                      <div className="text-xs font-bold text-gray-500 mt-1.5">
                        Saved addresses
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => openSection("wallet")}
                      className="text-left rounded-3xl border border-amber-100 bg-white p-4 shadow-card hover:shadow-card-hover transition cursor-pointer"
                    >
                      <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mb-3">
                        <Wallet className="w-5 h-5" />
                      </div>
                      <div className="text-xl sm:text-2xl font-black text-gray-900 leading-none">
                        {formatInr(walletBalance)}
                      </div>
                      <div className="text-xs font-bold text-gray-500 mt-1.5">
                        OXRO Wallet
                      </div>
                    </button>
                    <div className="rounded-3xl border border-violet-100 bg-white p-4 shadow-card">
                      <div className="w-10 h-10 rounded-2xl bg-violet-50 text-violet-700 flex items-center justify-center mb-3">
                        <ShieldCheck className="w-5 h-5" />
                      </div>
                      <div className="text-sm font-black text-gray-900 leading-tight">
                        Verified account
                      </div>
                      <div className="text-xs font-bold text-gray-500 mt-1.5">
                        {user?.phone ? "Phone saved" : "Add phone in profile"}
                      </div>
                    </div>
                  </div>

                  <div className="rounded-3xl border border-blue-100 bg-white p-5 sm:p-6 shadow-card">
                    <div className="flex items-center justify-between gap-3 mb-4">
                      <div>
                        <h3 className="text-base sm:text-lg font-black text-gray-900 font-display">
                          Quick actions
                        </h3>
                        <p className="text-xs font-medium text-gray-500 mt-0.5">
                          Your everyday shortcuts, one tap away.
                        </p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <Link
                        to="/home"
                        className="rounded-2xl bg-blue-50/70 border border-blue-100 p-4 hover:bg-blue-100 transition group"
                      >
                        <Utensils className="w-5 h-5 text-[#1E3A8A] mb-2 group-hover:scale-110 transition-transform" />
                        <div className="text-sm font-black text-gray-900">
                          Order Food
                        </div>
                        <div className="text-[11px] font-medium text-gray-500 mt-0.5">
                          Browse restaurants
                        </div>
                      </Link>
                      <button
                        type="button"
                        onClick={() => openSection("addresses")}
                        className="text-left rounded-2xl bg-emerald-50/70 border border-emerald-100 p-4 hover:bg-emerald-100 transition group cursor-pointer"
                      >
                        <MapPin className="w-5 h-5 text-emerald-700 mb-2 group-hover:scale-110 transition-transform" />
                        <div className="text-sm font-black text-gray-900">
                          Add Address
                        </div>
                        <div className="text-[11px] font-medium text-gray-500 mt-0.5">
                          Faster checkout
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={onOpenWallet}
                        className="text-left rounded-2xl bg-amber-50/70 border border-amber-100 p-4 hover:bg-amber-100 transition group cursor-pointer"
                      >
                        <Wallet className="w-5 h-5 text-amber-600 mb-2 group-hover:scale-110 transition-transform" />
                        <div className="text-sm font-black text-gray-900">
                          OXRO Wallet
                        </div>
                        <div className="text-[11px] font-medium text-gray-500 mt-0.5">
                          Balance & top-up
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => openSection("support")}
                        className="text-left rounded-2xl bg-violet-50/70 border border-violet-100 p-4 hover:bg-violet-100 transition group cursor-pointer"
                      >
                        <Headphones className="w-5 h-5 text-violet-700 mb-2 group-hover:scale-110 transition-transform" />
                        <div className="text-sm font-black text-gray-900">
                          Get Help
                        </div>
                        <div className="text-[11px] font-medium text-gray-500 mt-0.5">
                          Chat or email us
                        </div>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 xl:grid-cols-5 gap-5">
                    <div className="xl:col-span-3 rounded-3xl border border-blue-100 bg-white p-5 sm:p-6 shadow-card">
                      <div className="flex items-center justify-between gap-3 mb-4">
                        <h3 className="text-base sm:text-lg font-black text-gray-900 font-display">
                          Recent orders
                        </h3>
                        <button
                          type="button"
                          onClick={() => openSection("orders")}
                          className="inline-flex items-center gap-1 text-xs font-black text-[#1E3A8A] hover:underline cursor-pointer"
                        >
                          View all <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      {orders.length > 0 ? (
                        <div className="space-y-3">
                          {orders.slice(0, 2).map((order, index) => (
                            <OrderCard
                              key={order.orderId || order.id || index}
                              order={order}
                              expanded={expandedOrderId === (order.orderId || order.id || index)}
                              onToggle={() => {
                                const key = order.orderId || order.id || index;
                                setExpandedOrderId((cur) => (cur === key ? null : key));
                              }}
                              onReorder={onReorder}
                            />
                          ))}
                        </div>
                      ) : (
                        <div className="rounded-2xl border border-dashed border-blue-200 bg-blue-50/40 p-6 text-center">
                          <Receipt className="w-8 h-8 text-[#1E3A8A] mx-auto mb-2" />
                          <p className="text-sm font-black text-gray-900">
                            No orders yet
                          </p>
                          <p className="text-xs text-gray-500 font-medium mt-1">
                            Your recent OXRO orders will appear here.
                          </p>
                          <Link
                            to="/home"
                            className="mt-4 inline-flex items-center gap-2 rounded-2xl bg-[#0A2540] px-4 py-2.5 text-xs font-black text-white hover:bg-[#1E3A8A] transition"
                          >
                            Order Food <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      )}
                    </div>

                    <div className="xl:col-span-2 rounded-3xl border border-blue-100 bg-gradient-to-br from-blue-50/80 via-white to-amber-50/50 p-5 sm:p-6 shadow-card">
                      <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-500 to-yellow-500 text-white flex items-center justify-center shadow-sm mb-3">
                        <Sparkles className="w-5 h-5" />
                      </div>
                      <h3 className="text-base font-black text-gray-900 font-display">
                        OXRO member privileges
                      </h3>
                      <p className="mt-1.5 text-xs sm:text-sm text-gray-600 font-medium leading-relaxed">
                        Exclusive offers, faster reorders and a wallet that keeps
                        every meal rewarding.
                      </p>
                      <ul className="mt-4 space-y-2 text-xs font-semibold text-gray-700">
                        <li className="flex items-center gap-2">
                          <Star className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                          Flat discounts & 1+1 offers
                        </li>
                        <li className="flex items-center gap-2">
                          <Star className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                          Zero-fee dineout tables
                        </li>
                        <li className="flex items-center gap-2">
                          <Star className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                          Saved addresses for quick checkout
                        </li>
                      </ul>
                    </div>
                  </div>
                </>
              )}

              {activeSection === "profile" && (
                <>
                  <SectionHeading
                    eyebrow="Profile"
                    title="Personal details"
                    subtitle="Keep your name and mobile number up to date for smoother orders and updates."
                  />
                  <div className="rounded-3xl border border-blue-100 bg-white p-5 sm:p-6 shadow-card">
                    <div className="flex items-center gap-4 pb-5 border-b border-gray-100">
                      <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#0A2540] via-[#1E3A8A] to-[#1D4ED8] text-white font-black text-xl flex items-center justify-center shadow-md shrink-0">
                        {getInitials(displayName)}
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-lg font-black text-gray-900 truncate">
                          {displayName}
                        </h3>
                        <p className="text-sm font-semibold text-gray-500 truncate">
                          {displayEmail}
                        </p>
                        <span className="mt-1 inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-emerald-700">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          Google / Email account
                        </span>
                      </div>
                    </div>

                    {profileError && (
                      <div
                        role="alert"
                        className="mt-5 flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-3.5 py-3 text-xs sm:text-sm font-semibold text-red-700"
                      >
                        <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                        <span>{profileError}</span>
                      </div>
                    )}
                    {profileSuccess && (
                      <div
                        role="status"
                        className="mt-5 flex items-start gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-xs sm:text-sm font-semibold text-emerald-700"
                      >
                        <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
                        <span>{profileSuccess}</span>
                      </div>
                    )}

                    <form onSubmit={handleSaveProfile} className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="profile-name" className={labelClass}>
                          Full Name
                        </label>
                        <div className="relative">
                          <User className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
                          <input
                            id="profile-name"
                            type="text"
                            autoComplete="name"
                            value={profileForm.name}
                            onChange={(e) =>
                              setProfileForm((prev) => ({ ...prev, name: e.target.value }))
                            }
                            placeholder="Your full name"
                            className={`${inputClass} pl-11`}
                          />
                        </div>
                      </div>
                      <div>
                        <label htmlFor="profile-phone" className={labelClass}>
                          Mobile Number
                        </label>
                        <div className="relative">
                          <Phone className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
                          <input
                            id="profile-phone"
                            type="tel"
                            inputMode="numeric"
                            autoComplete="tel"
                            value={profileForm.phone}
                            onChange={(e) =>
                              setProfileForm((prev) => ({ ...prev, phone: e.target.value }))
                            }
                            placeholder="10-digit mobile number"
                            className={`${inputClass} pl-11`}
                          />
                        </div>
                      </div>
                      <div className="sm:col-span-2">
                        <label className={labelClass}>Email Address</label>
                        <div className="relative">
                          <Mail className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
                          <input
                            type="email"
                            value={displayEmail === "No email on file" ? "" : displayEmail}
                            readOnly
                            className={`${inputClass} pl-11 pr-4 cursor-not-allowed text-gray-500`}
                          />
                        </div>
                        <p className="mt-1.5 text-[11px] font-medium text-gray-500">
                          Your email is your OXRO login and cannot be changed here.
                        </p>
                      </div>
                      <div className="sm:col-span-2 pt-1">
                        <button
                          type="submit"
                          disabled={profileSaving}
                          className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#0A2540] via-[#1E3A8A] to-[#1D4ED8] px-6 py-3 text-sm font-black text-white shadow-lg shadow-blue-900/15 hover:brightness-110 transition disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                        >
                          {profileSaving ? (
                            <>
                              <span className="w-4 h-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />
                              Saving...
                            </>
                          ) : (
                            <>
                              <Save className="w-4 h-4" />
                              Save Changes
                            </>
                          )}
                        </button>
                      </div>
                    </form>
                  </div>
                </>
              )}

              {activeSection === "orders" && (
                <>
                  <SectionHeading
                    eyebrow="Order History"
                    title="My Orders"
                    subtitle="Track recent cravings, open order details and reorder your favourites."
                    action={
                      <button
                        type="button"
                        onClick={refreshOrders}
                        className="inline-flex items-center gap-2 rounded-2xl border border-blue-100 bg-white px-4 py-2.5 text-xs font-black text-[#1E3A8A] hover:bg-blue-50 transition cursor-pointer shadow-xs"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        Refresh
                      </button>
                    }
                  />
                  {orders.length === 0 ? (
                    <div className="rounded-3xl border border-dashed border-blue-200 bg-white p-8 sm:p-12 text-center shadow-card">
                      <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-[#0A2540] to-[#1E3A8A] text-white flex items-center justify-center mx-auto mb-4 shadow-md">
                        <Receipt className="w-7 h-7" />
                      </div>
                      <h3 className="text-lg font-black text-gray-900 font-display">
                        No orders yet
                      </h3>
                      <p className="mt-1.5 text-sm text-gray-600 font-medium max-w-sm mx-auto">
                        Once you place an order, it will show up here with items and status.
                      </p>
                      <Link
                        to="/home"
                        className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#0A2540] to-[#1E3A8A] px-5 py-3 text-sm font-black text-white shadow-md hover:brightness-110 transition"
                      >
                        <Utensils className="w-4 h-4" />
                        Order Food
                      </Link>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {orders.map((order, index) => {
                        const key = order.orderId || order.id || index;
                        return (
                          <OrderCard
                            key={key}
                            order={order}
                            expanded={expandedOrderId === key}
                            onToggle={() =>
                              setExpandedOrderId((cur) => (cur === key ? null : key))
                            }
                            onReorder={onReorder}
                          />
                        );
                      })}
                    </div>
                  )}
                </>
              )}

              {activeSection === "addresses" && (
                <>
                  <SectionHeading
                    eyebrow="Saved Addresses"
                    title="Where should we deliver?"
                    subtitle="Save home, work and favourite spots for a quicker checkout."
                    action={
                      <div className="flex flex-wrap gap-2">
                        {onOpenLocationModal && (
                          <button
                            type="button"
                            onClick={onOpenLocationModal}
                            className="inline-flex items-center gap-2 rounded-2xl border border-blue-100 bg-white px-4 py-2.5 text-xs font-black text-[#1E3A8A] hover:bg-blue-50 transition cursor-pointer shadow-xs"
                          >
                            <MapPin className="w-3.5 h-3.5" />
                            Pick on map
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={openAddressForm}
                          className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#0A2540] to-[#1E3A8A] px-4 py-2.5 text-xs font-black text-white shadow-md hover:brightness-110 transition cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          Add Address
                        </button>
                      </div>
                    }
                  />

                  {showAddressForm && (
                    <form
                      onSubmit={saveAddress}
                      className="rounded-3xl border border-blue-100 bg-white p-5 sm:p-6 shadow-card space-y-4"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <h3 className="text-base sm:text-lg font-black text-gray-900 font-display">
                          {editingAddressId ? "Edit address" : "Add a new address"}
                        </h3>
                        <button
                          type="button"
                          onClick={closeAddressForm}
                          className="w-9 h-9 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 flex items-center justify-center transition cursor-pointer"
                          aria-label="Close address form"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      {addressError && (
                        <div
                          role="alert"
                          className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-3.5 py-3 text-xs sm:text-sm font-semibold text-red-700"
                        >
                          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                          <span>{addressError}</span>
                        </div>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className={labelClass}>Address Label</label>
                          <div className="flex gap-2">
                            {[
                              { id: "Home", icon: Home },
                              { id: "Work", icon: Briefcase },
                              { id: "Other", icon: MapPin },
                            ].map((option) => {
                              const Icon = option.icon;
                              const active = addressForm.label === option.id;
                              return (
                                <button
                                  key={option.id}
                                  type="button"
                                  onClick={() =>
                                    setAddressForm((prev) => ({
                                      ...prev,
                                      label: option.id,
                                    }))
                                  }
                                  className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-2xl border px-3 py-2.5 text-xs font-black transition cursor-pointer ${
                                    active
                                      ? "border-[#1E3A8A] bg-blue-50 text-[#1E3A8A]"
                                      : "border-gray-200 bg-gray-50/70 text-gray-600 hover:bg-white"
                                  }`}
                                >
                                  <Icon className="w-3.5 h-3.5" />
                                  {option.id}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                        <div>
                          <label htmlFor="addr-recipient" className={labelClass}>
                            Recipient Name
                          </label>
                          <input
                            id="addr-recipient"
                            type="text"
                            value={addressForm.recipientName}
                            onChange={(e) =>
                              setAddressForm((prev) => ({
                                ...prev,
                                recipientName: e.target.value,
                              }))
                            }
                            placeholder="Full name"
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label htmlFor="addr-phone" className={labelClass}>
                            Phone Number
                          </label>
                          <input
                            id="addr-phone"
                            type="tel"
                            inputMode="numeric"
                            value={addressForm.phoneNumber}
                            onChange={(e) =>
                              setAddressForm((prev) => ({
                                ...prev,
                                phoneNumber: e.target.value,
                              }))
                            }
                            placeholder="10-digit mobile number"
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label htmlFor="addr-pincode" className={labelClass}>
                            Pincode
                          </label>
                          <input
                            id="addr-pincode"
                            type="text"
                            inputMode="numeric"
                            maxLength={6}
                            value={addressForm.pincode}
                            onChange={(e) =>
                              setAddressForm((prev) => ({
                                ...prev,
                                pincode: e.target.value.replace(/\D/g, "").slice(0, 6),
                              }))
                            }
                            placeholder="6-digit pincode"
                            className={inputClass}
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label htmlFor="addr-flat" className={labelClass}>
                            Flat / House / Building
                          </label>
                          <input
                            id="addr-flat"
                            type="text"
                            value={addressForm.flat}
                            onChange={(e) =>
                              setAddressForm((prev) => ({ ...prev, flat: e.target.value }))
                            }
                            placeholder="Flat no., building name"
                            className={inputClass}
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label htmlFor="addr-street" className={labelClass}>
                            Street / Road
                          </label>
                          <input
                            id="addr-street"
                            type="text"
                            value={addressForm.street}
                            onChange={(e) =>
                              setAddressForm((prev) => ({ ...prev, street: e.target.value }))
                            }
                            placeholder="Street or road name"
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label htmlFor="addr-area" className={labelClass}>
                            Area / Locality
                          </label>
                          <input
                            id="addr-area"
                            type="text"
                            value={addressForm.area}
                            onChange={(e) =>
                              setAddressForm((prev) => ({ ...prev, area: e.target.value }))
                            }
                            placeholder="Area or locality"
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label htmlFor="addr-landmark" className={labelClass}>
                            Landmark (optional)
                          </label>
                          <input
                            id="addr-landmark"
                            type="text"
                            value={addressForm.landmark}
                            onChange={(e) =>
                              setAddressForm((prev) => ({
                                ...prev,
                                landmark: e.target.value,
                              }))
                            }
                            placeholder="Nearby landmark"
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label htmlFor="addr-city" className={labelClass}>
                            City
                          </label>
                          <input
                            id="addr-city"
                            type="text"
                            value={addressForm.city}
                            onChange={(e) =>
                              setAddressForm((prev) => ({ ...prev, city: e.target.value }))
                            }
                            placeholder="City"
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label htmlFor="addr-state" className={labelClass}>
                            State
                          </label>
                          <input
                            id="addr-state"
                            type="text"
                            value={addressForm.state}
                            onChange={(e) =>
                              setAddressForm((prev) => ({ ...prev, state: e.target.value }))
                            }
                            placeholder="State"
                            className={inputClass}
                          />
                        </div>
                      </div>

                      <label className="flex items-center gap-2.5 text-xs font-bold text-gray-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(addressForm.isDefault)}
                          onChange={(e) =>
                            setAddressForm((prev) => ({
                              ...prev,
                              isDefault: e.target.checked,
                            }))
                          }
                          className="w-4 h-4 rounded border-gray-300 accent-[#1E3A8A]"
                        />
                        Make this my default address
                      </label>

                      <div className="flex flex-wrap gap-3 pt-1">
                        <button
                          type="submit"
                          className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#0A2540] to-[#1E3A8A] px-5 py-3 text-sm font-black text-white shadow-md hover:brightness-110 transition cursor-pointer"
                        >
                          <Save className="w-4 h-4" />
                          {editingAddressId ? "Update Address" : "Save Address"}
                        </button>
                        <button
                          type="button"
                          onClick={closeAddressForm}
                          className="inline-flex items-center gap-2 rounded-2xl border border-gray-200 bg-white px-5 py-3 text-sm font-black text-gray-600 hover:bg-gray-50 transition cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  )}

                  {addresses.length === 0 ? (
                    <div className="rounded-3xl border border-dashed border-blue-200 bg-white p-8 sm:p-12 text-center shadow-card">
                      <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center mx-auto mb-4 shadow-md">
                        <MapPin className="w-7 h-7" />
                      </div>
                      <h3 className="text-lg font-black text-gray-900 font-display">
                        No saved addresses yet
                      </h3>
                      <p className="mt-1.5 text-sm text-gray-600 font-medium max-w-sm mx-auto">
                        Add your home or work address to breeze through checkout next time.
                      </p>
                      <button
                        type="button"
                        onClick={openAddressForm}
                        className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#0A2540] to-[#1E3A8A] px-5 py-3 text-sm font-black text-white shadow-md hover:brightness-110 transition cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        Add your first address
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {addresses.map((address) => {
                        const LabelIcon =
                          address.label === "Work"
                            ? Briefcase
                            : address.label === "Home"
                              ? Home
                              : MapPin;
                        return (
                          <div
                            key={address.id}
                            className={`rounded-3xl border bg-white p-5 shadow-card transition ${
                              address.isDefault
                                ? "border-emerald-200 ring-2 ring-emerald-100"
                                : "border-blue-100"
                            }`}
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex items-center gap-2.5">
                                <div className="w-10 h-10 rounded-2xl bg-blue-50 text-[#1E3A8A] flex items-center justify-center">
                                  <LabelIcon className="w-5 h-5" />
                                </div>
                                <div>
                                  <div className="flex items-center gap-2">
                                    <h3 className="text-sm font-black text-gray-900">
                                      {address.label || "Address"}
                                    </h3>
                                    {address.isDefault && (
                                      <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[9px] font-black uppercase tracking-wider text-emerald-700">
                                        Default
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-xs font-semibold text-gray-500 mt-0.5">
                                    {address.recipientName || displayName}
                                    {address.phoneNumber ? ` • ${address.phoneNumber}` : ""}
                                  </p>
                                </div>
                              </div>
                            </div>

                            <p className="mt-3 text-sm text-gray-600 font-medium leading-relaxed">
                              {[
                                address.flat,
                                address.street,
                                address.area,
                                address.landmark,
                                address.city,
                                address.state,
                                address.pincode,
                              ]
                                .filter(Boolean)
                                .join(", ")}
                            </p>

                            <div className="mt-4 pt-3 border-t border-gray-100 flex flex-wrap items-center gap-2">
                              {!address.isDefault && (
                                <button
                                  type="button"
                                  onClick={() => setDefaultAddress(address.id)}
                                  className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[11px] font-black text-emerald-700 hover:bg-emerald-100 transition cursor-pointer"
                                >
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  Set default
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => startEditAddress(address)}
                                className="inline-flex items-center gap-1.5 rounded-full border border-blue-100 bg-blue-50 px-3 py-1.5 text-[11px] font-black text-[#1E3A8A] hover:bg-blue-100 transition cursor-pointer"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => deleteAddress(address.id)}
                                className="inline-flex items-center gap-1.5 rounded-full border border-red-100 bg-red-50 px-3 py-1.5 text-[11px] font-black text-red-600 hover:bg-red-100 transition cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                Delete
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {defaultAddress && (
                    <p className="text-xs font-medium text-gray-500 flex items-start gap-2">
                      <MapPin className="w-3.5 h-3.5 text-[#1E3A8A] mt-0.5 shrink-0" />
                      Default delivery address:{" "}
                      <span className="font-bold text-gray-700">
                        {defaultAddress.label || "Address"} —{" "}
                        {[defaultAddress.flat, defaultAddress.area, defaultAddress.pincode]
                          .filter(Boolean)
                          .join(", ")}
                      </span>
                    </p>
                  )}
                </>
              )}

              {activeSection === "wallet" && (
                <>
                  <SectionHeading
                    eyebrow="OXRO Wallet"
                    title="Your wallet"
                    subtitle="Check your balance and recent wallet activity."
                    action={
                      <button
                        type="button"
                        onClick={loadWallet}
                        disabled={walletLoading}
                        className="inline-flex items-center gap-2 rounded-2xl border border-blue-100 bg-white px-4 py-2.5 text-xs font-black text-[#1E3A8A] hover:bg-blue-50 transition cursor-pointer shadow-xs disabled:opacity-60"
                      >
                        <RefreshCw
                          className={`w-3.5 h-3.5 ${walletLoading ? "animate-spin" : ""}`}
                        />
                        Refresh
                      </button>
                    }
                  />

                  <div className="rounded-[32px] bg-gradient-to-br from-[#0A2540] via-[#1E3A8A] to-[#1D4ED8] text-white p-6 sm:p-7 shadow-2xl relative overflow-hidden">
                    <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-white/10 blur-2xl pointer-events-none" />
                    <div className="relative z-10">
                      <div className="flex items-center justify-between gap-3">
                        <span className="inline-flex items-center gap-2 text-[11px] font-black uppercase tracking-wider text-white/80">
                          <Wallet className="w-4 h-4 text-amber-300" />
                          OXRO Wallet Balance
                        </span>
                        <Sparkles className="w-5 h-5 text-amber-300" />
                      </div>
                      <div className="mt-3 text-3xl sm:text-4xl font-black tracking-tight">
                        {walletLoading && !wallet ? "Loading..." : formatInr(walletBalance)}
                      </div>
                      <div className="mt-5 flex flex-wrap gap-3">
                        <button
                          type="button"
                          onClick={onOpenWallet}
                          className="inline-flex items-center gap-2 rounded-2xl bg-white text-[#0A2540] px-5 py-3 text-sm font-black shadow-lg hover:bg-blue-50 transition cursor-pointer"
                        >
                          Open OXRO Wallet
                          <ArrowRight className="w-4 h-4" />
                        </button>
                        {wallet?.totalCashback != null || wallet?.promoBalance != null ? (
                          <div className="inline-flex items-center gap-2 rounded-2xl bg-white/15 border border-white/25 px-4 py-3 text-xs font-bold text-white">
                            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                            Promo / cashback:{" "}
                            {formatInr(wallet.promoBalance || wallet.totalCashback || 0)}
                          </div>
                        ) : null}
                      </div>
                    </div>
                  </div>

                  <div className="rounded-3xl border border-blue-100 bg-white p-5 sm:p-6 shadow-card">
                    <h3 className="text-base sm:text-lg font-black text-gray-900 font-display mb-4">
                      Recent wallet activity
                    </h3>
                    {walletLoading && transactions.length === 0 ? (
                      <p className="text-sm font-medium text-gray-500">
                        Loading transactions...
                      </p>
                    ) : transactions.length === 0 ? (
                      <div className="rounded-2xl border border-dashed border-blue-200 bg-blue-50/40 p-6 text-center">
                        <Wallet className="w-8 h-8 text-[#1E3A8A] mx-auto mb-2" />
                        <p className="text-sm font-black text-gray-900">
                          No wallet transactions yet
                        </p>
                        <p className="text-xs text-gray-500 font-medium mt-1">
                          Top up or pay with your OXRO Wallet and activity will appear here.
                        </p>
                      </div>
                    ) : (
                      <ul className="divide-y divide-gray-100">
                        {transactions.map((txn, index) => {
                          const isCredit =
                            String(txn.type || "").toLowerCase() === "credit" ||
                            Number(txn.amount) > 0 && String(txn.direction || "").toLowerCase() === "credit";
                          const amount = Math.abs(Number(txn.amount) || 0);
                          return (
                            <li
                              key={txn.id || txn.transactionId || index}
                              className="py-3.5 flex items-center justify-between gap-4"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <div
                                  className={`w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 ${
                                    isCredit
                                      ? "bg-emerald-50 text-emerald-700"
                                      : "bg-blue-50 text-[#1E3A8A]"
                                  }`}
                                >
                                  {isCredit ? (
                                    <Plus className="w-4 h-4" />
                                  ) : (
                                    <ArrowRight className="w-4 h-4" />
                                  )}
                                </div>
                                <div className="min-w-0">
                                  <p className="text-sm font-bold text-gray-900 truncate">
                                    {txn.description ||
                                      txn.title ||
                                      (isCredit ? "Money added" : "Wallet payment")}
                                  </p>
                                  <p className="text-[11px] font-semibold text-gray-500">
                                    {formatDate(txn.createdAt || txn.timestamp || txn.date) ||
                                      "Recent"}
                                  </p>
                                </div>
                              </div>
                              <div
                                className={`text-sm font-black shrink-0 ${
                                  isCredit ? "text-emerald-700" : "text-gray-900"
                                }`}
                              >
                                {isCredit ? "+" : "-"}
                                {formatInr(amount)}
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                </>
              )}

              {activeSection === "support" && (
                <>
                  <SectionHeading
                    eyebrow="Help & Support"
                    title="We're here to help"
                    subtitle="Questions about an order, wallet or your account? Reach the OXRO team."
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="rounded-3xl border border-blue-100 bg-white p-5 shadow-card">
                      <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#0A2540] to-[#1E3A8A] text-white flex items-center justify-center shadow-sm mb-3">
                        <Sparkles className="w-5 h-5" />
                      </div>
                      <h3 className="text-base font-black text-gray-900 font-display">
                        Chat with OXRO AI
                      </h3>
                      <p className="mt-1 text-xs sm:text-sm text-gray-600 font-medium leading-relaxed">
                        Need a quick answer about offers, ordering or your account? Ask our AI assistant.
                      </p>
                      <button
                        type="button"
                        onClick={onOpenAIChat}
                        className="mt-4 inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#0A2540] to-[#1E3A8A] px-4 py-2.5 text-xs font-black text-white shadow-md hover:brightness-110 transition cursor-pointer"
                      >
                        Start a chat
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="rounded-3xl border border-blue-100 bg-white p-5 shadow-card">
                      <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center mb-3">
                        <Mail className="w-5 h-5" />
                      </div>
                      <h3 className="text-base font-black text-gray-900 font-display">
                        Email support
                      </h3>
                      <p className="mt-1 text-xs sm:text-sm text-gray-600 font-medium leading-relaxed">
                        Share your order ID or concern and our team will get back to you.
                      </p>
                      <a
                        href="mailto:info@oxro.in"
                        className="mt-4 inline-flex items-center gap-2 rounded-2xl border border-blue-100 bg-blue-50 px-4 py-2.5 text-xs font-black text-[#1E3A8A] hover:bg-blue-100 transition"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        info@oxro.in
                      </a>
                    </div>

                    <div className="rounded-3xl border border-blue-100 bg-white p-5 shadow-card">
                      <div className="w-11 h-11 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mb-3">
                        <Receipt className="w-5 h-5" />
                      </div>
                      <h3 className="text-base font-black text-gray-900 font-display">
                        Order help
                      </h3>
                      <p className="mt-1 text-xs sm:text-sm text-gray-600 font-medium leading-relaxed">
                        For an ongoing order, open My Orders to check the latest status and items.
                      </p>
                      <button
                        type="button"
                        onClick={() => openSection("orders")}
                        className="mt-4 inline-flex items-center gap-2 rounded-2xl border border-blue-100 bg-blue-50 px-4 py-2.5 text-xs font-black text-[#1E3A8A] hover:bg-blue-100 transition cursor-pointer"
                      >
                        <Receipt className="w-3.5 h-3.5" />
                        View My Orders
                      </button>
                    </div>

                    <div className="rounded-3xl border border-blue-100 bg-gradient-to-br from-blue-50/80 via-white to-amber-50/50 p-5 shadow-card">
                      <div className="w-11 h-11 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mb-3">
                        <Heart className="w-5 h-5" />
                      </div>
                      <h3 className="text-base font-black text-gray-900 font-display">
                        Policies & your data
                      </h3>
                      <p className="mt-1 text-xs sm:text-sm text-gray-600 font-medium leading-relaxed">
                        Review how OXRO handles your information or request account deletion.
                      </p>
                      <div className="mt-4 flex flex-wrap gap-2">
                        <Link
                          to="/privacy-policy"
                          className="inline-flex items-center gap-1.5 rounded-2xl border border-blue-100 bg-white px-3.5 py-2 text-[11px] font-black text-[#1E3A8A] hover:bg-blue-50 transition"
                        >
                          Privacy Policy
                        </Link>
                        <Link
                          to="/terms"
                          className="inline-flex items-center gap-1.5 rounded-2xl border border-blue-100 bg-white px-3.5 py-2 text-[11px] font-black text-[#1E3A8A] hover:bg-blue-50 transition"
                        >
                          Terms of Service
                        </Link>
                        <Link
                          to="/account-deletion"
                          className="inline-flex items-center gap-1.5 rounded-2xl border border-red-100 bg-red-50 px-3.5 py-2 text-[11px] font-black text-red-600 hover:bg-red-100 transition"
                        >
                          Delete Account
                        </Link>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-3xl border border-red-100 bg-white p-5 shadow-card flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                      <h3 className="text-sm font-black text-gray-900">
                        Sign out of this device
                      </h3>
                      <p className="text-xs text-gray-500 font-medium mt-0.5">
                        You can sign back in anytime with your email or Google account.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={onLogout}
                      className="inline-flex items-center justify-center gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-black text-red-600 hover:bg-red-100 transition cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Logout
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
