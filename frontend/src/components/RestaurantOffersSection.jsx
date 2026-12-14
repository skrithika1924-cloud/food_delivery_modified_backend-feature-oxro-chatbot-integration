import React, { useState, useEffect } from 'react';
import {
  Tag,
  Ticket,
  Percent,
  CheckCircle2,
  AlertCircle,
  Copy,
  Info,
  X,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Calendar,
  CreditCard,
  Check
} from 'lucide-react';
import { couponService } from '../utils/couponService';

export const RestaurantOffersSection = ({
  restaurant,
  cartSubtotal = 0,
  appliedCoupon = null,
  onApplyCoupon,
  onRemoveCoupon
}) => {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [manualCode, setManualCode] = useState('');
  const [applyingCode, setApplyingCode] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [copiedCode, setCopiedCode] = useState(null);
  const [selectedTermsCoupon, setSelectedTermsCoupon] = useState(null);

  // Fetch available coupons for this restaurant
  useEffect(() => {
    let isMounted = true;
    const fetchOffers = async () => {
      setLoading(true);
      try {
        const available = await couponService.getAvailableCoupons({
          restaurantId: restaurant?.id || restaurant?._id,
          subtotal: cartSubtotal
        });
        if (isMounted) {
          setCoupons(available || []);
        }
      } catch (err) {
        console.warn('Error fetching offers:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchOffers();
    return () => {
      isMounted = false;
    };
  }, [restaurant?.id, restaurant?._id, cartSubtotal]);

  // Handle manual code entry or clicking "Apply" on a card
  const handleApply = async (codeToApply) => {
    const code = (codeToApply || manualCode).trim().toUpperCase();
    if (!code) {
      setErrorMessage('Please enter a coupon code.');
      return;
    }

    setApplyingCode(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      const res = await couponService.applyCoupon({
        code,
        subtotal: cartSubtotal,
        restaurantId: restaurant?.id || restaurant?._id
      });

      setSuccessMessage(res.message || `Coupon '${code}' applied successfully!`);
      if (onApplyCoupon) {
        onApplyCoupon({
          code: res.coupon.code,
          discountAmount: res.discountAmount,
          coupon: res.coupon,
          finalSubtotal: res.finalSubtotal
        });
      }
      setManualCode('');
      setTimeout(() => setSuccessMessage(''), 4000);
    } catch (err) {
      setErrorMessage(err.message || 'Failed to apply coupon.');
      setTimeout(() => setErrorMessage(''), 5000);
    } finally {
      setApplyingCode(false);
    }
  };

  const handleRemove = async () => {
    if (!appliedCoupon?.code) return;
    try {
      await couponService.removeCoupon(appliedCoupon.code);
    } catch (err) {
      console.warn('Coupon removal notice:', err);
    }
    if (onRemoveCoupon) {
      onRemoveCoupon();
    }
    setSuccessMessage(`Coupon '${appliedCoupon.code}' removed.`);
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  const handleCopy = (code) => {
    navigator.clipboard?.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const formatDate = (isoStr) => {
    if (!isoStr) return 'Limited Period';
    try {
      const d = new Date(isoStr);
      return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
    } catch {
      return 'Limited Period';
    }
  };

  return (
    <section className="mt-6 sm:mt-8 bg-white rounded-3xl p-5 sm:p-7 border border-gray-200/90 shadow-sm relative overflow-hidden">
      {/* Decorative subtle ticket background notches */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-gray-100">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-1.5 rounded-xl bg-blue-100 text-brand-orange">
              <Ticket className="w-5 h-5 stroke-[2.5]" />
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-gray-900 font-display tracking-tight">
              Offers for You
            </h2>
            <span className="bg-blue-50 text-brand-orange text-[11px] font-black uppercase px-2.5 py-0.5 rounded-full border border-blue-200/80">
              {coupons.length} Available
            </span>
          </div>
          <p className="text-xs sm:text-sm text-gray-500 font-medium">
            Explore exclusive restaurant deals & coupon codes to save on your food order.
          </p>
        </div>

        {/* Manual Coupon Code Input Box */}
        <div className="w-full sm:w-auto min-w-[280px] max-w-md">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleApply();
            }}
            className="flex items-center gap-1.5 bg-gray-50 p-1.5 rounded-2xl border border-gray-200 focus-within:border-brand-orange focus-within:ring-2 focus-within:ring-blue-100 transition shadow-2xs"
          >
            <div className="pl-2 text-gray-400">
              <Tag className="w-4 h-4" />
            </div>
            <input
              type="text"
              placeholder="Enter coupon code"
              value={manualCode}
              onChange={(e) => {
                setManualCode(e.target.value.toUpperCase());
                setErrorMessage('');
              }}
              className="w-full bg-transparent text-xs sm:text-sm font-extrabold uppercase text-gray-900 placeholder:normal-case placeholder:font-normal placeholder:text-gray-400 focus:outline-none px-2 py-1"
            />
            <button
              type="submit"
              disabled={applyingCode || !manualCode.trim()}
              className="bg-brand-orange hover:bg-blue-950 disabled:opacity-40 disabled:hover:bg-brand-orange text-white text-xs font-black uppercase px-4 py-2 rounded-xl transition-all shadow-xs active:scale-95 cursor-pointer shrink-0"
            >
              {applyingCode ? 'Validating...' : 'Apply'}
            </button>
          </form>
        </div>
      </div>

      {/* Messages */}
      {successMessage && (
        <div className="mt-4 p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm font-bold flex items-center justify-between gap-3 animate-fade-in shadow-2xs">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{successMessage}</span>
          </div>
          <button
            onClick={() => setSuccessMessage('')}
            className="text-emerald-700 hover:text-emerald-900"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {errorMessage && (
        <div className="mt-4 p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-xs sm:text-sm font-bold flex items-center justify-between gap-3 animate-fade-in shadow-2xs">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{errorMessage}</span>
          </div>
          <button
            onClick={() => setErrorMessage('')}
            className="text-red-700 hover:text-red-900"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Applied Coupon Banner if Active */}
      {appliedCoupon && (
        <div className="mt-4 p-4 rounded-2xl bg-gradient-to-r from-blue-50 to-amber-50 border border-blue-200/90 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-brand-orange text-white flex items-center justify-center font-black shadow-xs shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-black uppercase text-brand-orange bg-white px-2 py-0.5 rounded-md border border-blue-200">
                  {appliedCoupon.code}
                </span>
                <span className="text-xs font-extrabold text-emerald-700 bg-emerald-100/80 px-2 py-0.5 rounded-md">
                  Active in Cart
                </span>
              </div>
              <p className="text-xs font-bold text-gray-800 mt-1">
                You're saving <span className="text-brand-orange font-black">₹{appliedCoupon.discountAmount}</span> on this order!
              </p>
            </div>
          </div>
          <button
            onClick={handleRemove}
            className="self-end sm:self-auto text-xs font-extrabold text-red-600 hover:text-red-700 bg-white hover:bg-red-50 border border-red-200 px-3.5 py-1.5 rounded-xl transition cursor-pointer active:scale-95 shadow-2xs"
          >
            Remove Coupon
          </button>
        </div>
      )}

      {/* Coupon Cards Grid */}
      <div className="mt-5">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-44 rounded-2xl bg-gray-100 animate-pulse border border-gray-200/60"
              />
            ))}
          </div>
        ) : coupons.length === 0 ? (
          <div className="text-center py-8 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
            <Ticket className="w-8 h-8 text-gray-400 mx-auto mb-2" />
            <p className="text-sm font-bold text-gray-700">No active offers for this restaurant right now</p>
            <p className="text-xs text-gray-500 mt-1">Check back soon for festive discounts and cashback promos!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {coupons.map((coupon) => {
              const isApplied = appliedCoupon?.code === coupon.code;
              const hasMinOrder = coupon.minOrderAmount && coupon.minOrderAmount > 0;
              const meetsMinOrder = !cartSubtotal || cartSubtotal >= (coupon.minOrderAmount || 0);

              return (
                <div
                  key={coupon.id || coupon.code}
                  className={`relative rounded-2xl bg-white border transition-all duration-200 flex flex-col justify-between overflow-hidden shadow-xs hover:shadow-md ${
                    isApplied
                      ? 'border-brand-orange ring-2 ring-blue-200/80 bg-blue-50/10'
                      : 'border-gray-200/90 hover:border-blue-300'
                  }`}
                >
                  {/* Left & Right Coupon ticket notch styling */}
                  <div className="absolute -left-2 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-[#faf8f5] border-r border-gray-200/90" />
                  <div className="absolute -right-2 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-[#faf8f5] border-l border-gray-200/90" />

                  {/* Card Content Top */}
                  <div className="p-4 sm:p-4.5">
                    {/* Header: Discount value prominent */}
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex items-center gap-1.5">
                        <span className="p-1 rounded-lg bg-blue-100 text-brand-orange">
                          {coupon.discountType === 'percentage' ? (
                            <Percent className="w-3.5 h-3.5 stroke-[3]" />
                          ) : (
                            <Tag className="w-3.5 h-3.5 stroke-[3]" />
                          )}
                        </span>
                        <span className="text-base sm:text-lg font-black text-brand-orange tracking-tight">
                          {coupon.discountType === 'percentage'
                            ? `${coupon.discountValue}% OFF`
                            : `₹${coupon.discountValue} OFF`}
                        </span>
                      </div>

                      {/* First Order or Special Pill */}
                      {coupon.firstOrderOnly && (
                        <span className="bg-amber-100 text-amber-900 text-[10px] font-black uppercase px-2 py-0.5 rounded-md">
                          1st Order
                        </span>
                      )}
                    </div>

                    {/* Offer Title & Description */}
                    <h3 className="text-xs sm:text-sm font-extrabold text-gray-900 leading-snug">
                      {coupon.title || `${coupon.discountValue}% Discount`}
                    </h3>
                    <p className="text-[11px] sm:text-xs text-gray-500 mt-1 line-clamp-2 leading-relaxed">
                      {coupon.description}
                    </p>

                    {/* Conditions / Metadata tags */}
                    <div className="mt-3 space-y-1.5 text-[11px] text-gray-600 border-t border-dashed border-gray-200 pt-2.5">
                      {hasMinOrder && (
                        <div className="flex items-center justify-between text-gray-500">
                          <span>Min order:</span>
                          <span className={`font-bold ${!meetsMinOrder && cartSubtotal > 0 ? 'text-amber-600' : 'text-gray-900'}`}>
                            ₹{coupon.minOrderAmount}
                          </span>
                        </div>
                      )}

                      {coupon.maxDiscountAmount && coupon.discountType === 'percentage' && (
                        <div className="flex items-center justify-between text-gray-500">
                          <span>Max discount:</span>
                          <span className="font-bold text-gray-900">₹{coupon.maxDiscountAmount}</span>
                        </div>
                      )}

                      {coupon.expiryDate && (
                        <div className="flex items-center justify-between text-gray-500">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3 text-gray-400" /> Valid till:
                          </span>
                          <span className="font-semibold text-gray-700">{formatDate(coupon.expiryDate)}</span>
                        </div>
                      )}

                      {coupon.applicablePaymentMethods && !coupon.applicablePaymentMethods.includes('all') && (
                        <div className="flex items-center justify-between text-gray-500">
                          <span className="flex items-center gap-1">
                            <CreditCard className="w-3 h-3 text-gray-400" /> Mode:
                          </span>
                          <span className="font-bold text-gray-800 uppercase text-[10px]">
                            {coupon.applicablePaymentMethods.join(', ')}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Card Bottom: Code + Apply Button */}
                  <div className="p-3 bg-gray-50/80 border-t border-gray-100 flex items-center justify-between gap-2">
                    {/* Coupon Code Pill */}
                    <div className="flex items-center gap-1.5 bg-white border border-dashed border-gray-300 rounded-lg px-2.5 py-1">
                      <span className="text-xs font-black uppercase text-gray-900 tracking-wider">
                        {coupon.code}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopy(coupon.code)}
                        className="text-gray-400 hover:text-gray-700 transition"
                        title="Copy code"
                      >
                        {copiedCode === coupon.code ? (
                          <Check className="w-3 h-3 text-emerald-600 stroke-[3]" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                      </button>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {/* View Terms Trigger */}
                      <button
                        type="button"
                        onClick={() => setSelectedTermsCoupon(coupon)}
                        className="text-[11px] font-bold text-gray-500 hover:text-gray-900 underline underline-offset-2 transition cursor-pointer px-1"
                      >
                        Terms
                      </button>

                      {/* Apply / Applied Button */}
                      {isApplied ? (
                        <button
                          type="button"
                          onClick={handleRemove}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black px-3 py-1.5 rounded-lg flex items-center gap-1 transition shadow-xs cursor-pointer active:scale-95"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Applied</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={applyingCode}
                          onClick={() => handleApply(coupon.code)}
                          className="bg-brand-orange hover:bg-blue-950 text-white text-xs font-black px-3.5 py-1.5 rounded-lg transition shadow-xs cursor-pointer active:scale-95 disabled:opacity-50"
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

      {/* Terms & Conditions Modal */}
      {selectedTermsCoupon && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl border border-gray-100 relative">
            <button
              onClick={() => setSelectedTermsCoupon(null)}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-600 transition"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 mb-3">
              <span className="p-2 rounded-xl bg-blue-100 text-brand-orange">
                <Ticket className="w-5 h-5 stroke-[2.5]" />
              </span>
              <div>
                <span className="text-[10px] uppercase font-black text-brand-orange tracking-widest">
                  Coupon Terms & Conditions
                </span>
                <h3 className="text-lg font-black text-gray-900 font-display">
                  {selectedTermsCoupon.code}
                </h3>
              </div>
            </div>

            <div className="bg-blue-50/70 p-3 rounded-2xl border border-blue-200/80 mb-4 text-xs">
              <p className="font-extrabold text-gray-900">{selectedTermsCoupon.title}</p>
              <p className="text-gray-600 mt-0.5">{selectedTermsCoupon.description}</p>
            </div>

            <div className="space-y-2 text-xs text-gray-700 max-h-60 overflow-y-auto pr-1">
              <div className="flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  <strong>Minimum Order:</strong> ₹{selectedTermsCoupon.minOrderAmount || 0} subtotal.
                </span>
              </div>

              {selectedTermsCoupon.maxDiscountAmount && (
                <div className="flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>
                    <strong>Maximum Discount:</strong> ₹{selectedTermsCoupon.maxDiscountAmount}.
                  </span>
                </div>
              )}

              {selectedTermsCoupon.firstOrderOnly && (
                <div className="flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <span>
                    <strong>Eligibility:</strong> Valid only on the first order per registered user account.
                  </span>
                </div>
              )}

              {selectedTermsCoupon.perCustomerUsageLimit && (
                <div className="flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>
                    <strong>Usage Limit:</strong> Can be applied up to {selectedTermsCoupon.perCustomerUsageLimit} times per customer.
                  </span>
                </div>
              )}

              {selectedTermsCoupon.terms && selectedTermsCoupon.terms.map((t, idx) => (
                <div key={idx} className="flex items-start gap-2">
                  <Check className="w-3.5 h-3.5 text-gray-400 shrink-0 mt-0.5" />
                  <span>{t}</span>
                </div>
              ))}
            </div>

            <div className="mt-6 flex items-center justify-end gap-2 border-t border-gray-100 pt-4">
              <button
                type="button"
                onClick={() => setSelectedTermsCoupon(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-gray-700 bg-gray-100 hover:bg-gray-200 transition"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const code = selectedTermsCoupon.code;
                  setSelectedTermsCoupon(null);
                  handleApply(code);
                }}
                className="px-5 py-2 rounded-xl text-xs font-black text-white bg-brand-orange hover:bg-blue-950 transition shadow-xs"
              >
                Apply Coupon Now
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default RestaurantOffersSection;
