import { dbState, getSupabaseClient } from '../config/db.js';
import { resolveCustomerId, syncCustomerRecord } from './customerSync.js';

function toPaise(rupees) {
  return Math.round((Number(rupees) || 0) * 100);
}

function mapOrderStatus(status) {
  const normalized = String(status || '').trim().toLowerCase();
  if (normalized === 'delivered') return 'delivered';
  if (normalized === 'cancelled') return 'cancelled';
  return 'processing';
}

function mapPaymentMethod(method) {
  const normalized = String(method || '').trim().toLowerCase();
  if (normalized === 'cod' || normalized === 'wallet_plus_cod') return 'cod';
  if (normalized === 'wallet') return 'wallet';
  return 'upi';
}

function mapPaymentStatus(status) {
  const normalized = String(status || '').trim().toLowerCase();
  return normalized === 'paid' ? 'paid' : 'pending';
}

/**
 * Sync an Oxro order into Supabase `public.orders`.
 */
export async function syncOrderToSupabase(order) {
  if (!dbState.isConnected || process.env.NODE_ENV === 'test' || !order?.orderId) {
    return null;
  }

  const customerId = resolveCustomerId({
    customerId: order.customerId,
    email: order.customerEmail,
    fallbackId: 'cust-guest'
  });

  await syncCustomerRecord({
    customerId,
    email: order.customerEmail,
    name: order.customerName,
    phone: order.customerPhone
  });

  const payload = {
    id: order.orderId,
    customer_id: customerId,
    date: order.createdAt
      ? new Date(order.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
      : 'Today',
    status: mapOrderStatus(order.status),
    products: Array.isArray(order.items) ? order.items : [],
    restaurant_id: order.restaurantId || null,
    restaurant_name: order.restaurantName || null,
    bill: {
      subtotal: Number(order.subtotal) || 0,
      discount: Number(order.discount) || 0,
      deliveryFee: Number(order.deliveryFee) || 0,
      smallCartFee: Number(order.smallCartFee) || 0,
      platformFee: Number(order.platformFee) || 0,
      tip: Number(order.tip) || 0,
      donation: Number(order.donation) || 0,
      taxesAndCharges: Number(order.taxesAndCharges) || 0,
      totalAmount: Number(order.totalAmount) || 0,
      walletAmountUsed: Number(order.walletAmountUsed) || 0,
      remainingAmountToPay: Number(order.remainingAmountToPay) || 0,
      appPaymentMethod: order.paymentMethod || 'online_razorpay',
      appStatus: order.status || 'placed',
      appPaymentStatus: order.paymentStatus || 'created'
    },
    payment_method: mapPaymentMethod(order.paymentMethod),
    payment_status: mapPaymentStatus(order.paymentStatus),
    subtotal_paise: toPaise(order.subtotal),
    delivery_fee_paise: toPaise(order.deliveryFee),
    discount_paise: toPaise(order.discount),
    total_paise: toPaise(order.totalAmount),
    small_cart_fee_paise: toPaise(order.smallCartFee),
    tax_paise: toPaise(order.taxesAndCharges),
    delivery_address_snapshot: order.deliveryAddress ? { address: order.deliveryAddress } : null,
    razorpay_order_id: order.razorpayOrderId || null,
    razorpay_payment_id: order.razorpayPaymentId || null,
    razorpay_signature: order.razorpaySignature || null,
    payment_verified_at: order.paidAt || null,
    created_at: order.createdAt || new Date().toISOString(),
    updated_at: order.updatedAt || new Date().toISOString()
  };

  const { data, error } = await getSupabaseClient()
    .from('orders')
    .upsert(payload, { onConflict: 'id' })
    .select('id')
    .maybeSingle();

  if (error) {
    console.warn(`[Orders Sync] Could not save order "${order.orderId}" to Supabase:`, error.message);
    return null;
  }

  return data;
}

/**
 * Sync a customer's wallet balance into Supabase `public.wallets`.
 */
export async function syncWalletToSupabase(walletRaw) {
  if (!dbState.isConnected || process.env.NODE_ENV === 'test' || !walletRaw?.userId) {
    return null;
  }

  const customerId = resolveCustomerId({
    customerId: walletRaw.userId,
    fallbackId: 'cust-guest'
  });

  await syncCustomerRecord({
    customerId,
    name: walletRaw.userName
  });

  const payload = {
    customer_id: customerId,
    balance_paise: Math.round((Number(walletRaw.balance) || 0) + (Number(walletRaw.promoBalance) || 0)),
    currency: walletRaw.currency || 'INR',
    updated_at: walletRaw.updatedAt || new Date().toISOString()
  };

  const { data, error } = await getSupabaseClient()
    .from('wallets')
    .upsert(payload, { onConflict: 'customer_id' })
    .select('customer_id')
    .maybeSingle();

  if (error) {
    console.warn(`[Wallets Sync] Could not save wallet "${customerId}" to Supabase:`, error.message);
    return null;
  }

  return data;
}

/**
 * Sync a wallet ledger transaction into Supabase `public.wallet_transactions`.
 */
export async function syncWalletTransactionToSupabase(txn) {
  if (!dbState.isConnected || process.env.NODE_ENV === 'test' || !txn?.transactionId) {
    return null;
  }

  const customerId = resolveCustomerId({
    customerId: txn.userId,
    fallbackId: 'cust-guest'
  });

  await syncCustomerRecord({
    customerId,
    name: txn.userName
  });

  const payload = {
    id: txn.transactionId,
    customer_id: customerId,
    wallet_id: customerId,
    label: txn.description || txn.type || 'Wallet transaction',
    amount_paise: Math.round(Number(txn.amount) || 0),
    order_id: txn.orderId || null,
    transaction_type: txn.direction || txn.type || 'credit',
    transaction_status: (txn.status || 'completed').toLowerCase(),
    created_at: txn.createdAt || new Date().toISOString()
  };

  const { data, error } = await getSupabaseClient()
    .from('wallet_transactions')
    .upsert(payload, { onConflict: 'id' })
    .select('id')
    .maybeSingle();

  if (error) {
    console.warn(`[Wallet Txn Sync] Could not save transaction "${txn.transactionId}" to Supabase:`, error.message);
    return null;
  }

  return data;
}

/**
 * Sync a dineout reservation into Supabase `public.dineout_bookings`.
 */
export async function syncDineoutBookingToSupabase(booking) {
  if (!dbState.isConnected || process.env.NODE_ENV === 'test' || !booking?.bookingId) {
    return null;
  }

  const cleanPhone = String(booking.guestPhone || '').replace(/\D/g, '');
  const customerId = cleanPhone ? `cust-${cleanPhone}` : 'cust-guest';

  await syncCustomerRecord({
    customerId,
    name: booking.guestName,
    phone: booking.guestPhone
  });

  const guestsNum = Math.max(1, parseInt(booking.guestCount, 10) || 2);
  const validDate = /^\d{4}-\d{2}-\d{2}$/.test(booking.date || '') ? booking.date : null;

  const payload = {
    id: booking.bookingId,
    customer_id: customerId,
    restaurant_id: booking.restaurantId || 'do-1',
    guests: guestsNum,
    slot: booking.timeSlot || '',
    note: booking.specialRequests || null,
    booking_date: validDate,
    customer_name: booking.guestName || '',
    customer_phone: booking.guestPhone || '',
    booking_status: (booking.status || 'confirmed').toLowerCase(),
    special_request: booking.specialRequests || null,
    payment_id: booking.razorpayPaymentId || null,
    payment_status: booking.paymentStatus || 'pending',
    amount_paise: toPaise(booking.totalPaid),
    created_at: booking.createdAt || new Date().toISOString(),
    updated_at: booking.cancelledAt || booking.createdAt || new Date().toISOString()
  };

  const { data, error } = await getSupabaseClient()
    .from('dineout_bookings')
    .upsert(payload, { onConflict: 'id' })
    .select('id')
    .maybeSingle();

  if (error) {
    console.warn(`[Dineout Sync] Could not save booking "${booking.bookingId}" to Supabase:`, error.message);
    return null;
  }

  return data;
}
