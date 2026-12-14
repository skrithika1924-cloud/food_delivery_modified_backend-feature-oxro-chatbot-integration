import React, { useState } from 'react';
import {
  Mail,
  User,
  CheckCircle2,
  AlertCircle,
  RotateCw,
  Sparkles,
  ChevronLeft
} from 'lucide-react';
import confetti from 'canvas-confetti';
import Logo from './Logo';
import { signup } from '../utils/authService';

export const SignupPage = ({ onSignupSuccess, onSwitchToLogin, onBackToHome }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isAlreadyRegistered, setIsAlreadyRegistered] = useState(false);

  const handleCompleteSignup = async (e) => {
    if (e) e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');
    setIsAlreadyRegistered(false);

    if (!name.trim() || name.trim().length < 2) {
      setErrorMessage('Please enter your full name (minimum 2 characters).');
      return;
    }

    const trimmedEmail = email.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!trimmedEmail || !emailRegex.test(trimmedEmail)) {
      setErrorMessage('Please enter a valid email address (e.g. name@example.com).');
      return;
    }

    setIsLoading(true);
    const result = await signup({
      name: name.trim(),
      email: trimmedEmail
    });
    setIsLoading(false);

    if (result.success && result.user) {
      setSuccessMessage(`Welcome to Oxro, ${result.user.name}! Your account is ready.`);
      try {
        confetti({
          particleCount: 100,
          spread: 80,
          origin: { y: 0.5 }
        });
      } catch (err) {}

      setTimeout(() => {
        if (onSignupSuccess) {
          onSignupSuccess(result.user);
        }
      }, 1000);
    } else {
      setIsAlreadyRegistered(Boolean(result.alreadyRegistered));
      setErrorMessage(result.message || 'Failed to complete signup. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#EFF6FF] via-white to-[#E0F2FE] py-6 sm:py-12 px-3 xs:px-4 sm:px-6 lg:px-8 flex items-center justify-center relative overflow-hidden">
      <div className="absolute top-0 -left-20 w-80 h-80 bg-blue-200/40 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 -right-20 w-96 h-96 bg-red-200/40 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-4xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
        <div className="hidden lg:flex lg:col-span-5 flex-col justify-between space-y-8 pr-4">
          <div>
            <div className="flex items-center gap-2.5 mb-6">
              <Logo size="lg" />
              <div>
                <span className="text-3xl font-black text-gray-900 tracking-tight font-display">oxro</span>
                <span className="ml-2 text-xs font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-brand-orange text-white">
                  VIP Club
                </span>
              </div>
            </div>

            <h1 className="text-3xl xl:text-4xl font-black text-gray-900 font-display leading-tight mb-4">
              Hungry for something extraordinary?
            </h1>
            <p className="text-sm text-gray-600 leading-relaxed">
              Create an account with your name and email to enjoy exclusive discounts, lightning-fast delivery, and table reservations at 500+ top restaurants.
            </p>
          </div>

          <div className="space-y-4">
            <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-white/80 border border-blue-100/80 shadow-sm backdrop-blur-sm">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#0A2540] to-[#1E3A8A] text-white flex items-center justify-center shrink-0 shadow-md">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-sm text-gray-900">Flat ₹150 Off First Order</h4>
                <p className="text-xs text-gray-500 mt-0.5">Use welcome coupon code <strong className="text-brand-orange">OXROFIRST</strong> automatically upon signup.</p>
              </div>
            </div>
          </div>

          <div className="text-xs text-gray-400">
            Trusted by over 250,000+ foodies in Bengaluru & Mumbai.
          </div>
        </div>

        <div className="lg:col-span-7 bg-white rounded-2xl xs:rounded-3xl p-4 xs:p-6 sm:p-10 shadow-2xl border border-gray-100 relative">
          {onBackToHome && (
            <div className="mb-6 pb-4 border-b border-gray-100">
              <button
                type="button"
                onClick={onBackToHome}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-500 hover:text-brand-orange transition cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Back to Oxro</span>
              </button>
            </div>
          )}

          <div className="mb-6">
            <h2 className="text-2xl sm:text-3xl font-black text-gray-900 font-display">
              Create Your Account
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 mt-1">
              Enter your name and email to get started with Oxro.
            </p>
          </div>

          {errorMessage && (
            <div className="mb-5 p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2.5 animate-shake">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-500" />
              <div className="flex-1">
                <span>{errorMessage}</span>
                {isAlreadyRegistered && (
                  <button
                    type="button"
                    onClick={onSwitchToLogin}
                    className="block mt-2 font-bold text-brand-orange underline hover:text-blue-700"
                  >
                    Click here to Sign In now &rarr;
                  </button>
                )}
              </div>
            </div>
          )}

          {successMessage && (
            <div className="mb-5 p-3.5 rounded-2xl bg-green-50 border border-green-200 text-green-800 text-xs flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-green-600" />
              <span>{successMessage}</span>
            </div>
          )}

          <form onSubmit={handleCompleteSignup} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1.5">
                Full Name <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Rahul Sharma"
                  required
                  className="w-full pl-10 pr-4 py-3 rounded-2xl border border-gray-200 text-sm font-medium focus:border-brand-orange focus:ring-4 focus:ring-brand-orange/15 focus:outline-none transition min-h-[46px]"
                  disabled={isLoading}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1.5">
                Email Address <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  required
                  className="w-full pl-10 pr-4 py-3 rounded-2xl border border-gray-200 text-sm font-medium focus:border-brand-orange focus:ring-4 focus:ring-brand-orange/15 focus:outline-none transition min-h-[46px]"
                  disabled={isLoading}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className={`w-full py-3.5 rounded-2xl bg-gradient-to-r from-brand-orange to-blue-800 hover:from-[#061830] hover:to-[#172554] text-white font-extrabold text-sm shadow-lg shadow-blue-900/25 transition-all duration-200 active:scale-98 flex items-center justify-center gap-2 min-h-[48px] cursor-pointer ${
                isLoading ? 'opacity-70 cursor-not-allowed' : ''
              }`}
            >
              {isLoading ? (
                <>
                  <RotateCw className="w-4 h-4 animate-spin" />
                  <span>Creating Your Account...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Complete Signup & Start Ordering</span>
                </>
              )}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-gray-100 text-center">
            <span className="text-xs text-gray-500 font-medium">Already have an account? </span>
            <button
              type="button"
              onClick={onSwitchToLogin}
              className="text-xs font-bold text-brand-orange hover:text-blue-700 underline transition cursor-pointer"
            >
              Sign In to Oxro
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignupPage;
