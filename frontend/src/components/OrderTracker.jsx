import React, { useState, useEffect } from 'react';
import {
  Clock,
  CheckCircle2,
  Bike,
  Soup,
  Phone,
  X,
  ChevronUp,
  ChevronDown,
  MapPin,
  Wallet,
  ShieldCheck,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import {
  getPendingSmartChange,
  customerApproveSmartChange
} from '../utils/walletService';

export const OrderTracker = ({ order, onDismiss, onOpenWallet, onOpenDeliveryPartnerPortal }) => {
  if (!order) return null;

  const [expanded, setExpanded] = useState(true);
  const [secondsLeft, setSecondsLeft] = useState(18 * 60); // 18 mins
  const [stage, setStage] = useState(1); // 1: Confirmed, 2: Kitchen, 3: On the way, 4: Delivered

  // Smart Change state
  const [smartChangeReq, setSmartChangeReq] = useState(null);
  const [smartChangeSuccess, setSmartChangeSuccess] = useState(null);
  const [isApproving, setIsApproving] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setStage(4);
          return 0;
        }
        if (prev === 14 * 60) setStage(2);
        if (prev === 8 * 60) setStage(3);
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Check and listen for Smart Change authorization requests
  useEffect(() => {
    if (order.orderId) {
      getPendingSmartChange(order.orderId).then((pending) => {
        if (pending && pending.status === 'pending_approval') {
          setSmartChangeReq(pending);
        }
      });
    }

    const handleReq = (e) => {
      const detail = e.detail;
      if (detail && (!order.orderId || detail.orderId === order.orderId)) {
        setSmartChangeReq(detail);
        setExpanded(true);
      }
    };

    const handleWalletUpdated = (e) => {
      const detail = e.detail;
      if (detail) {
        setSmartChangeSuccess(detail);
        setSmartChangeReq(null);
        setExpanded(true);
      }
    };

    window.addEventListener('oxro-smart-change-requested', handleReq);
    window.addEventListener('oxro-wallet-updated', handleWalletUpdated);

    return () => {
      window.removeEventListener('oxro-smart-change-requested', handleReq);
      window.removeEventListener('oxro-wallet-updated', handleWalletUpdated);
    };
  }, [order.orderId]);

  const handleApproveSmartChange = async () => {
    if (!smartChangeReq) return;
    setIsApproving(true);
    try {
      await customerApproveSmartChange(smartChangeReq.orderId, order.customerId || 'user-demo-001');
      setSmartChangeReq((prev) => ({ ...prev, status: 'approved_by_customer' }));
    } catch (err) {
      alert(err.message || 'Failed to approve');
    } finally {
      setIsApproving(false);
    }
  };

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const isCod = order.paymentMethod === 'cod';

  return (
    <div className="fixed bottom-3 sm:bottom-5 left-3 right-3 sm:left-auto sm:right-6 sm:w-96 z-40 max-w-sm ml-auto">
      <div className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl border-2 border-brand-orange overflow-hidden animate-slide-up">
        
        {/* Header bar */}
        <div className="bg-gradient-to-r from-[#0A2540] to-[#1E3A8A] p-3 sm:p-4 text-white flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 flex-1">
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/20 flex items-center justify-center animate-pulse shrink-0">
              <Bike className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" />
            </div>
            <div className="min-w-0 flex-1">
              <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider block opacity-90 truncate">
                Live Delivery Tracking
              </span>
              <h4 className="text-xs sm:text-sm font-extrabold font-display leading-tight truncate">
                {stage === 1 && 'Order Confirmed!'}
                {stage === 2 && 'Kitchen is preparing!'}
                {stage === 3 && 'Partner is on the way!'}
                {stage === 4 && 'Your food has arrived!'}
              </h4>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <span className="text-[11px] sm:text-xs font-black bg-white text-brand-orange px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full shadow">
              {formatTime(secondsLeft)}
            </span>
            <button
              onClick={() => setExpanded(!expanded)}
              className="text-white hover:bg-white/20 w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center transition active:scale-90"
              aria-label={expanded ? 'Collapse order tracker' : 'Expand order tracker'}
            >
              {expanded ? <ChevronDown className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> : <ChevronUp className="w-3.5 h-3.5 sm:w-4 sm:h-4" />}
            </button>
            <button
              onClick={onDismiss}
              className="text-white hover:bg-white/20 w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center transition active:scale-90"
              aria-label="Dismiss order tracker"
            >
              <X className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>
          </div>
        </div>

        {/* Stepper Progress */}
        <div className="p-2.5 sm:p-4 bg-gray-50 border-b border-gray-100">
          <div className="grid grid-cols-4 gap-1 relative">
            {[
              { num: 1, title: 'Confirmed' },
              { num: 2, title: 'Kitchen' },
              { num: 3, title: 'On Way' },
              { num: 4, title: 'Arrived' }
            ].map((step) => {
              const active = stage >= step.num;
              return (
                <div key={step.num} className="flex flex-col items-center">
                  <div
                    className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full flex items-center justify-center text-[9px] sm:text-[10px] font-black transition-all ${
                      active
                        ? 'bg-brand-orange text-white ring-2 ring-blue-200'
                        : 'bg-gray-200 text-gray-500'
                    }`}
                  >
                    {stage > step.num ? '✓' : step.num}
                  </div>
                  <span
                    className={`text-[9px] sm:text-[10px] font-bold mt-1 text-center truncate w-full ${
                      active ? 'text-brand-orange' : 'text-gray-400'
                    }`}
                  >
                    {step.title}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Expanded Info */}
        {expanded && (
          <div className="p-3 sm:p-4 bg-white space-y-2.5 sm:space-y-3 text-xs max-h-[60vh] overflow-y-auto">
            
            {/* ============= 1. ACTIVE SMART CHANGE AUTHORIZATION CARD ============= */}
            {smartChangeReq && (
              <div className="p-3.5 rounded-2xl bg-gradient-to-br from-blue-900 to-amber-500 text-white shadow-md space-y-2.5 animate-bounce-subtle">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-amber-200" />
                    <span className="font-black text-xs uppercase tracking-wider">
                      OXRO Smart Change Request
                    </span>
                  </div>
                  <span className="font-mono font-black text-xs bg-black/20 px-2 py-0.5 rounded-full">
                    PIN: {smartChangeReq.authCode}
                  </span>
                </div>

                <p className="text-[11px] leading-relaxed text-blue-50 font-medium">
                  Delivery partner collected <strong>₹{smartChangeReq.cashReceived}</strong> for your ₹{smartChangeReq.orderAmount} order. Receive <strong>₹{smartChangeReq.changeAmount}</strong> as instant wallet credit?
                </p>

                {smartChangeReq.status === 'approved_by_customer' ? (
                  <div className="bg-white/20 p-2 rounded-xl text-center text-xs font-bold text-white flex items-center justify-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                    <span>Approved! Delivery partner completing transfer...</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={handleApproveSmartChange}
                      disabled={isApproving}
                      className="flex-1 py-2 px-3 rounded-xl bg-white text-brand-orange font-black text-xs shadow hover:bg-blue-50 active:scale-95 transition cursor-pointer"
                    >
                      {isApproving ? 'Approving...' : `✓ Approve ₹${smartChangeReq.changeAmount} to Wallet`}
                    </button>
                    <button
                      type="button"
                      onClick={() => setSmartChangeReq(null)}
                      className="py-2 px-2.5 rounded-xl bg-black/20 text-white font-bold text-xs hover:bg-black/30 cursor-pointer"
                    >
                      Decline
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* ============= 2. CELEBRATORY WALLET CREDIT NOTIFICATION ============= */}
            {smartChangeSuccess && (
              <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 space-y-1.5 animate-scale-up">
                <div className="flex items-center justify-between">
                  <span className="font-black text-xs flex items-center gap-1 text-emerald-800">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Smart Change Credited!
                  </span>
                  <span className="font-black font-display text-sm text-emerald-700">
                    +₹{smartChangeSuccess.changeAmount}
                  </span>
                </div>
                <p className="text-[11px] text-emerald-700 leading-snug">
                  ₹{smartChangeSuccess.changeAmount} has been credited to your OXRO Wallet. New balance: <strong>₹{smartChangeSuccess.newBalance}</strong>.
                </p>
                {onOpenWallet && (
                  <button
                    type="button"
                    onClick={onOpenWallet}
                    className="text-[11px] font-extrabold text-emerald-800 underline hover:text-emerald-950 cursor-pointer pt-0.5 block"
                  >
                    View Wallet &rarr;
                  </button>
                )}
              </div>
            )}

            {order.orderId && (
              <div className="flex items-center justify-between text-gray-600">
                <span>Order ID</span>
                <span className="font-mono font-bold text-gray-900">{order.orderId}</span>
              </div>
            )}

            <div className="flex items-center justify-between text-gray-600">
              <span>Items ordered</span>
              <span className="font-bold text-gray-900">{order.items?.length || 1} items</span>
            </div>

            {order.smallCartFee > 0 && (
              <div className="flex items-center justify-between text-gray-600">
                <span>Small Cart Fee</span>
                <span className="font-bold text-gray-800">₹{order.smallCartFee}</span>
              </div>
            )}

            {order.donation > 0 && (
              <div className="flex items-center justify-between text-gray-600">
                <span>OXRO Foundation (Feeding India)</span>
                <span className="font-bold text-blue-900">₹{order.donation}</span>
              </div>
            )}

            <div className="flex items-center justify-between text-gray-600">
              <span>Payment ({isCod ? 'Cash on Delivery' : 'Paid Online'})</span>
              <span className="font-black text-brand-orange">
                ₹{(order.totalAmount ?? order.total)?.toFixed(0)}
              </span>
            </div>

            {/* Smart Change Badge for COD orders */}
            {isCod && (
              <div className="p-2.5 rounded-xl bg-blue-50/80 border border-blue-200/70 text-xs flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <Wallet className="w-3.5 h-3.5 text-brand-orange shrink-0" />
                  <span className="text-[11px] font-bold text-gray-800 truncate">
                    {order.codChangeToWallet && order.codChangeAmount > 0
                      ? `Paying ₹${order.codCashTendered || order.totalAmount} cash • ₹${order.codChangeAmount} change to wallet`
                      : 'OXRO Smart Change Active'}
                  </span>
                </div>
                {onOpenDeliveryPartnerPortal && (
                  <button
                    type="button"
                    onClick={onOpenDeliveryPartnerPortal}
                    className="text-[10px] font-black uppercase text-brand-orange hover:underline cursor-pointer shrink-0"
                  >
                    Test as Rider &rarr;
                  </button>
                )}
              </div>
            )}

            {order.deliveryAddress && (
              <div className="flex items-start gap-1.5 text-gray-600 pt-1">
                <MapPin className="w-3.5 h-3.5 text-brand-orange shrink-0 mt-0.5" />
                <div className="min-w-0 flex-1">
                  <span className="text-[10px] uppercase font-bold text-gray-400 block">Delivering to</span>
                  <span className="font-semibold text-gray-800 text-[11px] line-clamp-1">{order.deliveryAddress}</span>
                </div>
              </div>
            )}

            <div className="pt-2 border-t border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-xs shrink-0">
                  DP
                </div>
                <div>
                  <p className="font-bold text-gray-900 text-xs">Ramesh Kumar (Rider)</p>
                  <p className="text-[10px] text-gray-500">Ather 450X &bull; &starf; 4.9</p>
                </div>
              </div>

              <button
                onClick={() => alert('Calling delivery partner Ramesh at +91 98765 12345...')}
                className="w-8 h-8 rounded-full bg-blue-100 text-brand-orange flex items-center justify-center hover:bg-brand-orange hover:text-white transition active:scale-90 cursor-pointer"
                aria-label="Call delivery partner"
              >
                <Phone className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default OrderTracker;

