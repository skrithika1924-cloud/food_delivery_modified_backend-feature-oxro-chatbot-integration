import React, { useState } from 'react';
import { ReceiptText, Copy, Check, CreditCard, MapPin, User, ChevronDown } from 'lucide-react';

const formatCurrency = (amount) => `₹${(Number(amount) || 0).toFixed(2)}`;

export const BillSummaryCard = ({
  itemTotal = 0,
  gstAmount = 0,
  restaurantGst = null,
  platformGst = null,
  deliveryGst = null,
  deliveryFee = 0,
  platformFee = 0,
  smallCartFee = 0,
  payOnDeliveryFee = 0,
  showPayOnDeliveryFee = false,
  discount = 0,
  couponCode = '',
  tip = 0,
  donation = 0,
  walletUsed = 0,
  totalAmount = null
}) => {
  const [isGstExpanded, setIsGstExpanded] = useState(false);

  const safeItemTotal = Number(itemTotal) || 0;
  const safeGst = Number(gstAmount) || 0;
  const safeDeliveryFee = Number(deliveryFee) || 0;
  const safePlatformFee = Number(platformFee) || 0;
  const safeSmallCartFee = Number(smallCartFee) || 0;
  const safeCodFee = Number(payOnDeliveryFee) || 0;
  const safeDiscount = Number(discount) || 0;
  const safeTip = Number(tip) || 0;
  const safeDonation = Number(donation) || 0;
  const safeWalletUsed = Number(walletUsed) || 0;

  const expectedRestGst = Number((safeItemTotal * 0.05).toFixed(2));
  const expectedPlatGst = Number((safePlatformFee * 0.18).toFixed(2));
  const expectedDelGst = Number((safeDeliveryFee * 0.05).toFixed(2));

  let resolvedRestGst = 0;
  let resolvedPlatGst = 0;
  let resolvedDelGst = 0;

  if (safeGst > 0) {
    if (restaurantGst !== null && platformGst !== null && deliveryGst !== null) {
      resolvedRestGst = Number(restaurantGst) || 0;
      resolvedPlatGst = Number(platformGst) || 0;
      resolvedDelGst = Number(deliveryGst) || 0;
    } else if (Math.abs(expectedRestGst + expectedPlatGst + expectedDelGst - safeGst) <= 0.02) {
      resolvedRestGst = expectedRestGst;
      resolvedPlatGst = expectedPlatGst;
      resolvedDelGst = expectedDelGst;
    } else if (Math.abs(expectedPlatGst + expectedDelGst - safeGst) <= 0.02) {
      resolvedRestGst = 0;
      resolvedPlatGst = expectedPlatGst;
      resolvedDelGst = expectedDelGst;
    } else {
      resolvedPlatGst = Math.min(safeGst, expectedPlatGst);
      resolvedDelGst = Math.min(Number((safeGst - resolvedPlatGst).toFixed(2)), expectedDelGst);
      resolvedRestGst = Number(Math.max(0, safeGst - resolvedPlatGst - resolvedDelGst).toFixed(2));
    }
  }

  const computedTotal = Math.max(
    0,
    safeItemTotal -
      safeDiscount +
      safeGst +
      safeDeliveryFee +
      safePlatformFee +
      safeSmallCartFee +
      safeCodFee +
      safeTip +
      safeDonation
  );
  const grandTotal = totalAmount !== null && totalAmount !== undefined ? Number(totalAmount) : computedTotal;
  const afterWallet = Math.max(0, grandTotal - safeWalletUsed);

  return (
    <div className="bg-white rounded-2xl border border-gray-200/80 shadow-xs overflow-hidden text-left">
      {/* Bill Summary Header */}
      <div className="px-4 py-3 border-b border-gray-100 flex items-center gap-2.5">
        <div className="w-7 h-7 rounded-full bg-gray-100 border border-gray-200/80 flex items-center justify-center text-gray-600 shrink-0">
          <ReceiptText className="w-3.5 h-3.5" />
        </div>
        <h4 className="text-[14px] sm:text-[15px] font-bold text-gray-900 font-display tracking-tight">
          Bill Summary
        </h4>
      </div>

      {/* Line Items */}
      <div className="px-4 py-3 space-y-2.5 text-[12px] sm:text-[13px]">
        <div className="flex items-center justify-between text-gray-600">
          <span>Item total</span>
          <span className="font-medium text-gray-900 tabular-nums">{formatCurrency(safeItemTotal)}</span>
        </div>

        <div className="space-y-1.5">
          <button
            type="button"
            onClick={() => setIsGstExpanded((prev) => !prev)}
            aria-expanded={isGstExpanded}
            className="w-full flex items-center justify-between text-gray-600 hover:text-gray-900 transition cursor-pointer"
          >
            <span className="inline-flex items-center gap-1">
              <span>GST (govt. taxes)</span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-gray-400 transition-transform duration-200 ${
                  isGstExpanded ? 'rotate-180 text-gray-700' : ''
                }`}
              />
            </span>
            <span className="font-medium text-gray-900 tabular-nums">{formatCurrency(safeGst)}</span>
          </button>

          {isGstExpanded && (
            <div className="rounded-xl bg-gray-50 border border-gray-100 px-3 py-2 space-y-1.5 text-[11px] sm:text-xs text-gray-600">
              <div className="flex items-center justify-between">
                <span>Restaurant GST (5%)</span>
                <span className="font-medium text-gray-800 tabular-nums">{formatCurrency(resolvedRestGst)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Platform fee GST (18%)</span>
                <span className="font-medium text-gray-800 tabular-nums">{formatCurrency(resolvedPlatGst)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Delivery partner GST (5%)</span>
                <span className="font-medium text-gray-800 tabular-nums">{formatCurrency(resolvedDelGst)}</span>
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between text-gray-600">
          <span>Delivery partner fee</span>
          <span className="font-medium text-gray-900 tabular-nums">{formatCurrency(safeDeliveryFee)}</span>
        </div>

        {safeSmallCartFee > 0 && (
          <div className="flex items-center justify-between text-gray-600">
            <span>Small cart fee</span>
            <span className="font-medium text-gray-900 tabular-nums">{formatCurrency(safeSmallCartFee)}</span>
          </div>
        )}

        <div className="flex items-center justify-between text-gray-600">
          <span>Platform fee</span>
          <span className="font-medium text-gray-900 tabular-nums">{formatCurrency(safePlatformFee)}</span>
        </div>

        {safeDiscount > 0 && (
          <div className="flex items-center justify-between text-emerald-600 font-semibold">
            <span>Promo discount{couponCode ? ` (${couponCode})` : ''}</span>
            <span className="tabular-nums">-{formatCurrency(safeDiscount)}</span>
          </div>
        )}

        {safeTip > 0 && (
          <div className="flex items-center justify-between text-gray-600">
            <span>Delivery partner tip</span>
            <span className="font-medium text-gray-900 tabular-nums">{formatCurrency(safeTip)}</span>
          </div>
        )}

        {safeDonation > 0 && (
          <div className="flex items-center justify-between text-gray-600">
            <span>OXRO Foundation</span>
            <span className="font-medium text-gray-900 tabular-nums">{formatCurrency(safeDonation)}</span>
          </div>
        )}

        {/* Grand total */}
        <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-[13px] sm:text-sm font-bold text-gray-900">
          <span>Grand total</span>
          <span className="tabular-nums">{formatCurrency(grandTotal)}</span>
        </div>

        {safeWalletUsed > 0 && (
          <div className="flex items-center justify-between text-emerald-600 font-semibold">
            <span>Wallet amount used</span>
            <span className="tabular-nums">-{formatCurrency(safeWalletUsed)}</span>
          </div>
        )}

        {/* To pay */}
        <div className="pt-2.5 border-t border-gray-100 flex items-center justify-between text-[14px] sm:text-[15px] font-extrabold text-gray-900">
          <span>To pay</span>
          <span className="tabular-nums">{formatCurrency(afterWallet)}</span>
        </div>
      </div>
    </div>
  );
};

export const OrderBillDetails = ({ order, showHeader = true }) => {
  const [copied, setCopied] = useState(false);
  if (!order) return null;

  const orderIdText = String(order.orderId || '');
  const paymentMethodLabel =
    order.paymentMethod === 'cod'
      ? 'Pay on delivery'
      : order.paymentMethod === 'wallet'
        ? 'OXRO Wallet'
        : 'Online (UPI / Card / Razorpay)';

  const handleCopyOrderId = () => {
    if (!orderIdText) return;
    navigator.clipboard?.writeText(orderIdText).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const subtotal = Number(order.subtotal ?? order.itemTotal ?? 0);
  const deliveryFee = Number(order.deliveryFee ?? 0);
  const smallCartFee = Number(order.smallCartFee ?? 0);
  const platformFee = Number(order.platformFee ?? (subtotal > 0 ? 14.39 : 0));
  const gstAmount = Number(order.taxesAndCharges ?? 0);
  const discount = Number(order.discount ?? 0);
  const tip = Number(order.tip ?? 0);
  const donation = Number(order.donation ?? 0);
  const walletUsed = Number(order.walletAmountUsed ?? 0);
  const totalAmount = Number(order.totalAmount ?? order.total ?? 0);

  return (
    <div className="space-y-3 text-left">
      {/* Card 1: Order ID & Line Items */}
      {showHeader && (
        <div className="bg-white rounded-2xl border border-gray-200/80 shadow-xs p-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-gray-100">
            <div className="flex items-center gap-1.5 text-xs font-bold text-gray-600 min-w-0">
              <span className="truncate">Order ID: #{orderIdText}</span>
              <button
                type="button"
                onClick={handleCopyOrderId}
                className="text-gray-400 hover:text-gray-700 p-0.5 rounded transition cursor-pointer shrink-0"
                title="Copy Order ID"
                aria-label="Copy Order ID"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
            {order.paymentStatus && (
              <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/70 shrink-0">
                {order.paymentStatus}
              </span>
            )}
          </div>

          {Array.isArray(order.items) && order.items.length > 0 && (
            <div className="space-y-1.5">
              {order.items.map((item, idx) => {
                const qty = Number(item.quantity) || 1;
                const linePrice = (Number(item.price) || 0) * qty;
                return (
                  <div key={item.id || idx} className="flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-3.5 h-3.5 rounded-[3px] border border-emerald-600 flex items-center justify-center shrink-0">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                      </span>
                      <span className="font-semibold text-gray-900 truncate">
                        {qty} x {item.name}
                      </span>
                    </div>
                    <span className="font-semibold text-gray-900 tabular-nums shrink-0">
                      ₹{linePrice.toFixed(0)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Card 2: Bill Summary */}
      <BillSummaryCard
        itemTotal={subtotal}
        gstAmount={gstAmount}
        deliveryFee={deliveryFee}
        smallCartFee={smallCartFee}
        platformFee={platformFee}
        showPayOnDeliveryFee={order.paymentMethod === 'cod'}
        payOnDeliveryFee={0}
        discount={discount}
        couponCode={order.couponCode || ''}
        tip={tip}
        donation={donation}
        walletUsed={walletUsed}
        totalAmount={totalAmount}
      />

      {/* Card 3: Customer, Payment method & Delivery address */}
      <div className="bg-white rounded-2xl border border-gray-200/80 shadow-xs p-3.5 space-y-3">
        {(order.customerName || order.customerPhone) && (
          <div className="flex items-center gap-2.5 pb-2.5 border-b border-gray-100">
            <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 shrink-0">
              <User className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-gray-900 truncate">
                {order.customerName || 'Valued Customer'}
              </p>
              {order.customerPhone && (
                <p className="text-[11px] text-gray-500 truncate">{order.customerPhone}</p>
              )}
            </div>
          </div>
        )}

        <div className="flex items-start gap-2.5">
          <CreditCard className="w-4 h-4 text-gray-500 shrink-0 mt-0.5" />
          <div className="min-w-0">
            <p className="text-xs font-bold text-gray-900">Payment method</p>
            <p className="text-[11px] text-gray-500 mt-0.5">Paid via: {paymentMethodLabel}</p>
          </div>
        </div>

        <div className="flex items-start gap-2.5 pt-2 border-t border-gray-100">
          <MapPin className="w-4 h-4 text-gray-500 shrink-0 mt-0.5" />
          <div className="min-w-0">
            <p className="text-xs font-bold text-gray-900">Delivery address</p>
            <p className="text-[11px] text-gray-500 mt-0.5 leading-relaxed">
              {order.deliveryAddress || 'Standard Delivery'}
            </p>
          </div>
        </div>
      </div>

      {/* FSSAI Badge */}
      <div className="px-1 pt-0.5 flex items-center justify-between text-gray-400">
        <span className="font-serif italic font-black text-base tracking-tight text-gray-400/80 select-none">
          fssai
        </span>
        {order.driver?.name && (
          <span className="text-[10px] text-gray-500 font-medium">
            Partner: {order.driver.name}
          </span>
        )}
      </div>
    </div>
  );
};

export default BillSummaryCard;

