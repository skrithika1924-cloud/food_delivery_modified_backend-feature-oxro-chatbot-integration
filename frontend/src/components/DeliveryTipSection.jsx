import React, { useState } from 'react';

const TIP_PRESETS = [20, 30, 50, 100];

export const DeliveryTipSection = ({
  tip = 0,
  setTip,
  className = '',
}) => {
  const [isCustom, setIsCustom] = useState(() => {
    return tip > 0 && !TIP_PRESETS.includes(tip);
  });
  const [customInput, setCustomInput] = useState(() => {
    return tip > 0 && !TIP_PRESETS.includes(tip) ? String(tip) : '';
  });

  const handleSelectPreset = (amt) => {
    if (!isCustom && tip === amt) {
      setTip(0);
    } else {
      setTip(amt);
      setIsCustom(false);
      setCustomInput('');
    }
  };

  const handleSelectCustom = () => {
    setIsCustom(true);
    if (customInput) {
      const val = parseInt(customInput, 10);
      setTip(!isNaN(val) && val >= 0 ? val : 0);
    } else {
      setTip(0);
    }
  };

  const handleCustomChange = (e) => {
    const valStr = e.target.value.replace(/[^0-9]/g, '');
    setCustomInput(valStr);
    const val = parseInt(valStr, 10);
    setTip(!isNaN(val) && val >= 0 ? val : 0);
  };

  const handleRemoveTip = () => {
    setTip(0);
    setIsCustom(false);
    setCustomInput('');
  };

  return (
    <div
      className={`w-full overflow-hidden rounded-2xl border border-blue-200/80 bg-white p-2.5 shadow-xs transition-all sm:p-3 ${className}`}
      role="region"
      aria-label="Thank your delivery partner"
    >
      <div className="flex items-center gap-2.5 sm:gap-3">
        <div className="relative flex shrink-0 items-center justify-center">
          <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-xl border border-blue-100 bg-blue-50/60 sm:h-[72px] sm:w-[72px]">
            <img
              src="/delivery-partner-tip.webp"
              alt="A delivery partner holding an order"
              className="h-full w-full object-contain"
              loading="lazy"
            />
          </div>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-extrabold leading-snug tracking-tight text-[#0A2540] sm:text-sm">
              Say thanks to your <span className="text-[#1E3A8A]">delivery partner</span>
            </h3>
            {tip > 0 && (
              <button
                type="button"
                onClick={handleRemoveTip}
                className="hidden shrink-0 rounded px-1 py-0.5 text-[10px] font-bold text-gray-400 transition hover:text-[#1E3A8A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A] sm:inline-block"
              >
                Remove
              </button>
            )}
          </div>

          <p className="mt-0.5 text-[10px] font-medium leading-snug text-gray-500 sm:text-[11px]">
            A small tip goes a long way.
          </p>

          <div className="mt-2 grid w-full grid-cols-5 gap-1.5" role="group" aria-label="Tip amounts">
            {TIP_PRESETS.map((amt) => {
              const isSelected = !isCustom && tip === amt;
              return (
                <button
                  key={amt}
                  type="button"
                  onClick={() => handleSelectPreset(amt)}
                  aria-pressed={isSelected}
                  className={`col-span-1 flex min-h-[32px] min-w-0 cursor-pointer items-center justify-center whitespace-nowrap rounded-lg border px-0.5 py-1.5 text-[10px] font-extrabold transition-all active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A] focus-visible:ring-offset-2 sm:px-1 sm:text-xs ${
                    isSelected
                      ? 'border-[#1E3A8A] bg-[#1E3A8A] text-white shadow-sm shadow-blue-900/20'
                      : 'border-gray-200/90 bg-[#FBFBFC] text-[#0A2540] hover:border-blue-300 hover:bg-blue-50/50'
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
              className={`col-span-1 flex min-h-[32px] min-w-0 cursor-pointer items-center justify-center whitespace-nowrap rounded-lg border px-0.5 py-1.5 text-[10px] font-extrabold transition-all active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A] focus-visible:ring-offset-2 sm:px-1 sm:text-xs ${
                isCustom
                  ? 'border-[#1E3A8A] bg-[#1E3A8A] text-white shadow-sm shadow-blue-900/20'
                  : 'border-gray-200/90 bg-[#FBFBFC] text-[#0A2540] hover:border-blue-300 hover:bg-blue-50/50'
              }`}
            >
              {isCustom && customInput ? `₹${customInput}` : 'Custom'}
            </button>
          </div>

          {tip > 0 && (
            <div className="mt-2 text-right sm:hidden">
              <button
                type="button"
                onClick={handleRemoveTip}
                className="rounded px-1 py-0.5 text-[10px] font-bold text-gray-400 transition hover:text-[#1E3A8A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A]"
              >
                Remove tip
              </button>
            </div>
          )}

          {isCustom && (
            <div className="mt-2.5 flex animate-in items-center gap-2 rounded-xl border border-blue-200 bg-blue-50/40 px-3 py-2 shadow-2xs duration-150 fade-in slide-in-from-top-1">
              <span className="text-xs font-extrabold text-[#1E3A8A] sm:text-sm">₹</span>
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={4}
                placeholder="Enter custom tip amount"
                value={customInput}
                onChange={handleCustomChange}
                aria-label="Custom tip amount"
                className="flex-1 bg-transparent text-xs font-bold text-gray-900 outline-none placeholder:font-normal placeholder:text-gray-400 sm:text-sm"
                autoFocus
              />
              {customInput && (
                <button
                  type="button"
                  onClick={() => {
                    setCustomInput('');
                    setTip(0);
                  }}
                  className="cursor-pointer rounded px-1.5 py-0.5 text-[10px] font-bold text-gray-400 hover:text-gray-700"
                >
                  Clear
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DeliveryTipSection;
