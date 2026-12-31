import React from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Lock,
  Mail,
  Sparkles,
  User,
} from "lucide-react";
import Logo from "../../components/Logo";

export default function AccountAuthCard({
  mode,
  onModeChange,
  form,
  onFieldChange,
  onSubmit,
  onGoogleSignIn,
  loading,
  googleLoading,
  error,
  success,
}) {
  const isSignup = mode === "signup";
  const busy = loading || googleLoading;

  return (
    <div className="w-full max-w-[440px] mx-auto lg:ml-auto bg-white rounded-[32px] p-6 sm:p-8 shadow-2xl border border-white/50 text-gray-900">
      <div className="flex items-center justify-between gap-3">
        <Link to="/home" className="flex items-center gap-2.5" aria-label="oxro home">
          <Logo size="md" />
          <span className="text-2xl font-black tracking-tight text-[#0A2540] font-display lowercase">
            oxro
          </span>
        </Link>
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-50 border border-blue-100 text-[10px] font-black uppercase tracking-wider text-[#1E3A8A]">
          <Lock className="w-3 h-3" />
          Secure Account
        </span>
      </div>

      <div className="mt-5">
        <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-[#0A2540] font-display leading-tight">
          {isSignup ? "Create your OXRO account" : "Welcome back to OXRO"}
        </h2>
        <p className="mt-2 text-sm text-gray-600 font-medium leading-relaxed">
          {isSignup
            ? "Save your addresses, track orders and make every craving one tap away."
            : "Sign in to view your orders, saved addresses, wallet and profile."}
        </p>
      </div>

      <div
        className="mt-5 grid grid-cols-2 gap-1 rounded-2xl bg-gray-100 p-1"
        role="tablist"
        aria-label="Account access mode"
      >
        <button
          type="button"
          role="tab"
          aria-selected={!isSignup}
          onClick={() => onModeChange("login")}
          className={`py-2.5 rounded-xl text-sm font-black transition-all cursor-pointer ${
            !isSignup
              ? "bg-white text-[#0A2540] shadow-sm"
              : "text-gray-500 hover:text-[#0A2540]"
          }`}
        >
          Sign In
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={isSignup}
          onClick={() => onModeChange("signup")}
          className={`py-2.5 rounded-xl text-sm font-black transition-all cursor-pointer ${
            isSignup
              ? "bg-white text-[#0A2540] shadow-sm"
              : "text-gray-500 hover:text-[#0A2540]"
          }`}
        >
          Sign Up
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-3.5 py-3 text-xs sm:text-sm font-semibold text-red-700"
        >
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div
          role="status"
          className="mt-4 flex items-start gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-xs sm:text-sm font-semibold text-emerald-700"
        >
          <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      <button
        type="button"
        onClick={onGoogleSignIn}
        disabled={busy}
        className="mt-5 w-full inline-flex items-center justify-center gap-3 rounded-2xl border border-gray-200 bg-white px-4 py-3.5 text-sm font-bold text-gray-800 hover:bg-gray-50 hover:border-blue-200 transition-all active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer shadow-xs"
      >
        <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
          />
          <path
            fill="#34A853"
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
          />
          <path
            fill="#FBBC05"
            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
          />
          <path
            fill="#EA4335"
            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
          />
        </svg>
        {googleLoading ? "Connecting to Google..." : "Continue with Google"}
      </button>

      <div className="mt-5 flex items-center gap-3">
        <span className="h-px flex-1 bg-gray-200" />
        <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
          or use email
        </span>
        <span className="h-px flex-1 bg-gray-200" />
      </div>

      <form onSubmit={onSubmit} className="mt-5 space-y-3.5" noValidate>
        {isSignup && (
          <div>
            <label
              htmlFor="account-name"
              className="block text-xs font-black uppercase tracking-wider text-gray-600 mb-1.5"
            >
              Full Name
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                id="account-name"
                name="name"
                type="text"
                autoComplete="name"
                value={form.name}
                onChange={(e) => onFieldChange("name", e.target.value)}
                placeholder="e.g. Priya Sharma"
                className="w-full rounded-2xl border border-gray-200 bg-gray-50/70 py-3.5 pl-11 pr-4 text-sm font-semibold text-gray-900 placeholder:text-gray-400 outline-none transition focus:border-[#1E3A8A] focus:bg-white focus:ring-4 focus:ring-blue-100"
              />
            </div>
          </div>
        )}

        <div>
          <label
            htmlFor="account-email"
            className="block text-xs font-black uppercase tracking-wider text-gray-600 mb-1.5"
          >
            Email Address
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              id="account-email"
              name="email"
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={(e) => onFieldChange("email", e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-2xl border border-gray-200 bg-gray-50/70 py-3.5 pl-11 pr-4 text-sm font-semibold text-gray-900 placeholder:text-gray-400 outline-none transition focus:border-[#1E3A8A] focus:bg-white focus:ring-4 focus:ring-blue-100"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={busy}
          className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#0A2540] via-[#1E3A8A] to-[#1D4ED8] px-5 py-3.5 text-sm font-black text-white shadow-lg shadow-blue-900/20 hover:brightness-110 transition-all active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
        >
          {loading ? (
            <>
              <span className="w-4 h-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />
              {isSignup ? "Creating Account..." : "Signing In..."}
            </>
          ) : (
            <>
              {isSignup ? "Create Account" : "Sign In"}
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>

      <p className="mt-4 text-center text-xs text-gray-500 font-medium">
        {isSignup
          ? "Already have an OXRO account? "
          : "New to OXRO? "}
        <button
          type="button"
          onClick={() => onModeChange(isSignup ? "login" : "signup")}
          className="font-black text-[#1E3A8A] hover:underline cursor-pointer"
        >
          {isSignup ? "Sign in instead" : "Create an account"}
        </button>
      </p>

      <div className="mt-5 rounded-2xl bg-blue-50/70 border border-blue-100 px-3.5 py-3 text-[11px] sm:text-xs text-gray-600 font-medium leading-relaxed flex items-start gap-2">
        <Sparkles className="w-3.5 h-3.5 text-[#1E3A8A] mt-0.5 shrink-0" />
        <span>
          No password to remember — OXRO signs you in with your email address.
          By continuing you agree to our{" "}
          <Link to="/terms" className="font-bold text-[#1E3A8A] hover:underline">
            Terms
          </Link>{" "}
          and{" "}
          <Link
            to="/privacy-policy"
            className="font-bold text-[#1E3A8A] hover:underline"
          >
            Privacy Policy
          </Link>
          .
        </span>
      </div>
    </div>
  );
}
