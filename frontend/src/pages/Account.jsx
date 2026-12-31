import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Heart,
  MapPin,
  Receipt,
  ShieldCheck,
  Sparkles,
  Utensils,
  Wallet,
} from "lucide-react";
import confetti from "canvas-confetti";
import Logo from "../components/Logo";
import { FoodBackgroundAnimation } from "../components/FoodBackgroundAnimation";
import {
  clearAuthSession,
  login,
  loginWithGoogle,
  signup,
} from "../utils/authService";
import { triggerGoogleSignIn } from "../utils/googleAuthHelper";
import AccountAuthCard from "./account/AccountAuthCard";
import AccountDashboard from "./account/AccountDashboard";

const FEATURES = [
  {
    icon: Receipt,
    title: "Orders in one place",
    text: "View recent orders, open details and reorder your favourites in a tap.",
    tint: "from-[#0A2540] to-[#1E3A8A]",
  },
  {
    icon: MapPin,
    title: "Faster checkout",
    text: "Save home, work and favourite addresses for quicker delivery.",
    tint: "from-emerald-500 to-teal-600",
  },
  {
    icon: Wallet,
    title: "OXRO Wallet",
    text: "Check your balance, view activity and top up without leaving your account.",
    tint: "from-amber-500 to-yellow-500",
  },
  {
    icon: Heart,
    title: "Made for you",
    text: "Manage your profile, preferences and support requests from one place.",
    tint: "from-rose-500 to-pink-600",
  },
];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Account({
  user,
  onUserChange,
  showToast,
  onOpenWallet,
  onOpenLocationModal,
  onOpenAIChat,
  onReorder,
}) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "" });
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    setError("");
    setSuccess("");
  }, [mode]);

  const handleFieldChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (error) setError("");
  };

  const finishLogin = (userData, message) => {
    setSuccess(message || `Welcome, ${userData?.name || "Foodie"}!`);
    showToast?.(message || `Welcome, ${userData?.name || "Foodie"}!`);
    onUserChange?.(userData);
    try {
      confetti({
        particleCount: mode === "signup" ? 55 : 35,
        spread: 65,
        origin: { y: 0.6 },
      });
    } catch {
      // confetti is optional
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const cleanName = form.name.trim();
    const cleanEmail = form.email.trim().toLowerCase();

    if (mode === "signup" && cleanName.length < 2) {
      setError("Please enter your full name (at least 2 characters).");
      return;
    }
    if (!cleanEmail || !EMAIL_REGEX.test(cleanEmail)) {
      setError("Please enter a valid email address (e.g. name@example.com).");
      return;
    }

    setLoading(true);
    try {
      const result =
        mode === "signup"
          ? await signup({ name: cleanName, email: cleanEmail })
          : await login({ name: cleanName, email: cleanEmail });

      if (result.success && result.user) {
        finishLogin(
          result.user,
          result.message ||
            (mode === "signup"
              ? `Welcome to OXRO, ${result.user.name}!`
              : `Welcome back, ${result.user.name}!`),
        );
      } else {
        setError(
          result.message ||
            (mode === "login"
              ? "We couldn't find an account with that email. Please sign up first."
              : "Could not create your account. Please try again."),
        );
      }
    } catch (err) {
      setError(err?.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError("");
    setSuccess("");
    setGoogleLoading(true);
    try {
      await triggerGoogleSignIn({
        onCredential: async (googleProfile) => {
          try {
            const result = await loginWithGoogle(googleProfile);
            setGoogleLoading(false);
            if (result.success && result.user) {
              finishLogin(
                result.user,
                result.message || `Welcome back, ${result.user.name}!`,
              );
            } else {
              setError(result.message || "Google Sign-In failed. Please try again.");
            }
          } catch (apiErr) {
            setGoogleLoading(false);
            setError(apiErr?.message || "Server error during Google authentication.");
          }
        },
        onError: (errMessage) => {
          setGoogleLoading(false);
          setError(errMessage || "Google Sign-In was cancelled or encountered an error.");
        },
      });
    } catch (err) {
      setGoogleLoading(false);
      setError(err?.message || "Google authentication encountered an error.");
    }
  };

  const handleLogout = () => {
    clearAuthSession();
    onUserChange?.(null);
    setMode("login");
    setForm({ name: "", email: "" });
    setError("");
    setSuccess("");
    showToast?.("Signed out successfully.");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (user) {
    return (
      <AccountDashboard
        user={user}
        onUserChange={onUserChange}
        onLogout={handleLogout}
        showToast={showToast}
        onOpenWallet={onOpenWallet}
        onOpenLocationModal={onOpenLocationModal}
        onOpenAIChat={onOpenAIChat}
        onReorder={onReorder}
      />
    );
  }

  return (
    <div className="min-h-screen bg-white overflow-hidden animate-fade-in pb-24">
      {/* HERO */}
      <section className="relative overflow-hidden pt-24 pb-14 sm:pt-28 sm:pb-20 lg:pt-32 lg:pb-24 hero-gradient text-white w-full">
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -top-32 -right-32 w-[450px] sm:w-[650px] h-[450px] sm:h-[650px] bg-[#1E3A8A]/25 rounded-full blur-[100px] sm:blur-[120px]" />
          <div className="absolute top-1/2 -left-40 w-[350px] sm:w-[500px] h-[350px] sm:h-[500px] bg-[#1D4ED8]/30 rounded-full blur-[80px] sm:blur-[100px]" />
          <div className="absolute top-24 left-[8%] w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-emerald-500/80 blur-[0.5px] rotate-45 animate-float opacity-70" />
          <div className="absolute top-48 left-[45%] w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-red-500/90 shadow-md animate-float-slow opacity-80" />
          <div className="absolute top-16 right-[25%] sm:right-[35%] w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-emerald-600/70 rotate-12 animate-float opacity-65" />
          <div className="absolute bottom-20 left-[30%] w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full bg-red-400/70 animate-pulse-subtle opacity-60" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
          <Link
            to="/home"
            className="mb-6 sm:mb-8 inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/15 backdrop-blur-md px-4 py-2 text-xs sm:text-sm font-bold text-white hover:bg-white/25 transition-all active:scale-95 shadow-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7 space-y-5 sm:space-y-7 text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-white text-[11px] sm:text-xs font-black uppercase tracking-wider shadow-sm">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-300 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-300" />
                </span>
                <span>MY OXRO ACCOUNT</span>
              </div>

              <h1 className="text-3xl xs:text-4xl sm:text-6xl xl:text-7xl font-black tracking-tight leading-[1.08] text-white font-display drop-shadow-md">
                Your cravings, <br />
                <span className="text-[#93C5FD]">all in one place.</span>
              </h1>

              <p className="text-sm sm:text-lg lg:text-xl text-white/95 max-w-xl font-medium leading-relaxed drop-shadow-sm">
                Sign in to track your orders, save delivery addresses, check
                your OXRO Wallet and manage your profile — fast, simple and
                secure.
              </p>

              <div className="pt-1 flex flex-wrap items-center gap-2 sm:gap-3 text-[11px] sm:text-xs font-bold text-white">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/15 backdrop-blur-sm border border-white/20">
                  <ShieldCheck className="w-3.5 h-3.5 text-amber-300" />
                  Secure sign-in
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/15 backdrop-blur-sm border border-white/20">
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  Faster checkout
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/15 backdrop-blur-sm border border-white/20">
                  <Heart className="w-3.5 h-3.5 text-amber-300" />
                  Member perks
                </span>
              </div>

              <div className="pt-1 flex flex-col xs:flex-row items-stretch xs:items-center gap-3">
                <Link
                  to="/home"
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white text-[#0A2540] px-6 py-3.5 text-sm sm:text-base font-black shadow-xl hover:bg-blue-50 hover:-translate-y-0.5 transition-all active:scale-95"
                >
                  <Utensils className="w-4 h-4 sm:w-5 sm:h-5" />
                  Order Food Online
                </Link>
                <Link
                  to="/dineout"
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white/15 border border-white/30 backdrop-blur-md text-white px-6 py-3.5 text-sm sm:text-base font-black hover:bg-white/25 hover:-translate-y-0.5 transition-all active:scale-95"
                >
                  Explore Dineout
                  <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
                </Link>
              </div>

              <div className="hidden sm:flex items-center gap-2.5 pt-2 text-xs font-semibold text-white/85">
                <Logo size="sm" />
                <span>One OXRO account for food delivery, dineout and wallet.</span>
              </div>
            </div>

            <div className="lg:col-span-5 w-full">
              <AccountAuthCard
                mode={mode}
                onModeChange={setMode}
                form={form}
                onFieldChange={handleFieldChange}
                onSubmit={handleSubmit}
                onGoogleSignIn={handleGoogleSignIn}
                loading={loading}
                googleLoading={googleLoading}
                error={error}
                success={success}
              />
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <div className="relative">
        <FoodBackgroundAnimation />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-100 text-[#1E3A8A] text-[11px] font-black uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              Inside your account
            </span>
            <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-gray-900 font-display">
              Everything you need, <span className="text-[#1E3A8A]">one login.</span>
            </h2>
            <p className="text-sm sm:text-base text-gray-600 font-medium leading-relaxed">
              Sign in once and pick up right where you left off — your orders,
              addresses, wallet and support are always ready.
            </p>
          </div>

          <div className="mt-8 sm:mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="rounded-3xl border border-blue-100/80 bg-white p-5 sm:p-6 shadow-card hover:shadow-card-hover hover:-translate-y-1 transition-all"
                >
                  <div
                    className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${feature.tint} text-white flex items-center justify-center shadow-md mb-4`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-black text-gray-900 font-display">
                    {feature.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-gray-600 font-medium leading-relaxed">
                    {feature.text}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-10 rounded-3xl border border-blue-100 bg-gradient-to-r from-blue-50 via-white to-amber-50/70 p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left shadow-card">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-white border border-blue-100 text-[#1E3A8A] flex items-center justify-center shadow-sm shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-black text-gray-900 font-display">
                  Need help with your account or an order?
                </h3>
                <p className="text-xs sm:text-sm text-gray-600 font-medium mt-0.5">
                  Our support team is happy to help you at info@oxro.in.
                </p>
              </div>
            </div>
            <Link
              to="/account-deletion"
              className="inline-flex items-center gap-2 rounded-2xl border border-blue-100 bg-white px-4 py-2.5 text-xs font-black text-[#1E3A8A] hover:bg-blue-50 transition shrink-0"
            >
              Account Deletion Policy
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
