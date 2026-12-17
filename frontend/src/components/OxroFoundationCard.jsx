import React, { useState } from 'react';
import { Heart, AlertCircle } from 'lucide-react';

const FOUNDATION_PRESETS = [20, 30, 50, 100];

export const OxroFoundationCard = ({
  donation = 0,
  setDonation,
  className = ''
}) => {
  const [isCustom, setIsCustom] = useState(() => {
    return donation > 0 && !FOUNDATION_PRESETS.includes(donation);
  });
  const [customInput, setCustomInput] = useState(() => {
    return donation > 0 && !FOUNDATION_PRESETS.includes(donation) ? String(donation) : '';
  });
  const [validationError, setValidationError] = useState('');

  const handleSelectPreset = (amt) => {
    setValidationError('');
    if (!isCustom && donation === amt) {
      setDonation(0);
    } else {
      setDonation(amt);
      setIsCustom(false);
      setCustomInput('');
    }
  };

  const handleSelectCustom = () => {
    setIsCustom(true);
    if (customInput) {
      validateAndSet(customInput);
    } else {
      setDonation(0);
      setValidationError('');
    }
  };

  const validateAndSet = (valStr) => {
    if (!valStr || valStr.trim() === '') {
      setValidationError('Please enter a donation amount');
      setDonation(0);
      return;
    }
    const val = parseInt(valStr, 10);
    if (isNaN(val) || val <= 0) {
      setValidationError('Donation amount must be at least ₹1');
      setDonation(0);
    } else if (val > 50000) {
      setValidationError('Maximum donation amount is ₹50,000');
      setDonation(0);
    } else {
      setValidationError('');
      setDonation(val);
    }
  };

  const handleCustomChange = (e) => {
    const valStr = e.target.value.replace(/[^0-9]/g, '');
    setCustomInput(valStr);
    validateAndSet(valStr);
  };

  const handleRemoveDonation = () => {
    setDonation(0);
    setIsCustom(false);
    setCustomInput('');
    setValidationError('');
  };

  return (
    <div
      className={`w-full max-w-full bg-white rounded-2xl border border-blue-200/80 shadow-xs hover:shadow-sm p-3.5 sm:p-4 overflow-hidden transition-all ${className}`}
      role="region"
      aria-label="OXRO Foundation Donation"
    >
      <div className="flex flex-col gap-3">
        
        <div className="flex items-center gap-3">
          <div className="relative shrink-0">
            <div className="w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-xl overflow-hidden bg-blue-50/60 flex items-center justify-center border border-blue-100 shadow-2xs">
              <img
                src="/oxro-foundation-kids.webp"
                alt="OXRO Foundation - Good Food. Brighter Futures."
                className="w-full h-full object-cover object-center"
                loading="lazy"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = '/delivery-partner-tip.webp';
                }}
              />
            </div>
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-1.5 flex-wrap min-w-0">
                <h3 className="font-display font-black text-sm sm:text-base text-[#0A2540] tracking-tight leading-tight">
                  <span>OXRO </span>
                  <span className="text-[#1E3A8A]">Foundation</span>
                </h3>
                <span className="inline-flex items-center px-1.5 py-0.5 rounded-full bg-blue-50 border border-blue-200/70 text-[#1E3A8A] text-[9px] font-black uppercase tracking-wider">
                  Initiative
                </span>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {donation > 0 && (
                  <button
                    type="button"
                    onClick={handleRemoveDonation}
                    className="text-[11px] font-bold text-gray-400 hover:text-[#1E3A8A] transition cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#1E3A8A] rounded px-1 py-0.5"
                  >
                    Remove
                  </button>
                )}
                <Heart
                  className="w-4 h-4 fill-[#1E3A8A] text-[#1E3A8A] shrink-0"
                  aria-label="Support OXRO Foundation"
                  role="img"
                />
              </div>
            </div>

            <p className="font-display font-extrabold text-xs sm:text-[13px] text-gray-900 tracking-tight mt-1">
              Good Food. Brighter Futures.
            </p>

            <p className="text-[11px] sm:text-xs text-gray-500 font-normal mt-0.5 leading-snug">
              Your small contribution can help provide nutritious meals to people in need across India.
            </p>
          </div>
        </div>

        <div
          className="grid grid-cols-5 gap-1.5 sm:gap-2 w-full"
          role="group"
          aria-label="Donation preset amounts"
        >
          {FOUNDATION_PRESETS.map((amt) => {
            const isSelected = !isCustom && donation === amt;
            return (
              <button
                key={amt}
                type="button"
                onClick={() => handleSelectPreset(amt)}
                aria-pressed={isSelected}
                className={`min-w-0 py-2 px-1.5 rounded-xl border font-display text-xs sm:text-sm font-extrabold transition-all active:scale-95 cursor-pointer min-h-[38px] flex items-center justify-center whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A] focus-visible:ring-offset-2 select-none shadow-2xs ${
                  isSelected
                    ? 'bg-[#1E3A8A] text-white border-[#1E3A8A] shadow-sm shadow-blue-900/20'
                    : 'bg-[#FBFBFC] text-gray-800 border-gray-200/90 hover:border-blue-300 hover:bg-blue-50/40'
                }`}
              >
                ₹{amt}
              </button>
            );
          })}

          <button
            type="button"
            onClick={handleSelectCustom}
            aria-pressed={isCustom}
            className={`min-w-0 py-2 px-1.5 rounded-xl border font-display text-xs sm:text-sm font-extrabold transition-all active:scale-95 cursor-pointer min-h-[38px] flex items-center justify-center whitespace-nowrap tracking-normal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A] focus-visible:ring-offset-2 select-none shadow-2xs ${
              isCustom
                ? 'bg-[#1E3A8A] text-white border-[#1E3A8A] shadow-sm shadow-blue-900/20'
                : 'bg-[#FBFBFC] text-gray-800 border-gray-200/90 hover:border-blue-300 hover:bg-blue-50/40'
            }`}
          >
            {isCustom && customInput && !validationError ? `₹${customInput}` : 'Custom'}
          </button>
        </div>

          {/* Custom Input Field with Inline Validation Feedback */}
          {isCustom && (
            <div className="mt-3 space-y-1.5 animate-in fade-in slide-in-from-top-1 duration-150">
              <div
                className={`flex items-center gap-2 bg-gray-50 px-3.5 py-2.5 rounded-xl sm:rounded-2xl border shadow-2xs transition-all ${
                  validationError
                    ? 'border-red-400 bg-red-50/30'
                    : 'border-blue-300 focus-within:border-[#1E3A8A] focus-within:ring-2 focus-within:ring-blue-200'
                }`}
              >
                <span className="font-display text-sm sm:text-base font-black text-[#1E3A8A]">₹</span>
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={5}
                  placeholder="Enter amount (e.g. 150)"
                  value={customInput}
                  onChange={handleCustomChange}
                  className="flex-1 font-display text-xs sm:text-sm md:text-base font-bold text-gray-900 bg-transparent outline-none placeholder:text-gray-400 placeholder:font-normal"
                  autoFocus
                  aria-label="Custom contribution amount in rupees"
                  aria-invalid={!!validationError}
                />
                {customInput && (
                  <button
                    type="button"
                    onClick={() => {
                      setCustomInput('');
                      setDonation(0);
                      setValidationError('');
                    }}
                    className="text-xs font-bold text-gray-400 hover:text-gray-700 px-2 py-0.5 rounded cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>

              {/* Inline Validation Error Message */}
              {validationError && (
                <div className="flex items-center gap-1.5 text-xs font-semibold text-red-600 px-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{validationError}</span>
                </div>
              )}
            </div>
          )}

          {/* Active Donation Acknowledgment Badge */}
          {donation > 0 && !validationError && (
            <div className="mt-3.5 flex items-center justify-between px-3.5 py-2.5 rounded-xl sm:rounded-2xl bg-blue-50/90 border border-blue-200/80 text-xs sm:text-sm font-bold text-[#0A2540] animate-in fade-in duration-150">
              <div className="flex items-center gap-2 truncate">
                <Heart className="w-4 h-4 fill-[#1E3A8A] text-[#1E3A8A] shrink-0" />
                <span className="truncate">₹{donation} contribution added to nourish children</span>
              </div>
              <button
                type="button"
                onClick={handleRemoveDonation}
                className="text-xs font-black text-[#1E3A8A] hover:underline cursor-pointer shrink-0 ml-2"
              >
                Remove
              </button>
            </div>
          )}
      </div>
    </div>
  );
};

export default OxroFoundationCard;
