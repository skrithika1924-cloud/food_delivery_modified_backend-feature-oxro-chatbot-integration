import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  ShieldCheck,
  CreditCard,
  Banknote,
  MapPin,
  Phone,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  Lock,
  ArrowRight,
  ShoppingBag,
  Sparkles,
  Building,
  HelpCircle,
  Wallet,
  Tag
} from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  createPaymentOrder,
  verifyPayment,
  launchRazorpayCheckout,
  getRazorpayConfig,
  simulateOrderPayment
} from '../utils/razorpayService.js';
import { calculateSmallCartFee } from '../utils/cartFeeService.js';
import {
  calculateDeliveryFeeFromDistance,
  calculateOrderFees,
  findMatchingRestaurant,
  resolveDistanceKm
} from '../utils/pricing.js';
import { RESTAURANTS } from '../data/mockData.js';
import { getStoredUser } from '../utils/authService.js';
import { getWalletBalance, payWithWallet } from '../utils/walletService.js';
import { couponService } from '../utils/couponService.js';
import BillSummaryCard, { OrderBillDetails } from './BillSummaryCard.jsx';

export const CheckoutModal = ({
  isOpen,
  onClose,
  cartItems = [],
  deliveryAddress,
  locationDetails = null,
  restaurants = [],
  user = null,
  onOpenProfile,
  onOpenSettings,
  onOpenLocationModal,
  couponCode = '',
  appliedDiscount = 0,
  tip = 0,
  donation = 0,
  onCheckoutSuccess,
  onClearCart,
  onApplyCoupon,
  onRemoveCoupon
}) => {
  // Payment methods: 'online_razorpay' | 'cod'
  const [paymentMethod, setPaymentMethod] = useState('online_razorpay');
  const [addressInput, setAddressInput] = useState('');
  const [isEditingAddress, setIsEditingAddress] = useState(true);
  const [addressError, setAddressError] = useState('');

  // Customer contact info (synced from logged-in profile)
  const storedUser = user || getStoredUser();
  const [customerName, setCustomerName] = useState(storedUser?.name || '');
  const [customerEmail, setCustomerEmail] = useState(storedUser?.email || '');
  const [customerPhone, setCustomerPhone] = useState(storedUser?.phone || '');
  const activeProfilePhone = String(user?.phone || storedUser?.phone || customerPhone || '').trim();
  const hasProfileMobile = Boolean(user || storedUser) && activeProfilePhone.replace(/\D/g, '').length >= 10;

  // UI state machine: 'idle' | 'initiating' | 'processing_verification' | 'success' | 'failed' | 'cancelled'
  const [paymentState, setPaymentState] = useState('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [paymentReference, setPaymentReference] = useState('');
  const [razorpayKeyId, setRazorpayKeyId] = useState('');
  const [lastOrderId, setLastOrderId] = useState(null);

  // Tip state initialized from prop, editable directly in payment modal
  const [currentTip, setCurrentTip] = useState(tip);
  const [walletBalance, setWalletBalance] = useState(0);
  const [useWalletBalance, setUseWalletBalance] = useState(false);
  const [walletUsageMode, setWalletUsageMode] = useState('full'); // 'full' | 'partial'
  const [customWalletInput, setCustomWalletInput] = useState('');

  // Interactive Coupon State in Checkout
  const [checkoutCouponCode, setCheckoutCouponCode] = useState(couponCode || '');
  const [checkoutDiscount, setCheckoutDiscount] = useState(appliedDiscount || 0);
  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState('');
  const [couponSuccess, setCouponSuccess] = useState('');
  const [isValidatingCoupon, setIsValidatingCoupon] = useState(false);

  // Cash on Delivery (COD) Change & Extra Cash Preferences
  const [codOption, setCodOption] = useState('exact'); // 'exact' | 'extra_cash'
  const [codCashTendered, setCodCashTendered] = useState('');
  const [codChangeToWallet, setCodChangeToWallet] = useState(true);

  useEffect(() => {
    setCheckoutCouponCode(couponCode || '');
    setCheckoutDiscount(Number(appliedDiscount) || 0);
  }, [couponCode, appliedDiscount, isOpen]);

  useEffect(() => {
    setCurrentTip(tip);
  }, [tip, isOpen]);

  // Load wallet balance on open
  useEffect(() => {
    if (isOpen) {
      getWalletBalance(storedUser?.id || 'user-demo-001').then((w) => {
        if (w) setWalletBalance(Number(w.balance) || 0);
      });
    }
  }, [isOpen]);

  const previousDeliveryAddress = useRef(deliveryAddress);

  // Only accept a location when it changes after checkout has mounted.
  useEffect(() => {
    const hasChanged = deliveryAddress !== previousDeliveryAddress.current;
    previousDeliveryAddress.current = deliveryAddress;
    if (hasChanged && deliveryAddress) {
      setAddressInput(deliveryAddress);
      setIsEditingAddress(false);
      setAddressError('');
    }
  }, [deliveryAddress]);

  // Sync stored user if changed
  useEffect(() => {
    const activeUser = user || getStoredUser();
    if (activeUser) {
      setCustomerName(activeUser.name || '');
      setCustomerEmail(activeUser.email || '');
      setCustomerPhone(activeUser.phone || '');
    } else {
      setCustomerName('');
      setCustomerEmail('');
      setCustomerPhone('');
    }
  }, [isOpen, user]);

  // Load public Razorpay config
  useEffect(() => {
    if (isOpen) {
      getRazorpayConfig().then((cfg) => {
        if (cfg?.keyId) {
          setRazorpayKeyId(cfg.keyId);
        }
      });
      setPaymentMethod('online_razorpay');
      setUseWalletBalance(false);
      setPaymentState('idle');
      setErrorMessage('');
      setConfirmedOrder(null);
      setPaymentReference('');
      setLastOrderId(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  // Calculation mirroring server-side logic
  const itemTotal = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const restaurantPool = Array.isArray(restaurants) && restaurants.length > 0 ? restaurants : RESTAURANTS;
  const deliveryLat = locationDetails?.lat ?? 12.9784;
  const deliveryLng = locationDetails?.lng ?? 77.6408;
  const matchedRestaurant = findMatchingRestaurant({
    items: cartItems,
    restaurants: restaurantPool
  });
  const distanceKm = resolveDistanceKm({
    items: cartItems,
    deliveryLat,
    deliveryLng,
    restaurants: restaurantPool
  });
  const rawDeliveryFee = calculateDeliveryFeeFromDistance(distanceKm);
  const baseSmallCartFee = calculateSmallCartFee(itemTotal);
  const { deliveryFee, smallCartFee, platformFee, restaurantGst, platformGst, deliveryGst, taxesAndCharges } = calculateOrderFees({
    subtotal: itemTotal,
    deliveryFee: rawDeliveryFee,
    smallCartFee: baseSmallCartFee
  });
  const grandTotal = Number(
    Math.max(0, itemTotal - checkoutDiscount + deliveryFee + platformFee + smallCartFee + taxesAndCharges + currentTip + donation).toFixed(2)
  );

  const handleApplyCouponInCheckout = async (codeToApply) => {
    const code = (codeToApply || couponInput).trim().toUpperCase();
    if (!code) {
      setCouponError('Please enter a coupon code.');
      return;
    }
    setIsValidatingCoupon(true);
    setCouponError('');
    setCouponSuccess('');
    try {
      const res = await couponService.applyCoupon({
        code,
        subtotal: itemTotal,
        restaurantId: cartItems[0]?.restaurantId,
        paymentMethod
      });
      setCheckoutCouponCode(res.coupon.code);
      setCheckoutDiscount(res.discountAmount);
      setCouponSuccess(`🎉 Coupon '${res.coupon.code}' applied! Saved ₹${res.discountAmount}.`);
      setCouponInput('');
      if (onApplyCoupon) {
        onApplyCoupon({
          code: res.coupon.code,
          discountAmount: res.discountAmount,
          coupon: res.coupon
        });
      }
    } catch (err) {
      setCouponError(err.message || 'Invalid coupon.');
    } finally {
      setIsValidatingCoupon(false);
    }
  };

  const handleRemoveCouponInCheckout = async () => {
    if (checkoutCouponCode) {
      try {
        await couponService.removeCoupon(checkoutCouponCode);
      } catch (err) {
        console.warn('Remove coupon notice in checkout:', err);
      }
    }
    setCheckoutCouponCode('');
    setCheckoutDiscount(0);
    setCouponSuccess('Coupon removed.');
    if (onRemoveCoupon) {
      onRemoveCoupon();
    }
  };

  // Dynamic Wallet Contribution Calculation
  const maxPossibleWalletUse = Math.min(walletBalance, grandTotal);
  const effectiveWalletUsed = useWalletBalance && walletBalance > 0
    ? (walletUsageMode === 'partial'
        ? Math.max(0, Math.min(Number(customWalletInput) || 0, maxPossibleWalletUse))
        : maxPossibleWalletUse)
    : 0;

  const remainingToPay = Math.max(0, grandTotal - effectiveWalletUsed);
  const isFullyCoveredByWallet = useWalletBalance && remainingToPay === 0 && effectiveWalletUsed > 0;

  // Helper to suggest common currency notes above the food bill amount
  const getSuggestedNotes = (amount) => {
    const amt = Math.ceil(amount);
    const suggestions = [];

    // Next round 100 note (e.g., 280 -> 300)
    const next100 = Math.ceil(amt / 100) * 100;
    if (next100 > amt) {
      suggestions.push(next100);
    }

    // Common standard notes in India
    [500, 1000, 2000].forEach((denom) => {
      if (denom > amt && !suggestions.includes(denom)) {
        suggestions.push(denom);
      }
    });

    if (suggestions.length < 2) {
      const next500 = Math.ceil((amt + 100) / 500) * 500;
      if (next500 > amt && !suggestions.includes(next500)) suggestions.push(next500);
    }

    return suggestions.slice(0, 4);
  };

  const handleSelectCodOption = (opt) => {
    setCodOption(opt);
    if (opt === 'extra_cash') {
      const suggested = getSuggestedNotes(remainingToPay);
      if ((!codCashTendered || Number(codCashTendered) <= remainingToPay) && suggested.length > 0) {
        setCodCashTendered(String(suggested[0]));
      }
    }
  };

  const currentCashTendered = codOption === 'extra_cash' ? (Number(codCashTendered) || 0) : remainingToPay;
  const calculatedCodChange = Math.max(0, currentCashTendered - remainingToPay);

  const validateDeliveryAddress = () => {
    if (!addressInput.trim()) {
      setAddressError('Please enter a delivery address or choose a location before continuing to payment.');
      setPaymentState('idle');
      return false;
    }

    setAddressError('');
    return true;
  };

  const triggerCelebration = () => {
    try {
      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.6 }
      });
    } catch (e) {
      // Ignore if canvas-confetti is not loaded
    }
  };

  /**
   * Main Handler: Place Order & Pay
   */
  const handlePlaceOrder = async () => {
    // 1. Validation
    if (!cartItems || cartItems.length === 0) {
      setErrorMessage('Your cart is empty. Please add items before placing an order.');
      setPaymentState('failed');
      return;
    }

    if (!validateDeliveryAddress()) return;

    if (!hasProfileMobile) {
      setPaymentState('failed');
      setErrorMessage('Please add your mobile number in Settings before placing an order.');
      return;
    }

    setPaymentState('initiating');
    setErrorMessage('');

    try {
      // 1. Prepare Order Payload with Server-Side Re-calculation and Wallet Contribution
      const chosenPaymentMethod = isFullyCoveredByWallet 
        ? 'wallet' 
        : paymentMethod;

      const orderPayload = {
        items: cartItems.map((item) => ({
          id: item.id,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          restaurantId: item.restaurantId,
          restaurantName: item.restaurantName
        })),
        restaurantId: matchedRestaurant?.id ?? cartItems[0]?.restaurantId,
        restaurantName: matchedRestaurant?.name ?? cartItems[0]?.restaurantName,
        deliveryAddress: addressInput.trim(),
        deliveryLat,
        deliveryLng,
        couponCode: checkoutCouponCode || undefined,
        tip: Number(currentTip) || 0,
        donation: Number(donation) || 0,
        paymentMethod: chosenPaymentMethod,
        walletAmountUsed: effectiveWalletUsed,
        customerName: customerName.trim() || undefined,
        customerEmail: customerEmail.trim() || undefined,
        customerPhone: activeProfilePhone || undefined,
        codPreference: chosenPaymentMethod === 'cod' ? codOption : undefined,
        codCashTendered: chosenPaymentMethod === 'cod'
          ? (codOption === 'extra_cash' ? (Number(codCashTendered) || remainingToPay) : remainingToPay)
          : undefined,
        codChangeToWallet: chosenPaymentMethod === 'cod' && codOption === 'extra_cash' ? codChangeToWallet : false,
        codChangeAmount: chosenPaymentMethod === 'cod' && codOption === 'extra_cash' && codChangeToWallet ? calculatedCodChange : 0
      };

      const result = await createPaymentOrder(orderPayload);

      if (!result.ok || !result.success) {
        setPaymentState('failed');
        setErrorMessage(result.message || 'Unable to initialize order. Please check item availability.');
        return;
      }

      if (result.orderId) {
        setLastOrderId(result.orderId);
      }

      // 2. Handle 100% Wallet Paid Order
      if (result.fullyPaidByWallet) {
        setConfirmedOrder(result.order);
        setPaymentReference(`WAL-${result.order?.orderId}`);
        setPaymentState('success');
        triggerCelebration();

        // Refresh wallet balance in background
        getWalletBalance(storedUser?.id || 'user-demo-001').then((w) => {
          if (w) setWalletBalance(Number(w.balance) || 0);
        });

        if (onClearCart) onClearCart();
        if (onCheckoutSuccess) {
          onCheckoutSuccess(result.order);
        }
        return;
      }

      // 3. Handle Cash on Delivery (COD) (with or without partial wallet deduction)
      if (result.isCod) {
        setConfirmedOrder(result.order);
        setPaymentReference(result.order?.orderId);
        setPaymentState('success');
        triggerCelebration();

        getWalletBalance(storedUser?.id || 'user-demo-001').then((w) => {
          if (w) setWalletBalance(Number(w.balance) || 0);
        });

        if (onClearCart) onClearCart();
        if (onCheckoutSuccess) {
          onCheckoutSuccess(result.order);
        }
        return;
      }

      // 4. Handle Online Checkout (Sandbox or Razorpay Gateway)
      if (chosenPaymentMethod === 'sandbox_test') {
        return handleSimulateOrderPay(result.orderId);
      }

      if (result.isSimulated) {
        setPaymentState('failed');
        setErrorMessage(
          'Razorpay could not create a real payment order. Check the backend connection and Razorpay credentials, then retry.'
        );
        return;
      }

      const razorpayOrderData = {
        orderId: result.orderId,
        razorpayOrderId: result.razorpayOrderId,
        amount: result.amount, // in paise
        currency: result.currency || 'INR',
        keyId: result.keyId || razorpayKeyId,
        deliveryAddress: result.deliveryAddress,
        isSimulated: Boolean(result.isSimulated)
      };

      await launchRazorpayCheckout({
        orderData: razorpayOrderData,
        customer: {
          name: customerName || result.customer?.name,
          email: customerEmail || result.customer?.email,
          phone: customerPhone || result.customer?.phone
        },
        onSuccess: (updatedOrder, rzpResponse) => {
          setConfirmedOrder(updatedOrder);
          setPaymentReference(rzpResponse?.razorpay_payment_id || `pay_${Date.now()}`);
          setPaymentState('success');
          triggerCelebration();

          if (onClearCart) onClearCart();
          if (onCheckoutSuccess) {
            onCheckoutSuccess(updatedOrder);
          }
        },
        onFailure: (failureDetails) => {
          setPaymentState('failed');
          setErrorMessage(
            failureDetails.message ||
            failureDetails.reason ||
            'Payment was declined or closed. You can complete this payment instantly via Test Mode.'
          );
        },
        onDismiss: () => {
          setPaymentState('cancelled');
        }
      });
    } catch (err) {
      console.error('Order creation error:', err);
      setPaymentState('failed');
      setErrorMessage(err.message || 'An unexpected error occurred. Please try again.');
    }
  };

  const handleSimulateOrderPay = async (orderIdToPay) => {
    if (!validateDeliveryAddress()) return;

    const targetId = orderIdToPay || lastOrderId;
    setPaymentState('processing_verification');
    try {
      if (!targetId) {
        const chosenPaymentMethod = isFullyCoveredByWallet ? 'wallet' : 'online_razorpay';
        const res = await createPaymentOrder({
          items: cartItems.map((item) => ({
            id: item.id,
            name: item.name,
            price: item.price,
            quantity: item.quantity,
            restaurantId: item.restaurantId,
            restaurantName: item.restaurantName
          })),
          restaurantId: matchedRestaurant?.id ?? cartItems[0]?.restaurantId,
          restaurantName: matchedRestaurant?.name ?? cartItems[0]?.restaurantName,
          deliveryAddress: addressInput.trim(),
          deliveryLat,
          deliveryLng,
          couponCode: checkoutCouponCode || undefined,
          tip: Number(currentTip) || 0,
          donation: Number(donation) || 0,
          paymentMethod: chosenPaymentMethod,
          walletAmountUsed: effectiveWalletUsed,
          customerName: customerName.trim() || undefined,
          customerEmail: customerEmail.trim() || undefined,
          customerPhone: activeProfilePhone || undefined
        });
        if (res.ok && res.orderId) {
          setLastOrderId(res.orderId);
          return handleSimulateOrderPay(res.orderId);
        }
      }

      const res = await simulateOrderPayment(targetId);
      if (res.ok && res.success) {
        setConfirmedOrder(res.order);
        setPaymentReference(res.order?.razorpayPaymentId || `sim_${Date.now()}`);
        setPaymentState('success');
        triggerCelebration();

        getWalletBalance(storedUser?.id || 'guest').then((w) => {
          if (w) setWalletBalance(Number(w.balance) || 0);
        });

        if (onClearCart) onClearCart();
        if (onCheckoutSuccess) {
          onCheckoutSuccess(res.order);
        }
      } else {
        setPaymentState('failed');
        setErrorMessage(res.message || 'Payment simulation failed.');
      }
    } catch (e) {
      setPaymentState('failed');
      setErrorMessage(e.message || 'Simulation network error.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div
        onClick={() => {
          if (paymentState !== 'initiating' && paymentState !== 'processing_verification') {
            onClose();
          }
        }}
        className="fixed inset-0 bg-black/70 backdrop-blur-sm transition-opacity"
      />

      <div className="min-h-full flex items-center justify-center p-2 xs:p-3 sm:p-4 text-center">
        <div className="w-full max-w-xl bg-white rounded-2xl xs:rounded-3xl shadow-2xl overflow-hidden text-left relative transform transition-all border border-gray-100 my-4 xs:my-6">

          {/* Header */}
          <div className="p-3.5 xs:p-4 sm:p-5 bg-gradient-to-r from-[#0A2540] to-[#1E3A8A] text-white flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 xs:gap-3 min-w-0">
              <div className="w-8 h-8 xs:w-10 xs:h-10 rounded-xl xs:rounded-2xl bg-white/20 flex items-center justify-center backdrop-blur-xs shrink-0">
                <CreditCard className="w-4 h-4 xs:w-5 xs:h-5 text-white" />
              </div>
              <div className="min-w-0">
                <h3 className="font-black text-base xs:text-lg sm:text-xl font-display leading-tight truncate">
                  {paymentState === 'success' ? 'Order Confirmed!' : 'Secure Checkout'}
                </h3>
                <p className="text-[11px] xs:text-xs text-white/80 truncate">
                  {paymentState === 'success'
                    ? 'Payment verified & order placed'
                    : '100% Secure Razorpay Payment Gateway'}
                </p>
              </div>
            </div>

            {paymentState !== 'initiating' && paymentState !== 'processing_verification' && (
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center transition active:scale-95"
                aria-label="Close checkout"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* ===================== VIEW 1: SUCCESS STATE ===================== */}
          {paymentState === 'success' && confirmedOrder && (
            <div className="p-5 sm:p-8 space-y-6 text-center">
              <div className="w-20 h-20 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner animate-bounce">
                <CheckCircle2 className="w-12 h-12" />
              </div>

              <div className="space-y-1.5">
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold uppercase tracking-wider">
                  <ShieldCheck className="w-3.5 h-3.5" /> Verified & Paid
                </span>
                <h2 className="text-2xl font-black text-gray-900 font-display">
                  Order Successfully Placed!
                </h2>
                <p className="text-xs sm:text-sm text-gray-500 max-w-sm mx-auto">
                  Your payment has been received and confirmed by the restaurant. The kitchen is preparing your dishes!
                </p>
              </div>

              {/* Order Details & Bill Summary Receipt */}
              <OrderBillDetails order={confirmedOrder} showHeader={true} />
              {confirmedOrder.paymentMethod === 'cod' && confirmedOrder.codChangeToWallet && confirmedOrder.codChangeAmount > 0 && (
                <div className="flex justify-between items-center py-2.5 px-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-left">
                  <div className="space-y-0.5">
                    <span className="text-emerald-800 font-black text-xs flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                      Extra Change to Wallet
                    </span>
                    <span className="text-[10px] text-emerald-700 font-medium block">
                      Will be credited to your wallet upon delivery
                    </span>
                  </div>
                  <span className="font-black text-emerald-700 text-base font-display">
                    +₹{confirmedOrder.codChangeAmount}
                  </span>
                </div>
              )}

              {/* Action Buttons */}
              <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
                <button
                  onClick={onClose}
                  className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-gradient-to-r from-[#0A2540] to-[#1E3A8A] hover:from-[#061830] hover:to-[#172554] text-white font-black text-sm shadow-lg flex items-center justify-center gap-2 transition active:scale-95"
                >
                  <Sparkles className="w-4 h-4" /> Track Live Delivery
                </button>
              </div>
            </div>
          )}

          {/* ===================== VIEW 2: FAILED OR CANCELLED STATE ===================== */}
          {(paymentState === 'failed' || paymentState === 'cancelled') && (
            <div className="p-5 sm:p-7 space-y-5">
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-start gap-3 text-amber-900">
                <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h4 className="font-bold text-sm">
                    {paymentState === 'cancelled'
                      ? 'Payment Window Closed'
                      : 'Payment Notice / Declined'}
                  </h4>
                  <p className="text-xs text-amber-800">
                    {errorMessage ||
                      (paymentState === 'cancelled'
                        ? 'The payment window was closed before completing the transaction.'
                        : 'No amount was deducted. You can retry with Razorpay or complete instantly using Test Sandbox.')}
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  onClick={() => handleSimulateOrderPay()}
                  className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-extrabold text-xs sm:text-sm shadow-md flex items-center justify-center gap-1.5 active:scale-95 transition cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-white" /> Complete via Test Mode
                </button>
                <button
                  type="button"
                  onClick={handlePlaceOrder}
                  className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-[#0A2540] to-[#1E3A8A] text-white font-bold text-xs sm:text-sm shadow flex items-center justify-center gap-2 hover:from-[#061830] hover:to-[#172554] active:scale-95 transition cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" /> Retry Razorpay
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPaymentMethod('cod');
                    setPaymentState('idle');
                  }}
                  className="flex-1 py-3 px-4 rounded-xl border border-gray-300 hover:bg-gray-50 text-gray-800 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 active:scale-95 transition cursor-pointer"
                >
                  <Banknote className="w-4 h-4 text-emerald-600" /> Switch to COD
                </button>
              </div>
            </div>
          )}

          {/* ===================== VIEW 3: INITIATING / PROCESSING STATE ===================== */}
          {(paymentState === 'initiating' || paymentState === 'processing_verification') && (
            <div className="p-10 text-center space-y-4">
              <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto" />
              <div className="space-y-1">
                <h4 className="font-extrabold text-base sm:text-lg text-gray-900">
                  {paymentState === 'initiating'
                    ? 'Launching Razorpay Checkout...'
                    : 'Verifying Payment Cryptographically...'}
                </h4>
                <p className="text-xs text-gray-500 max-w-xs mx-auto">
                  Please do not refresh the page or press back while we securely process your transaction.
                </p>
              </div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-brand-orange text-xs font-semibold">
                <Lock className="w-3.5 h-3.5" /> 256-bit Bank-Grade Encryption
              </div>
            </div>
          )}

          {/* ===================== VIEW 4: ACTIVE CHECKOUT FORM ===================== */}
          {paymentState !== 'success' && paymentState !== 'initiating' && paymentState !== 'processing_verification' && (
            <div className="p-3 xs:p-4 sm:p-6 space-y-4 sm:space-y-5 max-h-[75vh] overflow-y-auto">

              {/* 1. Delivery Address Card */}
              <div className="bg-blue-50/60 rounded-2xl p-3.5 sm:p-4 border border-blue-200/80 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-blue-950 uppercase tracking-wider flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-brand-orange" /> Delivery Address
                  </span>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setIsEditingAddress(!isEditingAddress)}
                      className="text-xs font-bold text-brand-orange hover:underline"
                    >
                      {isEditingAddress ? 'Done' : 'Edit'}
                    </button>
                    {onOpenLocationModal && (
                      <button
                        onClick={onOpenLocationModal}
                        className="text-xs font-bold text-brand-orange hover:underline"
                      >
                        Choose on Map
                      </button>
                    )}
                  </div>
                </div>

                {isEditingAddress ? (
                  <textarea
                    rows={2}
                    value={addressInput}
                    onChange={(e) => {
                      setAddressInput(e.target.value);
                      if (e.target.value.trim()) setAddressError('');
                    }}
                    placeholder="Enter full flat no, building, street, landmark, city"
                    className="w-full text-xs sm:text-sm p-2 rounded-xl border border-blue-300 focus:outline-hidden focus:ring-2 focus:ring-brand-orange bg-white"
                  />
                ) : (
                  <p className="text-xs sm:text-sm text-gray-800 font-medium leading-snug">
                    {addressInput || 'No address specified'}
                  </p>
                )}
                {addressError && (
                  <p className="text-xs font-semibold text-red-600" role="alert">
                    {addressError}
                  </p>
                )}
              </div>

              {/* 2. Profile Mobile Number Check (Required to Place Order) */}
              <div
                className={`rounded-2xl p-3.5 sm:p-4 border flex items-center justify-between gap-3 ${
                  hasProfileMobile
                    ? 'bg-emerald-50/70 border-emerald-200'
                    : 'bg-amber-50 border-amber-300'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                      hasProfileMobile
                        ? 'bg-emerald-600 text-white'
                        : 'bg-amber-500 text-white'
                    }`}
                  >
                    <Phone className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-gray-700 block">
                      Mobile Number
                    </span>
                    {hasProfileMobile ? (
                      <p className="text-xs sm:text-sm font-bold text-gray-900 truncate">
                        {activeProfilePhone}
                      </p>
                    ) : (
                      <p className="text-xs font-bold text-amber-900">
                        Add your mobile number in Settings to place this order
                      </p>
                    )}
                  </div>
                </div>
                {(onOpenSettings || onOpenProfile) && (
                  <button
                    type="button"
                    onClick={() => {
                      if (user || storedUser) {
                        (onOpenSettings || onOpenProfile)?.();
                      } else {
                        onOpenProfile?.();
                      }
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition active:scale-95 shrink-0 cursor-pointer ${
                      hasProfileMobile
                        ? 'bg-white text-emerald-700 border border-emerald-200 hover:bg-emerald-50'
                        : 'bg-brand-orange text-white hover:bg-blue-950 shadow-xs'
                    }`}
                  >
                    {hasProfileMobile ? 'Edit in Settings' : (user || storedUser) ? 'Add in Settings' : 'Sign In & Add Mobile'}
                  </button>
                )}
              </div>

              {/* 3. Items Summary Accordion / List */}
              <div className="border border-gray-200 rounded-2xl p-3.5 space-y-2.5 bg-white">
                <div className="flex items-center justify-between text-xs font-extrabold text-gray-700 uppercase tracking-wider">
                  <span className="flex items-center gap-1.5">
                    <ShoppingBag className="w-4 h-4 text-gray-500" /> Ordered Items ({cartItems.length})
                  </span>
                  <span className="text-gray-500 font-semibold lowercase">
                    {cartItems.reduce((a, b) => a + b.quantity, 0)} qty
                  </span>
                </div>

                <div className="divide-y divide-gray-100 max-h-36 overflow-y-auto pr-1 space-y-1">
                  {cartItems.map((item) => (
                    <div key={item.id} className="pt-1.5 first:pt-0 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2 min-w-0 flex-1">
                        <span className="w-4 h-4 rounded-xs border border-gray-300 flex items-center justify-center text-[9px] shrink-0">
                          {item.isVeg ? '🟢' : '🔴'}
                        </span>
                        <span className="font-semibold text-gray-800 truncate">
                          {item.name}
                        </span>
                        <span className="text-gray-400 font-mono text-[11px]">
                          × {item.quantity}
                        </span>
                      </div>
                      <span className="font-bold text-gray-900 shrink-0 ml-2">
                        ₹{(item.price * item.quantity).toFixed(0)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* 4. OXRO Digital Wallet Balance Integration */}
              <div className="bg-gradient-to-r from-blue-900/10 via-amber-500/10 to-blue-800/5 rounded-2xl p-4 border border-blue-200 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#1E3A8A] to-blue-400 text-white flex items-center justify-center shadow-xs shrink-0">
                      <Wallet className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="font-extrabold text-xs sm:text-sm text-gray-900">Use OXRO Wallet Balance</h4>
                        <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                          Available: ₹{walletBalance}
                        </span>
                      </div>
                      <p className="text-[11px] text-gray-500">
                        {walletBalance > 0
                          ? '1-click checkout & seamless partial payments'
                          : 'Your wallet balance is ₹0. Top up to enable 1-click checkout.'}
                      </p>
                    </div>
                  </div>

                  {/* Toggle Switch */}
                  {walletBalance > 0 && (
                    <label className="relative inline-flex items-center cursor-pointer shrink-0">
                      <input
                        type="checkbox"
                        checked={useWalletBalance}
                        onChange={(e) => {
                          const next = e.target.checked;
                          setUseWalletBalance(next);
                          if (next && walletUsageMode === 'partial' && !customWalletInput) {
                            setCustomWalletInput(String(Math.min(walletBalance, grandTotal)));
                          }
                        }}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#1E3A8A]"></div>
                    </label>
                  )}
                </div>

                {/* When Wallet Usage is Active */}
                {useWalletBalance && walletBalance > 0 && (
                  <div className="pt-3 border-t border-blue-200/60 space-y-2.5 animate-in fade-in duration-200">
                    <div className="flex items-center gap-4 text-xs flex-wrap">
                      <label className="flex items-center gap-1.5 cursor-pointer font-bold text-gray-800">
                        <input
                          type="radio"
                          name="wallet_mode"
                          checked={walletUsageMode === 'full'}
                          onChange={() => setWalletUsageMode('full')}
                          className="accent-[#1E3A8A]"
                        />
                        <span>Use Full Available (₹{maxPossibleWalletUse})</span>
                      </label>

                      <label className="flex items-center gap-1.5 cursor-pointer font-bold text-gray-800">
                        <input
                          type="radio"
                          name="wallet_mode"
                          checked={walletUsageMode === 'partial'}
                          onChange={() => {
                            setWalletUsageMode('partial');
                            if (!customWalletInput) setCustomWalletInput(String(Math.min(50, maxPossibleWalletUse)));
                          }}
                          className="accent-[#1E3A8A]"
                        />
                        <span>Custom Partial Amount</span>
                      </label>
                    </div>

                    {walletUsageMode === 'partial' && (
                      <div className="flex items-center gap-2 max-w-xs">
                        <div className="relative flex-1">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-bold text-xs">₹</span>
                          <input
                            type="number"
                            min="1"
                            max={maxPossibleWalletUse}
                            value={customWalletInput}
                            onChange={(e) => {
                              const val = Math.max(0, Math.min(Number(e.target.value) || 0, maxPossibleWalletUse));
                              setCustomWalletInput(String(val));
                            }}
                            placeholder={`1 - ${maxPossibleWalletUse}`}
                            className="w-full pl-6 pr-3 py-1.5 text-xs rounded-lg border border-gray-300 focus:outline-hidden focus:border-[#1E3A8A] font-bold"
                          />
                        </div>
                        <span className="text-[11px] text-gray-500 font-medium">Max: ₹{maxPossibleWalletUse}</span>
                      </div>
                    )}

                    {/* Status banner */}
                    <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between text-xs text-emerald-800 font-semibold">
                      <span className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>Applying <strong>₹{effectiveWalletUsed}</strong> from wallet</span>
                      </span>
                      {isFullyCoveredByWallet ? (
                        <span className="font-extrabold text-emerald-700 uppercase tracking-wide text-[10px] bg-emerald-100 px-2 py-0.5 rounded-full">
                          100% Covered!
                        </span>
                      ) : (
                        <span className="text-gray-600 text-[11px]">
                          ₹{remainingToPay} remaining to pay
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* 5. Payment Method Selection (Only needed if remaining amount > 0) */}
              {!isFullyCoveredByWallet ? (
                <div className="space-y-2.5">
                  <span className="text-xs font-extrabold text-gray-700 uppercase tracking-wider block">
                    {effectiveWalletUsed > 0
                      ? `Select Payment Option for Remaining ₹${remainingToPay}`
                      : 'Select Payment Option'}
                  </span>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {/* Option 1: Razorpay Online */}
                    <label
                      onClick={() => setPaymentMethod('online_razorpay')}
                      className={`cursor-pointer rounded-2xl p-3 border-2 transition-all flex flex-col justify-between ${
                        paymentMethod === 'online_razorpay'
                          ? 'border-brand-orange bg-blue-50/50 shadow-xs ring-1 ring-blue-700'
                          : 'border-gray-200 hover:border-gray-300 bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                            paymentMethod === 'online_razorpay' ? 'bg-brand-orange text-white' : 'bg-gray-100 text-gray-600'
                          }`}>
                            <CreditCard className="w-3.5 h-3.5" />
                          </div>
                          <div>
                            <h4 className="font-bold text-xs text-gray-900">
                              Pay Online
                            </h4>
                            <span className="text-[10px] text-emerald-600 font-extrabold flex items-center gap-0.5">
                              <ShieldCheck className="w-3 h-3" /> Razorpay Gateway
                            </span>
                          </div>
                        </div>
                        <input
                          type="radio"
                          name="payment_method"
                          checked={paymentMethod === 'online_razorpay'}
                          onChange={() => setPaymentMethod('online_razorpay')}
                          className="accent-brand-orange w-3.5 h-3.5"
                        />
                      </div>

                      <div className="mt-2 pt-1.5 border-t border-gray-100 text-[10px] text-gray-500 font-semibold">
                        GPay &bull; PhonePe &bull; Cards
                      </div>
                    </label>

                    {/* Option 3: Cash on Delivery with Smart Change */}
                    <label
                      onClick={() => setPaymentMethod('cod')}
                      className={`cursor-pointer rounded-2xl p-3 border-2 transition-all flex flex-col justify-between ${
                        paymentMethod === 'cod'
                          ? 'border-brand-orange bg-blue-50/50 shadow-xs ring-1 ring-blue-700'
                          : 'border-gray-200 hover:border-gray-300 bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                            paymentMethod === 'cod' ? 'bg-brand-orange text-white' : 'bg-gray-100 text-gray-600'
                          }`}>
                            <Banknote className="w-3.5 h-3.5" />
                          </div>
                          <div>
                            <h4 className="font-bold text-xs text-gray-900">
                              Cash on Delivery
                            </h4>
                            <span className="text-[10px] text-[#1E3A8A] font-extrabold flex items-center gap-0.5">
                              <Sparkles className="w-3 h-3" /> Smart Change
                            </span>
                          </div>
                        </div>
                        <input
                          type="radio"
                          name="payment_method"
                          checked={paymentMethod === 'cod'}
                          onChange={() => setPaymentMethod('cod')}
                          className="accent-brand-orange w-3.5 h-3.5"
                        />
                      </div>

                      <div className="mt-2 pt-1.5 border-t border-blue-200/60 text-[10px] text-blue-950 font-semibold bg-blue-100/40 -mx-1 px-1 py-0.5 rounded">
                        Change credited to wallet
                      </div>
                    </label>
                  </div>

                  {/* Cash on Delivery: Exact Cash vs Extra Cash to Wallet Preference */}
                  {paymentMethod === 'cod' && (
                    <div className="mt-3.5 p-4 rounded-2xl bg-gradient-to-br from-amber-50/90 via-blue-50/50 to-white border-2 border-blue-200/90 shadow-xs space-y-3.5 animate-in fade-in duration-200">
                      <div className="flex items-start justify-between gap-2">
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-blue-950 font-display">
                            <Banknote className="w-4 h-4 text-[#1E3A8A]" />
                            <span>Cash & Change Preference</span>
                          </div>
                          <p className="text-xs text-gray-800 font-bold">
                            Do you have the exact cash for this food delivery (₹{remainingToPay.toFixed(0)})?
                          </p>
                        </div>
                        <span className="text-[10px] bg-blue-100 text-[#1E3A8A] font-black px-2 py-0.5 rounded-full shrink-0">
                          Cash Option
                        </span>
                      </div>

                      {/* 2 Options: Exact Cash OR Have More Cash / Bigger Note */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {/* Option 1: Exact cash */}
                        <button
                          type="button"
                          onClick={() => handleSelectCodOption('exact')}
                          className={`p-3 rounded-xl border-2 text-left transition-all cursor-pointer flex flex-col justify-between ${
                            codOption === 'exact'
                              ? 'border-[#1E3A8A] bg-white shadow-xs ring-2 ring-blue-200'
                              : 'border-gray-200 hover:border-blue-200 bg-white/70'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-black text-gray-900 flex items-center gap-1.5">
                              <CheckCircle2 className={`w-3.5 h-3.5 ${codOption === 'exact' ? 'text-[#1E3A8A]' : 'text-gray-400'}`} />
                              I have exact cash
                            </span>
                            <span className="text-xs font-black text-[#1E3A8A]">
                              ₹{remainingToPay.toFixed(0)}
                            </span>
                          </div>
                          <p className="text-[10px] text-gray-500 mt-1.5 leading-snug">
                            I will hand over the exact ₹{remainingToPay.toFixed(0)} cash to the delivery partner at my doorstep.
                          </p>
                        </button>

                        {/* Option 2: Have more money / larger note -> Add change into wallet */}
                        <button
                          type="button"
                          onClick={() => handleSelectCodOption('extra_cash')}
                          className={`p-3 rounded-xl border-2 text-left transition-all cursor-pointer flex flex-col justify-between ${
                            codOption === 'extra_cash'
                              ? 'border-[#1E3A8A] bg-white shadow-xs ring-2 ring-blue-200'
                              : 'border-gray-200 hover:border-blue-200 bg-white/70'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-black text-gray-900 flex items-center gap-1.5">
                              <Wallet className={`w-3.5 h-3.5 ${codOption === 'extra_cash' ? 'text-[#1E3A8A]' : 'text-gray-400'}`} />
                              I have more cash / note
                            </span>
                            <span className="text-[10px] bg-emerald-100 text-emerald-800 font-black px-1.5 py-0.5 rounded-md flex items-center gap-0.5">
                              <Sparkles className="w-2.5 h-2.5" /> Wallet
                            </span>
                          </div>
                          <p className="text-[10px] text-gray-500 mt-1.5 leading-snug">
                            Have ₹500, ₹1000 note or extra cash? Add the remaining change directly to your OXRO Wallet!
                          </p>
                        </button>
                      </div>

                      {/* Interactive Drawer for Extra Cash & Wallet Change Option */}
                      {codOption === 'extra_cash' && (
                        <div className="pt-2 border-t border-blue-200/70 space-y-3">
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between text-xs">
                              <span className="text-gray-700 font-bold">
                                Select or enter cash you will hand over:
                              </span>
                              <span className="text-[10px] text-gray-500 font-semibold">
                                Bill Amount: ₹{remainingToPay.toFixed(0)}
                              </span>
                            </div>

                            {/* Quick note buttons */}
                            <div className="flex items-center gap-1.5 flex-wrap">
                              {getSuggestedNotes(remainingToPay).map((note) => (
                                <button
                                  key={note}
                                  type="button"
                                  onClick={() => setCodCashTendered(String(note))}
                                  className={`px-3 py-1.5 rounded-xl text-xs font-black border transition cursor-pointer ${
                                    String(codCashTendered) === String(note)
                                      ? 'bg-[#1E3A8A] text-white border-[#1E3A8A] shadow-xs'
                                      : 'bg-white hover:bg-blue-50 text-gray-700 border-gray-200'
                                  }`}
                                >
                                  ₹{note} note
                                </button>
                              ))}
                            </div>

                            {/* Custom Cash Input */}
                            <div className="relative mt-2">
                              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-black text-gray-600">
                                ₹
                              </span>
                              <input
                                type="number"
                                min={remainingToPay}
                                step="10"
                                value={codCashTendered}
                                onChange={(e) => setCodCashTendered(e.target.value)}
                                placeholder="Enter cash amount (e.g. 500)"
                                className="w-full pl-7 pr-3 py-2 rounded-xl border border-gray-200 focus:border-[#1E3A8A] focus:ring-2 focus:ring-blue-100 text-sm font-black text-gray-900 outline-none transition bg-white"
                              />
                            </div>

                            {Number(codCashTendered) > 0 && Number(codCashTendered) < remainingToPay && (
                              <p className="text-[11px] text-red-600 font-bold flex items-center gap-1 pt-0.5">
                                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                                Cash amount must be at least ₹{remainingToPay.toFixed(0)} to cover your food order.
                              </p>
                            )}
                          </div>

                          {/* Calculated Change & Wallet Addition Card */}
                          {calculatedCodChange > 0 && (
                            <div className="p-3.5 rounded-xl bg-white border border-emerald-200/90 shadow-2xs space-y-2.5">
                              <div className="flex items-center justify-between text-xs">
                                <span className="text-gray-600 font-medium">Food Bill Amount:</span>
                                <span className="font-bold text-gray-900">₹{remainingToPay.toFixed(0)}</span>
                              </div>
                              <div className="flex items-center justify-between text-xs">
                                <span className="text-gray-600 font-medium">Cash to Hand Over:</span>
                                <span className="font-bold text-gray-900">₹{currentCashTendered}</span>
                              </div>
                              <div className="pt-2 border-t border-dashed border-gray-200 flex items-center justify-between text-xs font-black">
                                <span className="text-emerald-800 font-display">Extra Money / Change:</span>
                                <span className="text-emerald-700 text-base font-display">
                                  ₹{calculatedCodChange}
                                </span>
                              </div>

                              {/* Toggle: Add into Wallet */}
                              <label className="flex items-start gap-2.5 p-2.5 rounded-xl bg-emerald-50/90 border border-emerald-200 cursor-pointer transition hover:bg-emerald-100/70">
                                <input
                                  type="checkbox"
                                  checked={codChangeToWallet}
                                  onChange={(e) => setCodChangeToWallet(e.target.checked)}
                                  className="mt-0.5 w-4 h-4 accent-emerald-600 cursor-pointer shrink-0"
                                />
                                <div className="text-[11px] leading-tight">
                                  <span className="font-extrabold text-emerald-950 block">
                                    Add ₹{calculatedCodChange} extra change into my OXRO Wallet
                                  </span>
                                  <span className="text-emerald-800 text-[10px] font-medium block mt-0.5">
                                    Instant credit on delivery! No need for delivery rider to search for change or coins.
                                  </span>
                                </div>
                              </label>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span>
                    Your order total (₹{grandTotal}) is 100% covered by your OXRO Wallet balance. No external payment needed!
                  </span>
                </div>
              )}

              {/* Coupon / Voucher Section inside Checkout */}
              <div className="bg-gray-50 p-3.5 rounded-2xl border border-gray-200/90 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-gray-900 flex items-center gap-1.5 uppercase tracking-wide">
                    <Tag className="w-3.5 h-3.5 text-brand-orange" />
                    Offers & Coupons
                  </span>
                  {checkoutCouponCode && (
                    <button
                      type="button"
                      onClick={handleRemoveCouponInCheckout}
                      className="text-xs font-bold text-red-600 hover:text-red-700 cursor-pointer"
                    >
                      Remove
                    </button>
                  )}
                </div>

                {checkoutCouponCode ? (
                  <div className="flex items-center justify-between bg-white p-2.5 rounded-xl border border-emerald-200">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center font-black text-xs">
                        ✓
                      </span>
                      <div>
                        <div className="text-xs font-black text-gray-900 uppercase">
                          {checkoutCouponCode}
                        </div>
                        <div className="text-[10px] text-emerald-600 font-bold">
                          ₹{checkoutDiscount} discount active on this order
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Enter coupon code (e.g. WELCOME50)"
                      value={couponInput}
                      onChange={(e) => {
                        setCouponInput(e.target.value.toUpperCase());
                        setCouponError('');
                        setCouponSuccess('');
                      }}
                      className="flex-1 bg-white text-xs px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-orange uppercase font-bold min-h-[38px]"
                    />
                    <button
                      type="button"
                      disabled={isValidatingCoupon || !couponInput.trim()}
                      onClick={() => handleApplyCouponInCheckout()}
                      className="px-4 py-2 bg-gray-900 hover:bg-black disabled:opacity-50 text-white text-xs font-bold rounded-xl transition active:scale-95 shrink-0 min-h-[38px] cursor-pointer"
                    >
                      {isValidatingCoupon ? 'Validating...' : 'Apply'}
                    </button>
                  </div>
                )}

                {couponSuccess && (
                  <p className="text-[11px] font-bold text-emerald-600 animate-fade-in">{couponSuccess}</p>
                )}
                {couponError && (
                  <p className="text-[11px] font-bold text-red-600 animate-fade-in">{couponError}</p>
                )}
              </div>

              {/* 6. Bill Summary */}
              <BillSummaryCard
                itemTotal={itemTotal}
                gstAmount={taxesAndCharges}
                restaurantGst={restaurantGst}
                platformGst={platformGst}
                deliveryGst={deliveryGst}
                deliveryFee={deliveryFee}
                smallCartFee={smallCartFee}
                platformFee={platformFee}
                showPayOnDeliveryFee={paymentMethod === 'cod'}
                payOnDeliveryFee={0}
                discount={checkoutDiscount}
                couponCode={checkoutCouponCode}
                tip={currentTip}
                donation={donation}
                walletUsed={effectiveWalletUsed}
                totalAmount={grandTotal}
              />

              {/* Place Order & Pay CTA Button */}
              {!hasProfileMobile ? (
                <button
                  type="button"
                  onClick={() => {
                    if (user || storedUser) {
                      (onOpenSettings || onOpenProfile)?.();
                    } else {
                      onOpenProfile?.();
                    }
                  }}
                  className="w-full py-3 px-5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-black text-sm sm:text-base shadow-md flex items-center justify-between transition-all active:scale-[0.98] cursor-pointer"
                >
                  <div className="text-left">
                    <span className="block text-[10px] sm:text-xs uppercase opacity-90 font-bold tracking-wide">
                      Mobile Required
                    </span>
                    <span className="text-sm sm:text-base font-black leading-tight">
                      {(user || storedUser) ? 'Add Mobile in Settings to Order' : 'Sign In & Add Mobile to Order'}
                    </span>
                  </div>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>
              ) : isFullyCoveredByWallet ? (
                <button
                  id="place-order-and-pay-btn"
                  onClick={handlePlaceOrder}
                  className="w-full py-3 px-5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-black text-sm sm:text-base shadow-md flex items-center justify-between transition-all active:scale-[0.98] cursor-pointer"
                  aria-label="Pay with Wallet and Place Order"
                >
                  <div className="text-left">
                    <span className="block text-[10px] sm:text-xs uppercase opacity-85 font-bold tracking-wide">
                      Wallet Total
                    </span>
                    <span className="text-base sm:text-lg font-black leading-tight">
                      ₹{grandTotal.toFixed(0)}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 font-black text-sm sm:text-base">
                    <span>Pay &amp; Place Order</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </div>
                </button>
              ) : (
                <button
                  id="place-order-and-pay-btn"
                  onClick={handlePlaceOrder}
                  className="w-full py-3 px-5 rounded-xl bg-gradient-to-r from-[#0A2540] to-[#1E3A8A] hover:from-[#061830] hover:to-[#172554] text-white font-black text-sm sm:text-base shadow-md flex items-center justify-between transition-all active:scale-[0.98] cursor-pointer"
                  aria-label="Place Order and Pay"
                >
                  <div className="text-left">
                    <span className="block text-[10px] sm:text-xs uppercase opacity-85 font-bold tracking-wide">
                      {paymentMethod === 'online_razorpay'
                        ? 'To Pay (Online)'
                        : paymentMethod === 'sandbox_test'
                        ? 'To Pay (Sandbox)'
                        : 'Cash to Pay'}
                    </span>
                    <span className="text-base sm:text-lg font-black leading-tight">
                      ₹{(paymentMethod === 'cod' && codOption === 'extra_cash' && calculatedCodChange > 0
                          ? currentCashTendered
                          : remainingToPay
                        ).toFixed(0)}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 font-black text-sm sm:text-base">
                    <span>
                      {paymentMethod === 'online_razorpay'
                        ? 'Place Order & Pay'
                        : paymentMethod === 'sandbox_test'
                        ? '⚡ Instant Sandbox Pay'
                        : 'Place Order (COD)'}
                    </span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </div>
                </button>
              )}

              <div className="flex flex-col items-center justify-center gap-1 text-[10px] sm:text-xs text-gray-500 pt-1 text-center">
                <div className="flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>Secured with Razorpay 256-bit SSL encryption</span>
                </div>
                <p className="text-[10px] text-gray-400">
                  By confirming, you agree to OXRO's Terms &amp; Conditions, Cancellation &amp; Refund Policy.
                </p>
              </div>

            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default CheckoutModal;
