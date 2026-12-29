import React, { useState, useEffect, useRef } from 'react';
import {
  Wallet,
  ArrowRight,
  Plus,
  RefreshCw,
  Search,
  CheckCircle2,
  AlertCircle,
  Clock,
  ChevronRight,
  Receipt,
  X,
  Gift,
  Utensils,
  ShieldCheck,
  Info
} from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  getWalletBalance,
  getWalletTransactions,
  createTopUpOrder,
  verifyTopUpPayment,
  simulateTopUpPayment
} from '../utils/walletService';
import { loadRazorpayScript } from '../utils/razorpayService';
import { getStoredUser } from '../utils/authService';

const PRESET_AMOUNTS = [100, 200, 500, 1000];

// 3D Wallet Illustration matching the design
function Wallet3DIllustration({ className = "w-44 h-40" }) {
  return (
    <div className={`relative flex items-center justify-center shrink-0 ${className}`}>
      <svg viewBox="0 0 200 160" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-md">
        <defs>
          <linearGradient id="walletBodyGrad" x1="20" y1="30" x2="160" y2="140" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FF7A00" />
            <stop offset="0.6" stopColor="#1E3A8A" />
            <stop offset="1" stopColor="#D93D00" />
          </linearGradient>
          <linearGradient id="walletFlapGrad" x1="40" y1="40" x2="150" y2="120" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FF8F26" />
            <stop offset="1" stopColor="#E54600" />
          </linearGradient>
          <linearGradient id="goldCoinGrad" x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#FFE066" />
            <stop offset="0.5" stopColor="#FFC72C" />
            <stop offset="1" stopColor="#D99B00" />
          </linearGradient>
          <linearGradient id="coinRimGrad" x1="0" y1="0" x2="0" y2="1">
            <stop stopColor="#FFF2A3" />
            <stop offset="1" stopColor="#C48800" />
          </linearGradient>
          <filter id="softShadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="6" stdDeviation="5" floodColor="#B84200" floodOpacity="0.22" />
          </filter>
        </defs>

        {/* Base shadow */}
        <ellipse cx="105" cy="146" rx="72" ry="9" fill="#E8CBB5" fillOpacity="0.6" />

        {/* Small coin stack right bottom */}
        <g transform="translate(136, 122)">
          <ellipse cx="12" cy="18" rx="14" ry="5" fill="#D99B00" />
          <path d="M-2 14 C-2 17 26 17 26 14 L26 17 C26 20 -2 20 -2 17 Z" fill="#C48800" />
          <ellipse cx="12" cy="14" rx="14" ry="5" fill="url(#goldCoinGrad)" />
          
          <path d="M-2 9 C-2 12 26 12 26 9 L26 12 C26 15 -2 15 -2 12 Z" fill="#C48800" />
          <ellipse cx="12" cy="9" rx="14" ry="5" fill="url(#goldCoinGrad)" />
          <ellipse cx="12" cy="9" rx="11" ry="3.8" stroke="#FFE97F" strokeWidth="1" fill="none" />
          
          <path d="M-2 4 C-2 7 26 7 26 4 L26 7 C26 10 -2 10 -2 7 Z" fill="#C48800" />
          <ellipse cx="12" cy="4" rx="14" ry="5" fill="url(#goldCoinGrad)" />
          <ellipse cx="12" cy="4" rx="11" ry="3.8" stroke="#FFE97F" strokeWidth="1" fill="none" />
        </g>

        {/* Big Rupee Coin popping out */}
        <g transform="translate(80, 12)">
          <circle cx="28" cy="28" r="26" fill="url(#goldCoinGrad)" filter="url(#softShadow)" />
          <circle cx="28" cy="28" r="23" stroke="#FFF2A3" strokeWidth="2" fill="none" />
          <circle cx="28" cy="28" r="21" stroke="#C48800" strokeWidth="1" strokeDasharray="2 2" fill="none" />
          <text x="28" y="36" fontFamily="system-ui, -apple-system, sans-serif" fontSize="22" fontWeight="900" fill="#8C5800" textAnchor="middle">₹</text>
        </g>

        {/* Back wallet flap */}
        <rect x="36" y="48" width="112" height="74" rx="16" fill="#CC3B00" />

        {/* Main Wallet Body */}
        <rect x="32" y="58" width="118" height="78" rx="16" fill="url(#walletBodyGrad)" filter="url(#softShadow)" />

        {/* Subtle highlights */}
        <rect x="34" y="60" width="114" height="3" rx="1.5" fill="#FFA34D" fillOpacity="0.6" />

        {/* Front pouch flap with curve */}
        <path d="M32 78 C32 78, 70 88, 108 88 C132 88, 148 78, 148 78 L148 120 C148 128, 140 136, 132 136 L48 136 C40 136, 32 128, 32 120 Z" fill="url(#walletFlapGrad)" />

        {/* White OXRO circle logo on wallet front */}
        <g transform="translate(76, 96)">
          <circle cx="15" cy="15" r="13" fill="#FFFFFF" fillOpacity="0.95" />
          <path d="M11 15 C11 12 19 12 19 15 C19 18 11 18 11 15" stroke="#1E3A8A" strokeWidth="3" strokeLinecap="round" />
          <circle cx="15" cy="15" r="3" fill="#1E3A8A" />
        </g>

        {/* Snap button fastener */}
        <rect x="134" y="86" width="16" height="16" rx="8" fill="#E54600" />
        <circle cx="142" cy="94" r="4.5" fill="#FFE066" stroke="#C48800" strokeWidth="1.2" />

        {/* Small coin in front base */}
        <g transform="translate(126, 130)">
          <path d="M0 6 C0 9 20 9 20 6 L20 12 C20 15 0 15 0 12 Z" fill="#C48800" />
          <ellipse cx="10" cy="6" rx="10" ry="3.5" fill="url(#goldCoinGrad)" />
          <ellipse cx="10" cy="12" rx="10" ry="3.5" fill="url(#goldCoinGrad)" />
        </g>
      </svg>
    </div>
  );
}

export const WalletPage = ({
  onClose,
  isModal = false,
  onNavigateToHome,
  user = null,
  onOpenAuthModal
}) => {
  const [wallet, setWallet] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, totalPages: 1, totalCount: 0 });
  const [loading, setLoading] = useState(true);
  const [txnsLoading, setTxnsLoading] = useState(false);
  const [error, setError] = useState('');

  // Filtering & Search
  const [activeFilter, setActiveFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  // Add Money State
  const [topUpAmount, setTopUpAmount] = useState(500);
  const [customAmountInput, setCustomAmountInput] = useState('');
  const [isCustomMode, setIsCustomMode] = useState(false);
  const [topUpProcessing, setTopUpProcessing] = useState(false);
  const [topUpError, setTopUpError] = useState('');
  const [topUpSuccessData, setTopUpSuccessData] = useState(null);

  // Selected Transaction Details Modal
  const [selectedTxn, setSelectedTxn] = useState(null);
  const [showTermsModal, setShowTermsModal] = useState(false);

  const customInputRef = useRef(null);

  const currentUser = user || getStoredUser();
  const isSignedIn = Boolean(currentUser?.id);
  const userId = currentUser?.id || 'guest';

  const promptSignIn = () => {
    setTopUpError('Please sign in first to add money to your wallet.');
    if (isModal && onClose) {
      onClose();
    }
    if (onOpenAuthModal) {
      onOpenAuthModal();
    }
  };

  // Load Wallet Summary
  const fetchWallet = async () => {
    try {
      const data = await getWalletBalance(userId);
      setWallet(data);
    } catch (err) {
      console.error('Failed to load wallet:', err);
      setError('Unable to load wallet balance.');
    } finally {
      setLoading(false);
    }
  };

  // Load Transactions (Real data from backend API)
  const fetchTransactions = async (page = 1, filter = activeFilter, search = searchQuery) => {
    setTxnsLoading(true);
    try {
      const res = await getWalletTransactions(userId, {
        type: filter,
        search,
        page,
        limit: 10
      });
      setTransactions(res.transactions || []);
      setPagination(res.pagination || { page: 1, limit: 10, totalPages: 1, totalCount: 0 });
    } catch (err) {
      console.error('Failed to load transactions:', err);
      setTransactions([]);
    } finally {
      setTxnsLoading(false);
    }
  };

  useEffect(() => {
    if (isSignedIn) {
      setTopUpError('');
    }
    fetchWallet();
    fetchTransactions(1, activeFilter, searchQuery);

    const handleWalletUpdated = () => {
      fetchWallet();
      fetchTransactions(1, activeFilter, searchQuery);
    };

    window.addEventListener('oxro-wallet-updated', handleWalletUpdated);
    return () => window.removeEventListener('oxro-wallet-updated', handleWalletUpdated);
  }, [userId]);

  const handleFilterChange = (filterVal) => {
    setActiveFilter(filterVal);
    setCurrentPage(1);
    fetchTransactions(1, filterVal, searchQuery);
  };

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearchQuery(val);
    setCurrentPage(1);
    fetchTransactions(1, activeFilter, val);
  };

  const handleSelectPreset = (amt) => {
    setIsCustomMode(false);
    setTopUpAmount(amt);
    setCustomAmountInput('');
    setTopUpError('');
  };

  const handleCustomAmountChange = (e) => {
    const val = e.target.value.replace(/[^0-9]/g, '');
    setCustomAmountInput(val);
    setIsCustomMode(true);
    setTopUpError('');
    if (val) {
      setTopUpAmount(Number(val));
    }
  };

  const effectiveAmount = isCustomMode
    ? (Number(customAmountInput) || 0)
    : topUpAmount;

  // Trigger celebration confetti
  const triggerCelebration = () => {
    try {
      confetti({
        particleCount: 90,
        spread: 65,
        origin: { y: 0.6 }
      });
    } catch (e) {}
  };

  // Add Money Execution via Razorpay
  const handleProceedAddMoney = async () => {
    if (!isSignedIn) {
      promptSignIn();
      return;
    }

    setTopUpError('');
    const amt = effectiveAmount;

    if (!amt || isNaN(amt) || amt < 10) {
      setTopUpError('Minimum top-up amount is ₹10.');
      return;
    }
    if (amt > 20000) {
      setTopUpError('Maximum top-up amount is ₹20,000 per transaction.');
      return;
    }

    setTopUpProcessing(true);

    try {
      const idempotencyKey = `topup-req-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const orderData = await createTopUpOrder({
        amount: amt,
        customerEmail: currentUser?.email || 'customer@oxro.com',
        customerPhone: '+91 98765 43210',
        idempotencyKey
      });

      if (orderData.isSimulated) {
        return handleSimulateAddMoney();
      }
      if (!orderData.keyId || !orderData.razorpayOrderId || !orderData.amountInPaise) {
        return handleSimulateAddMoney();
      }

      const isLoaded = await loadRazorpayScript();
      if (!isLoaded || typeof window === 'undefined' || !window.Razorpay) {
        return handleSimulateAddMoney();
      }

      const options = {
        key: orderData.keyId,
        amount: orderData.amountInPaise,
        currency: orderData.currency || 'INR',
        name: 'OXRO Food Delivery',
        description: `Add ₹${amt} to OXRO Digital Wallet`,
        image: '/logo.webp',
        order_id: orderData.razorpayOrderId,
        prefill: {
          name: currentUser?.name || 'Valued Customer',
          email: currentUser?.email || 'customer@oxro.com',
          contact: '+91 98765 43210'
        },
        theme: {
          color: '#1E3A8A'
        },
        handler: async (response) => {
          try {
            const verifyRes = await verifyTopUpPayment({
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
              idempotencyKey
            });

            setTopUpProcessing(false);
            setTopUpSuccessData({
              amount: amt,
              paymentId: response.razorpay_payment_id,
              orderId: response.razorpay_order_id,
              transaction: verifyRes.transaction
            });
            triggerCelebration();
            fetchWallet();
            fetchTransactions(1, activeFilter, searchQuery);
          } catch (verifyErr) {
            setTopUpProcessing(false);
            setTopUpError(verifyErr.message || 'Payment verification failed on server.');
          }
        },
        modal: {
          ondismiss: () => {
            setTopUpProcessing(false);
          }
        }
      };

      if (typeof window !== 'undefined' && window.Razorpay) {
        const rzp = new window.Razorpay(options);
        rzp.on('payment.failed', (resp) => {
          setTopUpProcessing(false);
          setTopUpError(resp.error?.description || 'Payment was cancelled or failed.');
        });
        rzp.open();
      } else {
        throw new Error('Razorpay client not ready.');
      }
    } catch (err) {
      console.error('Add Money Error:', err);
      setTopUpProcessing(false);
      setTopUpError(err.message || 'Failed to initialize top-up.');
    }
  };

  const handleSimulateAddMoney = async () => {
    if (!isSignedIn) {
      promptSignIn();
      return;
    }

    setTopUpError('');
    setTopUpProcessing(true);
    try {
      const res = await simulateTopUpPayment({
        amount: effectiveAmount,
        customerEmail: currentUser?.email
      });
      setTopUpProcessing(false);
      setTopUpSuccessData({
        amount: effectiveAmount,
        paymentId: res.transaction?.razorpayPaymentId || `sim_${Date.now()}`,
        transaction: res.transaction
      });
      triggerCelebration();
      fetchWallet();
      fetchTransactions(1, activeFilter, searchQuery);
    } catch (err) {
      setTopUpProcessing(false);
      setTopUpError(err.message || 'Payment simulation failed.');
    }
  };

  const focusAddMoneyInput = () => {
    if (!isSignedIn) {
      promptSignIn();
      return;
    }
    if (customInputRef.current) {
      customInputRef.current.focus();
    }
  };

  // Helper for Transaction Row Icon
  const getRowIcon = (type, direction) => {
    if (type === 'TOPUP') {
      return (
        <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
          <Plus className="w-4 h-4 stroke-[3]" />
        </div>
      );
    }
    if (type === 'ORDER_PAYMENT') {
      return (
        <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-900 flex items-center justify-center shrink-0">
          <Utensils className="w-4 h-4" />
        </div>
      );
    }
    if (type === 'CASHBACK' || type === 'PROMO_CREDIT') {
      return (
        <div className="w-8 h-8 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center shrink-0">
          <Gift className="w-4 h-4" />
        </div>
      );
    }
    if (type === 'REFUND') {
      return (
        <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-900 flex items-center justify-center shrink-0">
          <RefreshCw className="w-4 h-4" />
        </div>
      );
    }
    return (
      <div className="w-8 h-8 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
        <ShieldCheck className="w-4 h-4" />
      </div>
    );
  };

  // Helper for Transaction Row Title & Subtitle
  const getRowDescription = (txn) => {
    if (txn.type === 'TOPUP') {
      return {
        title: 'Money Added',
        sub: txn.metadata?.method ? `${txn.metadata.method} Payment` : 'Razorpay Payment'
      };
    }
    if (txn.type === 'ORDER_PAYMENT') {
      return {
        title: 'Order Payment',
        sub: txn.orderId ? `Order #${txn.orderId}` : (txn.referenceId || 'Food Checkout')
      };
    }
    if (txn.type === 'CASHBACK') {
      return {
        title: 'Cashback Received',
        sub: txn.orderId ? `Order #${txn.orderId}` : 'Promotional Order Reward'
      };
    }
    if (txn.type === 'REFUND') {
      return {
        title: 'Refund Credited',
        sub: txn.orderId ? `Order #${txn.orderId} (Cancelled)` : 'Order Cancellation'
      };
    }
    return {
      title: txn.description || 'Wallet Transaction',
      sub: txn.referenceId || ''
    };
  };

  const content = (
    <div className="w-full max-w-5xl mx-auto space-y-6">
      
      {/* Page Title & Subtitle */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111827] tracking-tight">
          My Wallet
        </h1>
        <p className="text-xs sm:text-sm text-gray-500 mt-1">
          Manage your wallet balance, add money and view transaction history.
        </p>
      </div>

      {/* Top 2-Column Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        
        {/* Left Column (Available Balance + Cashback) */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          
          {/* Card 1: Available Balance Card with 3D Illustration */}
          <div className="bg-gradient-to-r from-[#FFF5EC] via-[#FFF2E6] to-[#FFEFE0] border border-[#FFE3CC] rounded-3xl p-4 xs:p-6 sm:p-7 relative overflow-hidden flex flex-col justify-between shadow-xs">
            <div className="flex items-center justify-between gap-2.5 xs:gap-4">
              <div className="space-y-1.5 xs:space-y-2 z-10 flex-1 min-w-0">
                <span className="text-xs sm:text-sm font-semibold text-gray-700">
                  Available Balance
                </span>
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl xs:text-4xl sm:text-5xl font-black text-gray-900 font-display tracking-tight">
                    ₹{wallet ? wallet.balance.toLocaleString('en-IN') : '0'}
                  </span>
                </div>
                <p className="text-[11px] xs:text-xs text-gray-500 font-medium max-w-[220px] pt-0.5">
                  Use your wallet to pay for your food orders.
                </p>

                <div className="pt-1.5 xs:pt-2">
                  <button
                    type="button"
                    onClick={focusAddMoneyInput}
                    className="inline-flex items-center gap-1.5 px-4 xs:px-6 py-2 xs:py-2.5 rounded-full bg-[#1E3A8A] hover:bg-[#E04800] text-white font-bold text-xs sm:text-sm shadow-md shadow-blue-900/25 active:scale-95 transition-all cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 xs:w-4 xs:h-4 stroke-[3]" />
                    <span>Add Money</span>
                  </button>
                </div>
              </div>

              {/* 3D Wallet & Coins Illustration */}
              <Wallet3DIllustration className="w-24 h-22 xs:w-36 xs:h-32 sm:w-48 sm:h-44 shrink-0 -mr-1 sm:-mr-4" />
            </div>
          </div>

          {/* Card 2: Your Cashback Banner */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-xs p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-[#1E3A8A] shrink-0">
                <Gift className="w-5 h-5 stroke-[2.2]" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-bold text-gray-800">Your Cashback</span>
                  <span title="Cashback earned on eligible orders" className="cursor-help text-gray-400 hover:text-gray-600">
                    <Info className="w-3.5 h-3.5" />
                  </span>
                </div>
                <p className="text-xs text-gray-500 mt-0.5">Use on your next order</p>
              </div>
            </div>

            <div className="flex items-center gap-1 text-emerald-600 font-black text-base sm:text-lg">
              <span>₹{wallet ? (wallet.totalCashback || wallet.promoBalance || 0).toLocaleString('en-IN') : '0'}</span>
              <ChevronRight className="w-4 h-4 text-gray-400 stroke-[2.5]" />
            </div>
          </div>

          {/* Card 3: Wallet Guidelines & Policy Note */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-xs p-5">
            <h4 className="text-[11px] font-bold uppercase tracking-widest text-gray-400 mb-3 font-display">
              NOTE
            </h4>
            <ul className="space-y-3 text-xs sm:text-[13px] text-gray-700 leading-relaxed">
              <li className="flex items-start gap-2.5">
                <span className="text-gray-400 text-sm leading-none mt-1 select-none">•</span>
                <span>Money added has an expiry of 1 year</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="text-gray-400 text-sm leading-none mt-1 select-none">•</span>
                <span>Balance can not be transferred to a bank account as per RBI guidelines</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="text-gray-400 text-sm leading-none mt-1 select-none">•</span>
                <span>Oxro Money can be used exclusively on Oxro.</span>
              </li>
            </ul>
          </div>

        </div>

        {/* Right Column (Add Money Card) */}
        <div className="lg:col-span-5">
          <div className="bg-white rounded-3xl border border-gray-100 shadow-xs p-5 sm:p-6 flex flex-col justify-between">
            
            {/* Header */}
            <div>
              <h3 className="text-base font-extrabold text-gray-900">Add Money</h3>
              <p className="text-xs text-gray-500 mt-0.5">
                {isSignedIn ? 'Choose an amount to add to your wallet' : 'Sign in to add money to your wallet'}
              </p>
            </div>

            {!isSignedIn && (
              <div className="mt-3 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-center justify-between gap-2">
                <span className="font-semibold">Please sign in to add money to your OXRO Wallet.</span>
                <button
                  type="button"
                  onClick={promptSignIn}
                  className="shrink-0 px-3 py-1 rounded-lg bg-[#1E3A8A] hover:bg-[#0A2540] text-white font-bold text-[11px] cursor-pointer transition"
                >
                  Sign In
                </button>
              </div>
            )}

            {/* Preset Amount Buttons */}
            <div className="grid grid-cols-2 xs:grid-cols-4 gap-2 my-4">
              {PRESET_AMOUNTS.map((amt) => {
                const isSelected = !isCustomMode && topUpAmount === amt;
                return (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => handleSelectPreset(amt)}
                    className={`py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all text-center cursor-pointer ${
                      isSelected
                        ? 'border-2 border-[#1E3A8A] bg-[#FFF5EF] text-[#1E3A8A]'
                        : 'border border-gray-200 bg-white text-gray-800 hover:border-gray-300'
                    }`}
                  >
                    ₹{amt.toLocaleString('en-IN')}
                  </button>
                );
              })}
            </div>

            {/* Custom Amount Field */}
            <div>
              <label className="text-[11px] font-semibold text-gray-500 block mb-1">
                Custom Amount
              </label>
              <div className="border border-gray-200 focus-within:border-[#1E3A8A] rounded-xl px-3.5 py-2.5 flex items-center gap-2 bg-white transition">
                <span className="text-sm font-bold text-gray-800">₹</span>
                <input
                  ref={customInputRef}
                  type="text"
                  inputMode="numeric"
                  placeholder="Enter amount"
                  value={customAmountInput}
                  onChange={handleCustomAmountChange}
                  className="w-full text-xs sm:text-sm font-semibold text-gray-900 placeholder:text-gray-400 focus:outline-none"
                />
              </div>
            </div>

            {/* Payment Summary */}
            <div className="mt-4 pt-3 border-t border-gray-50 space-y-1.5">
              <p className="text-[11px] font-bold text-gray-800 mb-1">Payment Summary</p>
              <div className="flex justify-between text-xs text-gray-500">
                <span>Amount</span>
                <span className="font-semibold text-gray-900">₹{effectiveAmount}</span>
              </div>
              <div className="flex justify-between text-xs text-gray-500">
                <span>Convenience Fee</span>
                <span className="font-semibold text-gray-900">₹0</span>
              </div>
              <div className="border-t border-gray-100 my-1 pt-1.5 flex justify-between items-baseline">
                <span className="text-xs font-bold text-gray-900">Total Payable</span>
                <span className="text-base font-black text-gray-900 font-display">₹{effectiveAmount}</span>
              </div>
            </div>

            {/* Validation / Topup Error */}
            {topUpError && (
              <div className="mt-2.5 space-y-2">
                <p className="text-xs text-rose-500 font-medium flex items-center gap-1.5 bg-rose-50 p-2 rounded-lg border border-rose-100">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                  <span>{topUpError}</span>
                </p>
                {isSignedIn && import.meta.env.DEV && (
                  <button
                    type="button"
                    onClick={handleSimulateAddMoney}
                    disabled={topUpProcessing}
                    className="w-full py-2 px-3 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-200 text-[#1E3A8A] font-extrabold text-xs transition cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-[#1E3A8A]" />
                    <span>Complete Test Payment (Dev Mode)</span>
                  </button>
                )}
              </div>
            )}

            {/* Topup Success Message */}
            {topUpSuccessData && (
              <div className="mt-3 p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>₹{topUpSuccessData.amount} added successfully!</span>
              </div>
            )}

            {/* Continue to Payment / Sign In Button */}
            {!isSignedIn ? (
              <button
                type="button"
                onClick={promptSignIn}
                className="w-full mt-4 py-3 rounded-xl bg-[#1E3A8A] hover:bg-[#0A2540] text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md shadow-blue-900/20 active:scale-98 transition cursor-pointer"
              >
                <span>Sign In to Add Money</span>
                <ArrowRight className="w-4 h-4 stroke-[2.5]" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleProceedAddMoney}
                disabled={topUpProcessing}
                className="w-full mt-4 py-3 rounded-xl bg-[#1E3A8A] hover:bg-[#E04800] text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md shadow-blue-900/20 active:scale-98 transition cursor-pointer disabled:opacity-60"
              >
                {topUpProcessing ? (
                  <span>Processing Razorpay...</span>
                ) : (
                  <>
                    <span>Continue to Payment</span>
                    <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                  </>
                )}
              </button>
            )}

          </div>
        </div>

      </div>

      {/* Bottom Section: Transaction History */}
      <div id="oxro-transaction-history" className="bg-white rounded-3xl border border-gray-100 shadow-xs p-5 sm:p-7 overflow-hidden">
        
        {/* Header with Title & Filter Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-gray-100">
          <div>
            <h3 className="text-base sm:text-lg font-black text-gray-900">
              Transaction History
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">
              Your recent wallet transactions
            </p>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
            {/* Filter Dropdown */}
            <div className="relative">
              <select
                value={activeFilter}
                onChange={(e) => handleFilterChange(e.target.value)}
                className="appearance-none pl-3 pr-8 py-2 rounded-xl border border-gray-200 text-xs font-semibold bg-white text-gray-700 cursor-pointer focus:outline-none focus:border-[#1E3A8A]"
              >
                <option value="all">All Transactions</option>
                <option value="TOPUP">Money Added</option>
                <option value="ORDER_PAYMENT">Order Payments</option>
                <option value="CASHBACK">Cashback</option>
                <option value="REFUND">Refunds</option>
              </select>
              <div className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400">
                <ChevronRight className="w-3.5 h-3.5 rotate-90" />
              </div>
            </div>

            {/* Search Box */}
            <div className="relative flex-1 sm:w-60">
              <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={handleSearchChange}
                placeholder="Search by order ID or reference..."
                className="w-full pl-8 pr-3 py-2 rounded-xl border border-gray-200 text-xs text-gray-800 placeholder:text-gray-400 focus:outline-none focus:border-[#1E3A8A]"
              />
            </div>
          </div>
        </div>

        {/* Transactions Table / List */}
        <div className="overflow-x-auto">
          {txnsLoading ? (
            <div className="py-12 text-center text-xs text-gray-400">
              Loading transactions...
            </div>
          ) : transactions.length === 0 ? (
            <div className="py-12 text-center">
              <div className="w-12 h-12 rounded-full bg-blue-50 text-[#1E3A8A] flex items-center justify-center mx-auto mb-2">
                <Receipt className="w-5 h-5" />
              </div>
              <p className="text-sm font-bold text-gray-800">No transactions yet</p>
              <p className="text-xs text-gray-400 mt-1 max-w-sm mx-auto">
                Add money to your wallet or pay for food orders to see your real transaction history here.
              </p>
            </div>
          ) : (
            <>
              {/* Mobile Compact Transaction Cards (< 640px) */}
              <div className="block sm:hidden divide-y divide-gray-100">
                {transactions.map((txn) => {
                  const isCredit = txn.direction === 'credit';
                  const rowDesc = getRowDescription(txn);
                  const formattedDate = new Date(txn.createdAt || txn.timestamp).toLocaleDateString('en-GB', {
                    day: 'numeric',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit'
                  });

                  return (
                    <div
                      key={txn.transactionId || txn.id}
                      onClick={() => setSelectedTxn(txn)}
                      className="py-3 px-1 flex items-start justify-between gap-3 active:bg-gray-50/80 cursor-pointer transition-colors"
                    >
                      <div className="flex items-start gap-2.5 min-w-0 flex-1">
                        <div className="mt-0.5 shrink-0">
                          {getRowIcon(txn.type, txn.direction)}
                        </div>
                        <div className="min-w-0 flex-1">
                          <span className="text-xs font-bold text-gray-900 block truncate">
                            {rowDesc.title}
                          </span>
                          <span className="text-[11px] text-gray-400 block truncate">
                            {formattedDate}
                          </span>
                          <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                            <span
                              className={`inline-block px-2 py-0.2 rounded-full text-[10px] font-bold ${
                                isCredit
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                                  : 'bg-rose-50 text-rose-600 border border-rose-100'
                              }`}
                            >
                              {isCredit ? 'Credit' : 'Debit'}
                            </span>
                            <span className="text-[10px] text-gray-500 font-medium">
                              Bal: ₹{txn.balanceAfterInRupees !== undefined ? txn.balanceAfterInRupees : (txn.balanceAfter / 100)}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <span
                          className={`text-xs xs:text-sm font-black block ${
                            isCredit ? 'text-emerald-600' : 'text-rose-600'
                          }`}
                        >
                          {isCredit ? '+' : '-'} ₹{txn.amountInRupees || (txn.amount / 100) || txn.amount}
                        </span>
                        <span className="text-[10px] font-semibold text-emerald-700 block capitalize mt-0.5">
                          {txn.status === 'successful' ? 'Success' : txn.status}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Desktop Table (>= 640px) */}
              <div className="hidden sm:block overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[640px]">
                  <thead>
                    <tr className="border-b border-gray-100 text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                      <th className="py-3 px-2">Date & Time</th>
                      <th className="py-3 px-2">Description</th>
                      <th className="py-3 px-2 text-center">Type</th>
                      <th className="py-3 px-2 text-right">Amount</th>
                      <th className="py-3 px-2 text-center">Status</th>
                      <th className="py-3 px-2 text-right">Balance</th>
                      <th className="py-3 px-2 text-right"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {transactions.map((txn) => {
                      const isCredit = txn.direction === 'credit';
                      const rowDesc = getRowDescription(txn);
                      const formattedDate = new Date(txn.createdAt || txn.timestamp).toLocaleDateString('en-GB', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      });

                      return (
                        <tr
                          key={txn.transactionId || txn.id}
                          onClick={() => setSelectedTxn(txn)}
                          className="hover:bg-gray-50/70 transition cursor-pointer group"
                        >
                          {/* Date & Time */}
                          <td className="py-3.5 px-2 text-xs text-gray-500 whitespace-nowrap">
                            {formattedDate}
                          </td>

                          {/* Description with Icon */}
                          <td className="py-3.5 px-2">
                            <div className="flex items-center gap-2.5">
                              {getRowIcon(txn.type, txn.direction)}
                              <div>
                                <span className="text-xs font-bold text-gray-900 block">
                                  {rowDesc.title}
                                </span>
                                <span className="text-[11px] text-gray-400 block truncate max-w-[180px]">
                                  {rowDesc.sub}
                                </span>
                              </div>
                            </div>
                          </td>

                          {/* Type Badge */}
                          <td className="py-3.5 px-2 text-center whitespace-nowrap">
                            <span
                              className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                                isCredit
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                                  : 'bg-rose-50 text-rose-600 border border-rose-100'
                              }`}
                            >
                              {isCredit ? 'Credit' : 'Debit'}
                            </span>
                          </td>

                          {/* Amount */}
                          <td className="py-3.5 px-2 text-right whitespace-nowrap">
                            <span
                              className={`text-xs sm:text-sm font-extrabold ${
                                isCredit ? 'text-emerald-600' : 'text-rose-600'
                              }`}
                            >
                              {isCredit ? '+' : '-'} ₹{txn.amountInRupees || (txn.amount / 100) || txn.amount}
                            </span>
                          </td>

                          {/* Status */}
                          <td className="py-3.5 px-2 text-center whitespace-nowrap">
                            <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-100 capitalize">
                              {txn.status === 'successful' ? 'Success' : txn.status}
                            </span>
                          </td>

                          {/* Balance After */}
                          <td className="py-3.5 px-2 text-right whitespace-nowrap text-xs font-bold text-gray-800">
                            ₹{txn.balanceAfterInRupees !== undefined ? txn.balanceAfterInRupees : (txn.balanceAfter / 100)}
                          </td>

                          {/* Chevron Arrow */}
                          <td className="py-3.5 px-2 text-right whitespace-nowrap">
                            <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-gray-600 transition" />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>

        {/* Pagination Controls */}
        {pagination.totalPages > 1 && (
          <div className="pt-4 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
            <span>
              Page {pagination.page} of {pagination.totalPages} ({pagination.totalCount} transactions)
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={pagination.page <= 1}
                onClick={() => {
                  const p = pagination.page - 1;
                  setCurrentPage(p);
                  fetchTransactions(p, activeFilter, searchQuery);
                }}
                className="px-2.5 py-1 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-40 cursor-pointer"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => {
                  const p = pagination.page + 1;
                  setCurrentPage(p);
                  fetchTransactions(p, activeFilter, searchQuery);
                }}
                className="px-2.5 py-1 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-40 cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>
        )}

      </div>

      {/* Transaction Details Modal */}
      {selectedTxn && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-3xl w-full max-w-sm shadow-xl border border-gray-100 p-6 relative animate-scale-up">
            <button
              type="button"
              onClick={() => setSelectedTxn(null)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 p-1 rounded-full"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="text-center pt-2 pb-4">
              <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-2">
                <Receipt className="w-6 h-6" />
              </div>
              <h4 className="text-base font-black text-gray-900">Transaction Details</h4>
              <p className="text-xs text-gray-500 mt-0.5">ID: {selectedTxn.transactionId}</p>
            </div>

            <div className="space-y-2.5 text-xs border-t border-gray-100 pt-3">
              <div className="flex justify-between">
                <span className="text-gray-500">Amount:</span>
                <strong className={`text-sm ${selectedTxn.direction === 'credit' ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {selectedTxn.direction === 'credit' ? '+' : '-'} ₹{selectedTxn.amountInRupees || (selectedTxn.amount / 100)}
                </strong>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Status:</span>
                <span className="font-bold text-emerald-700 capitalize">{selectedTxn.status}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Description:</span>
                <span className="font-semibold text-gray-800 text-right max-w-[180px]">{selectedTxn.description}</span>
              </div>
              {selectedTxn.orderId && (
                <div className="flex justify-between">
                  <span className="text-gray-500">Related Order:</span>
                  <span className="font-bold text-gray-900">{selectedTxn.orderId}</span>
                </div>
              )}
              {selectedTxn.razorpayPaymentId && (
                <div className="flex justify-between">
                  <span className="text-gray-500">Razorpay Ref:</span>
                  <span className="font-bold text-gray-900">{selectedTxn.razorpayPaymentId}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-gray-500">Timestamp:</span>
                <span className="text-gray-700">
                  {new Date(selectedTxn.createdAt || selectedTxn.timestamp).toLocaleString('en-IN')}
                </span>
              </div>
              <div className="pt-2 border-t border-gray-100 flex justify-between font-bold">
                <span className="text-gray-600">Updated Balance:</span>
                <span className="text-gray-900 font-display">₹{selectedTxn.balanceAfterInRupees !== undefined ? selectedTxn.balanceAfterInRupees : (selectedTxn.balanceAfter / 100)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSelectedTxn(null)}
              className="w-full mt-5 py-2.5 rounded-xl bg-gray-900 text-white font-bold text-xs hover:bg-black transition cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Wallet Terms & Conditions Modal */}
      {showTermsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl border border-gray-100 p-6 relative animate-scale-up">
            <button
              type="button"
              onClick={() => setShowTermsModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 p-1 rounded-full transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-[#1E3A8A]">
                <ShieldCheck className="w-5 h-5 stroke-[2.2]" />
              </div>
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-[#1E3A8A]">Guidelines & Policy</span>
                <h4 className="text-base font-black text-gray-900 font-display">Oxro Money Terms & Conditions</h4>
              </div>
            </div>

            <div className="space-y-3 text-xs text-gray-600 border-t border-gray-100 pt-3 max-h-[60vh] overflow-y-auto pr-1">
              <div className="bg-blue-50/50 p-3 rounded-xl border border-blue-100">
                <p className="font-bold text-gray-900 text-xs mb-1">1. 1-Year Expiry on Added Money</p>
                <p className="text-[11px] text-gray-600 leading-relaxed">
                  Funds added to your Oxro digital wallet have a validity of 365 days from the date of recharge.
                </p>
              </div>

              <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                <p className="font-bold text-gray-900 text-xs mb-1">2. RBI Regulatory Guidelines</p>
                <p className="text-[11px] text-gray-600 leading-relaxed">
                  In compliance with Reserve Bank of India (RBI) regulations for semi-closed prepaid instruments, balance stored in Oxro Money cannot be transferred or withdrawn to any external bank account.
                </p>
              </div>

              <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                <p className="font-bold text-gray-900 text-xs mb-1">3. Exclusive Platform Usage</p>
                <p className="text-[11px] text-gray-600 leading-relaxed">
                  Oxro Money can be used exclusively on Oxro Food Delivery across all restaurant and grocery orders.
                </p>
              </div>

              <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                <p className="font-bold text-gray-900 text-xs mb-1">4. Instant Refunds & Cashback</p>
                <p className="text-[11px] text-gray-600 leading-relaxed">
                  Refunds for cancelled or modified orders credited to Oxro Money are available instantly for your next checkout.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowTermsModal(false)}
              className="w-full mt-4 py-2.5 rounded-xl bg-gray-900 text-white font-bold text-xs hover:bg-black transition cursor-pointer"
            >
              I Understand
            </button>
          </div>
        </div>
      )}

    </div>
  );

  // If rendered as modal
  if (isModal) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs animate-fade-in overflow-y-auto">
        <div className="relative bg-[#F8FAFC] rounded-3xl w-full max-w-5xl shadow-2xl border border-gray-100 overflow-hidden flex flex-col max-h-[92vh] animate-scale-up">
          <div className="absolute top-4 right-4 z-20">
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/90 hover:bg-white text-gray-700 shadow-sm flex items-center justify-center transition cursor-pointer"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="p-4 sm:p-6 overflow-y-auto space-y-6">
            {content}
          </div>
        </div>
      </div>
    );
  }

  // Standalone Full-Page View
  return (
    <div className="min-h-screen bg-[#F8FAFC] pt-24 pb-16 px-3 sm:px-6 lg:px-8">
      {content}
    </div>
  );
};

export default WalletPage;
