import React, { useState, useEffect } from 'react';
import {
  X,
  Mail,
  User,
  Phone,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  RotateCw,
  Sparkles
} from 'lucide-react';
import confetti from 'canvas-confetti';
import Logo from './Logo';
import {
  signup,
  login,
  loginWithGoogle,
  updateProfile,
  clearAuthSession
} from '../utils/authService';
import { triggerGoogleSignIn } from '../utils/googleAuthHelper';

export const AuthModal = ({
  isOpen,
  onClose,
  user,
  onLogin,
  onLogout,
  onUserUpdate,
  initialMode = 'login' // 'login' | 'signup'
}) => {
  const sanitizeMode = (m) => (m === 'signup' ? 'signup' : 'login');
  const [mode, setMode] = useState(() => sanitizeMode(initialMode));

  // Form Fields (Name & Email only)
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [profilePhone, setProfilePhone] = useState(user?.phone || '');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileError, setProfileError] = useState('');
  const [profileSuccess, setProfileSuccess] = useState('');

  // UI States
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isAlreadyRegistered, setIsAlreadyRegistered] = useState(false);
  const [justLoggedIn, setJustLoggedIn] = useState(false);

  // Sync mode when modal opens
  useEffect(() => {
    if (isOpen) {
      setMode(sanitizeMode(initialMode));
      setProfilePhone(user?.phone || '');
      setProfileError('');
      setProfileSuccess('');
      resetState();
    }
  }, [isOpen, initialMode, user?.phone]);

  const resetState = () => {
    setName('');
    setEmail('');
    setErrorMessage('');
    setSuccessMessage('');
    setIsAlreadyRegistered(false);
    setJustLoggedIn(false);
    setIsLoading(false);
  };

  if (!isOpen) return null;

  // 1. GOOGLE SIGN-IN HANDLER
  const handleGoogleSignIn = async () => {
    setErrorMessage('');
    setSuccessMessage('');
    setIsLoading(true);

    try {
      await triggerGoogleSignIn({
        onCredential: async (googleProfile) => {
          try {
            const result = await loginWithGoogle(googleProfile);
            setIsLoading(false);

            if (result.success && result.user) {
              setJustLoggedIn(true);
              setSuccessMessage(`Welcome back, ${result.user.name}!`);
              onLogin(result.user);
              try {
                confetti({
                  particleCount: 40,
                  spread: 70,
                  origin: { y: 0.6 }
                });
              } catch (err) {}
              setTimeout(() => {
                onClose();
              }, 700);
            } else {
              setErrorMessage(result.message || 'Google Sign-In failed. Please try again.');
            }
          } catch (apiErr) {
            setIsLoading(false);
            setErrorMessage(apiErr.message || 'Server error during Google authentication.');
          }
        },
        onError: (errMessage) => {
          setIsLoading(false);
          setErrorMessage(errMessage || 'Google Sign-In was cancelled or encountered an error.');
        }
      });
    } catch (err) {
      setIsLoading(false);
      setErrorMessage(err.message || 'Google authentication encountered an error.');
    }
  };

  // 2. NAME & EMAIL LOGIN / SIGNUP HANDLER
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');
    setIsAlreadyRegistered(false);

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanName || cleanName.length < 2) {
      setErrorMessage('Please enter your full name (at least 2 characters).');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!cleanEmail || !emailRegex.test(cleanEmail)) {
      setErrorMessage('Please enter a valid email address (e.g. name@example.com).');
      return;
    }

    setIsLoading(true);
    const result =
      mode === 'signup'
        ? await signup({ name: cleanName, email: cleanEmail })
        : await login({ name: cleanName, email: cleanEmail });
    setIsLoading(false);

    if (result.success && result.user) {
      setJustLoggedIn(true);
      setSuccessMessage(
        result.message ||
          (mode === 'signup'
            ? `Welcome to Oxro, ${result.user.name}!`
            : `Welcome back, ${result.user.name}!`)
      );
      onLogin(result.user);
      try {
        confetti({
          particleCount: mode === 'signup' ? 60 : 35,
          spread: 65,
          origin: { y: 0.6 }
        });
      } catch (err) {}
      setTimeout(() => {
        onClose();
      }, 700);
    } else {
      setIsAlreadyRegistered(Boolean(result.alreadyRegistered));
      setErrorMessage(result.message || 'Authentication failed. Please check your details and try again.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 xs:p-3 sm:p-4 bg-black/65 backdrop-blur-sm animate-fade-in overflow-y-auto">
      <div className="bg-white rounded-2xl xs:rounded-3xl max-w-md w-full p-4 xs:p-6 sm:p-8 shadow-2xl relative border border-gray-100 my-auto">

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-700 w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center transition active:scale-95 cursor-pointer"
          aria-label="Close dialog"
        >
          <X className="w-4 h-4" />
        </button>

        {user && !justLoggedIn ? (
          /* ================= ALREADY LOGGED IN USER PROFILE VIEW ================= */
          <div className="text-center py-3 sm:py-5">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-tr from-brand-orange to-amber-500 text-white flex items-center justify-center mx-auto mb-3 sm:mb-4 text-2xl sm:text-3xl font-black shadow-lg">
              {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
            </div>
            <h3 className="text-xl sm:text-2xl font-black text-gray-900 font-display">{user.name}</h3>
            <p className="text-xs text-gray-500 mt-1">{user.email}</p>
            <div className="inline-flex items-center gap-1 mt-2.5 px-3 py-1 rounded-full bg-blue-100 text-brand-orange text-xs font-bold">
              <CheckCircle2 className="w-3.5 h-3.5 text-brand-orange" />
              <span>Verified Oxro Member</span>
            </div>

            {/* Profile Mobile Number Form (Required for Placing Orders) */}
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const digits = profilePhone.replace(/\D/g, '');
                if (digits.length < 10 || digits.length > 15) {
                  setProfileError('Please enter a valid 10-digit mobile number.');
                  setProfileSuccess('');
                  return;
                }
                setProfileSaving(true);
                setProfileError('');
                setProfileSuccess('');
                const res = await updateProfile({ phone: profilePhone.trim() });
                setProfileSaving(false);
                if (res.ok && res.success && res.user) {
                  setProfilePhone(res.user.phone || profilePhone.trim());
                  setProfileSuccess('Mobile number saved to your profile!');
                  if (onUserUpdate) {
                    onUserUpdate(res.user);
                  } else if (onLogin) {
                    onLogin(res.user);
                  }
                } else {
                  setProfileError(res.message || 'Could not save mobile number.');
                }
              }}
              className="mt-5 text-left bg-gray-50 border border-gray-200 rounded-2xl p-3.5 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-bold text-gray-800 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-brand-orange" />
                  <span>Mobile Number</span>
                </label>
                {user.phone ? (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
                    Saved
                  </span>
                ) : (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                    Required to order
                  </span>
                )}
              </div>

              <div className="flex gap-2">
                <input
                  type="tel"
                  value={profilePhone}
                  onChange={(e) => {
                    setProfilePhone(e.target.value);
                    if (profileError) setProfileError('');
                    if (profileSuccess) setProfileSuccess('');
                  }}
                  placeholder="Enter 10-digit mobile number"
                  className="flex-1 min-w-0 px-3 py-2 text-xs sm:text-sm rounded-xl border border-gray-300 bg-white focus:outline-hidden focus:ring-2 focus:ring-brand-orange font-semibold text-gray-900"
                />
                <button
                  type="submit"
                  disabled={profileSaving}
                  className="px-3.5 py-2 rounded-xl bg-brand-orange hover:bg-blue-950 disabled:opacity-60 text-white text-xs font-bold transition active:scale-95 shrink-0 cursor-pointer"
                >
                  {profileSaving ? 'Saving...' : user.phone ? 'Update' : 'Save'}
                </button>
              </div>

              {profileError && (
                <p className="text-[11px] font-semibold text-red-600 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{profileError}</span>
                </p>
              )}
              {profileSuccess && (
                <p className="text-[11px] font-semibold text-emerald-700 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>{profileSuccess}</span>
                </p>
              )}
            </form>

            <div className="mt-5 sm:mt-6 space-y-3">
              <button
                onClick={onClose}
                className="w-full py-3 rounded-2xl bg-brand-orange text-white font-bold text-sm shadow hover:bg-blue-950 transition active:scale-95 min-h-[44px] cursor-pointer"
              >
                Continue Ordering
              </button>
              <button
                onClick={() => {
                  clearAuthSession();
                  onLogout();
                  onClose();
                }}
                className="w-full py-3 rounded-2xl border border-gray-200 text-gray-700 font-bold text-sm hover:bg-gray-50 transition active:scale-95 min-h-[44px] cursor-pointer"
              >
                Sign Out
              </button>
            </div>
          </div>
        ) : (
          /* ================= AUTHENTICATION MODAL (LOGIN & SIGNUP) ================= */
          <div>

            {/* Header Brand */}
            <div className="flex items-center gap-3 mb-5">
              <Logo size="md" />
              <div>
                <h3 className="font-extrabold text-xl text-gray-900 font-display">
                  {mode === 'login' ? 'Welcome to oxro' : 'Create an Account'}
                </h3>
                <p className="text-xs text-gray-500">
                  {mode === 'login'
                    ? 'Sign in to access your orders & saved addresses'
                    : 'Sign up to unlock exclusive discounts'}
                </p>
              </div>
            </div>

            {/* Error & Success Alerts */}
            {errorMessage && (
              <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2 animate-shake">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-500" />
                <div className="flex-1">
                  <span>{errorMessage}</span>
                  {isAlreadyRegistered && (
                    <button
                      type="button"
                      onClick={() => {
                        setMode('login');
                        setErrorMessage('');
                        setIsAlreadyRegistered(false);
                      }}
                      className="block mt-1.5 font-bold text-brand-orange underline hover:text-blue-700"
                    >
                      Sign In with this email &rarr;
                    </button>
                  )}
                </div>
              </div>
            )}

            {successMessage && (
              <div className="mb-4 p-3 rounded-xl bg-green-50 border border-green-200 text-green-800 text-xs flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-green-600" />
                <span>{successMessage}</span>
              </div>
            )}

            <div className="space-y-4">
              {mode === 'login' && (
                <>
                  {/* Official Google Sign-In Button */}
                  <button
                    type="button"
                    onClick={handleGoogleSignIn}
                    disabled={isLoading}
                    className="w-full flex items-center justify-center gap-3 py-3 px-4 rounded-2xl bg-white hover:bg-gray-50 border border-gray-300 hover:border-gray-400 text-gray-700 font-bold text-xs sm:text-sm shadow-xs hover:shadow-md transition-all active:scale-[0.99] cursor-pointer min-h-[46px] group"
                  >
                    <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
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
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                      />
                    </svg>
                    <span>Continue with Google</span>
                  </button>

                  {/* Divider */}
                  <div className="relative flex items-center justify-center my-2">
                    <div className="border-t border-gray-200 w-full" />
                    <span className="bg-white px-3 text-[11px] font-bold text-gray-400 uppercase tracking-wider shrink-0">
                      or continue with email
                    </span>
                    <div className="border-t border-gray-200 w-full" />
                  </div>
                </>
              )}

              {/* Name & Email Form (No OTP, No Password) */}
              <form onSubmit={handleSubmit} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Full Name</label>
                  <div className="relative">
                    <User className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Priya Sharma"
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-gray-200 text-xs font-medium focus:ring-2 focus:ring-brand-orange focus:outline-none min-h-[44px]"
                      required
                      disabled={isLoading}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Email Address</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-gray-200 text-xs font-medium focus:ring-2 focus:ring-brand-orange focus:outline-none min-h-[44px]"
                      required
                      disabled={isLoading}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className={`w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#0A2540] to-[#1E3A8A] hover:from-[#061830] hover:to-[#172554] text-white font-extrabold text-sm shadow-lg transition active:scale-95 flex items-center justify-center gap-1.5 min-h-[44px] cursor-pointer ${
                    isLoading ? 'opacity-70 cursor-not-allowed' : ''
                  }`}
                >
                  {isLoading ? (
                    <>
                      <RotateCw className="w-4 h-4 animate-spin" />
                      <span>{mode === 'signup' ? 'Creating Account...' : 'Signing In...'}</span>
                    </>
                  ) : mode === 'signup' ? (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Sign Up</span>
                    </>
                  ) : (
                    <>
                      <span>Sign In</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Toggle Between Login & Signup */}
            <div className="mt-4 sm:mt-5 text-center pt-3 border-t border-gray-100">
              <button
                type="button"
                onClick={() => {
                  setMode((prev) => (prev === 'login' ? 'signup' : 'login'));
                  resetState();
                }}
                className="text-xs text-gray-500 hover:text-brand-orange font-bold transition min-h-[36px] cursor-pointer"
              >
                {mode === 'signup'
                  ? 'Already have an account? Sign In'
                  : "Don't have an account? Create one"}
              </button>
            </div>

          </div>
        )}

      </div>
    </div>
  );
};

export default AuthModal;
