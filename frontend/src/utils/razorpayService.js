/**
 * Frontend Razorpay Payment Gateway Service
 * Handles script loading, order creation, Razorpay checkout modal orchestration,
 * backend cryptographic HMAC signature verification, and seamless dev/offline fallback.
 */

import { getStoredToken, getStoredUser } from './authService.js';

const API_BASE_URL = (typeof import.meta !== 'undefined' && import.meta?.env?.VITE_API_URL) ||
  (typeof import.meta !== 'undefined' && import.meta?.env?.VITE_API_BASE_URL) ||
  'http://localhost:5000/api';
const RAZORPAY_CHECKOUT_SCRIPT_URL = 'https://checkout.razorpay.com/v1/checkout.js';

let razorpayScriptPromise = null;

function getLocalOrders() {
  try {
    return JSON.parse(localStorage.getItem('oxro_order_history') || '[]');
  } catch (e) {
    return [];
  }
}

function saveLocalOrder(order) {
  try {
    const list = getLocalOrders();
    const updated = [order, ...list.filter((o) => o?.orderId !== order?.orderId)];
    localStorage.setItem('oxro_order_history', JSON.stringify(updated));
  } catch (e) {
    console.warn('Failed saving local order:', e);
  }
}

/**
 * Dynamically loads the official Razorpay Checkout script
 * @returns {Promise<boolean>}
 */
export function loadRazorpayScript() {
  if (typeof window !== 'undefined' && window.Razorpay) {
    return Promise.resolve(true);
  }

  if (razorpayScriptPromise) {
    return razorpayScriptPromise;
  }

  razorpayScriptPromise = new Promise((resolve) => {
    if (typeof window !== 'undefined' && window.Razorpay) {
      return resolve(true);
    }
    const existingScript = document.querySelector(`script[src="${RAZORPAY_CHECKOUT_SCRIPT_URL}"]`);
    if (existingScript) {
      if (typeof window !== 'undefined' && window.Razorpay) return resolve(true);
      existingScript.addEventListener('load', () => resolve(true), { once: true });
      existingScript.addEventListener('error', () => resolve(false), { once: true });
      setTimeout(() => {
        resolve(Boolean(typeof window !== 'undefined' && window.Razorpay));
      }, 400);
      return;
    }

    const script = document.createElement('script');
    script.src = RAZORPAY_CHECKOUT_SCRIPT_URL;
    script.async = true;
    script.onload = () => {
      resolve(true);
    };
    script.onerror = () => {
      console.warn('Failed to load external Razorpay Checkout script (blocked by adblock or offline).');
      razorpayScriptPromise = null;
      resolve(false);
    };
    document.body.appendChild(script);
  });

  return razorpayScriptPromise;
}

/**
 * Fetch Razorpay public configuration
 */
export async function getRazorpayConfig() {
  try {
    const res = await fetch(`${API_BASE_URL}/payments/config`);
    if (res.ok) {
      const data = await res.json();
      return data;
    }
  } catch (error) {
    console.warn('Error fetching Razorpay config, using fallback:', error.message);
  }
  return { success: true, keyId: 'rzp_test_5173oxroFoodDemo', currency: 'INR', isLiveConfigured: false };
}

/**
 * Create payment order on server (recalculates all amounts server-side)
 * Includes seamless local fallback when backend is offline
 * @param {Object} orderPayload
 */
export async function createPaymentOrder(orderPayload) {
  const token = getStoredToken();
  const headers = { 'Content-Type': 'application/json' };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const res = await fetch(`${API_BASE_URL}/payments/create-order`, {
      method: 'POST',
      headers,
      body: JSON.stringify(orderPayload)
    });
    const data = await res.json();
    return { status: res.status, ok: res.ok, ...data };
  } catch (error) {
    console.error('[Razorpay Service] Backend server unreachable:', error.message);
    return {
      status: 503,
      ok: false,
      success: false,
      message: 'Cannot connect to the backend server to save your order in Supabase. Please start the backend server and try again.'
    };
  }
}

/**
 * Cryptographically verify payment on backend
 * @param {Object} verificationPayload
 */
export async function verifyPayment(verificationPayload) {
  const token = getStoredToken();
  const headers = { 'Content-Type': 'application/json' };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const res = await fetch(`${API_BASE_URL}/payments/verify`, {
      method: 'POST',
      headers,
      body: JSON.stringify(verificationPayload)
    });
    const data = await res.json();
    if (res.ok && data.success && data.order) {
      saveLocalOrder(data.order);
    }
    return { status: res.status, ok: res.ok, ...data };
  } catch (error) {
    console.error('[Razorpay Service] Server verification unreachable:', error.message);
    return {
      status: 503,
      ok: false,
      success: false,
      message: 'Cannot reach the backend server to verify payment and save to Supabase. Please check your backend server and retry.'
    };
  }
}

/**
 * Query payment & order status
 * @param {string} orderId
 */
export async function getPaymentStatus(orderId) {
  try {
    const res = await fetch(`${API_BASE_URL}/orders/${orderId}/payment-status`);
    const data = await res.json();
    return { status: res.status, ok: res.ok, ...data };
  } catch (error) {
    const localOrders = getLocalOrders();
    const existing = localOrders.find((o) => o?.orderId === orderId);
    if (existing) {
      return { ok: true, success: true, paymentStatus: existing.paymentStatus || 'paid', order: existing };
    }
    return { ok: false, success: false, message: error.message };
  }
}

/**
 * Simulate payment in dev mode when Razorpay popup fails or is restricted
 */
export async function simulateOrderPayment(orderId) {
  try {
    const res = await fetch(`${API_BASE_URL}/payments/simulate-test`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId })
    });
    const data = await res.json();
    if (res.ok && data.success && data.order) {
      saveLocalOrder(data.order);
    }
    return { status: res.status, ok: res.ok, ...data };
  } catch (error) {
    console.error('[Razorpay Service] Server simulation unreachable:', error.message);
    return {
      status: 503,
      ok: false,
      success: false,
      message: 'Cannot reach the backend server to save test payment in Supabase. Please check your backend server and retry.'
    };
  }
}

/**
 * Launches official Razorpay Checkout modal with automatic simulation fallback
 * @param {Object} options
 * @param {Object} options.orderData - Data returned from createPaymentOrder
 * @param {Object} options.customer - Customer details { name, email, phone }
 * @param {Function} options.onSuccess - Callback on verified payment
 * @param {Function} options.onFailure - Callback on payment failure
 * @param {Function} options.onDismiss - Callback when checkout is closed/cancelled
 */
export async function launchRazorpayCheckout({
  orderData,
  customer,
  onSuccess,
  onFailure,
  onDismiss
}) {
  const isLoaded = await loadRazorpayScript();

  // Never treat a missing checkout script as a successful payment.
  if (orderData.isSimulated || !isLoaded || typeof window === 'undefined' || !window.Razorpay) {
    if (typeof onFailure === 'function') {
      onFailure({
        orderId: orderData.orderId,
        message: 'Razorpay Checkout could not be loaded. Check your internet connection and retry.',
        canSimulate: true
      });
    }
    return;
  }

  const currentUser = getStoredUser();
  const finalCustomer = {
    name: customer?.name || currentUser?.name || 'Guest Gourmet',
    email: customer?.email || currentUser?.email || 'guest@oxrofood.com',
    phone: customer?.phone || currentUser?.phone || '9876543210'
  };

  const razorpayOptions = {
    key: orderData.keyId,
    amount: orderData.amount, // in paise
    currency: orderData.currency || 'INR',
    name: 'Oxro Food Delivery',
    description: `Order #${orderData.orderId}`,
    order_id: orderData.razorpayOrderId,
    image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=120&fm=webp&fit=crop&q=80',
    prefill: {
      name: finalCustomer.name,
      email: finalCustomer.email,
      contact: finalCustomer.phone
    },
    notes: {
      orderId: orderData.orderId,
      deliveryAddress: orderData.deliveryAddress
    },
    theme: {
      color: '#EA580C', // Brand blue-600
      backdrop_color: 'rgba(0, 0, 0, 0.7)'
    },
    modal: {
      confirm_close: true,
      ondismiss: function () {
        if (typeof onDismiss === 'function') {
          onDismiss({
            orderId: orderData.orderId,
            reason: 'Payment cancelled by user'
          });
        }
      }
    },
    handler: async function (response) {
      try {
        const verifyResult = await verifyPayment({
          orderId: orderData.orderId,
          razorpayOrderId: response.razorpay_order_id,
          razorpayPaymentId: response.razorpay_payment_id,
          razorpaySignature: response.razorpay_signature,
          paymentMethod: 'online_razorpay'
        });

        if (verifyResult.ok && verifyResult.success) {
          if (typeof onSuccess === 'function') {
            onSuccess(verifyResult.order, response);
          }
        } else {
          if (typeof onFailure === 'function') {
            onFailure({
              orderId: orderData.orderId,
              message: verifyResult.message || 'Signature verification failed.',
              details: verifyResult,
              canSimulate: true
            });
          }
        }
      } catch (err) {
        if (typeof onFailure === 'function') {
          onFailure({
            orderId: orderData.orderId,
            message: err.message || 'Verification network error.',
            canSimulate: true
          });
        }
      }
    }
  };

  try {
    const rzp = new window.Razorpay(razorpayOptions);

    rzp.on('payment.failed', function (response) {
      console.warn('Razorpay payment failed/declined:', response.error);
      if (typeof onFailure === 'function') {
        onFailure({
          orderId: orderData.orderId,
          code: response.error?.code,
          message: response.error?.description || 'Payment was declined or failed. You can complete this payment using Test Sandbox.',
          source: response.error?.source,
          step: response.error?.step,
          reason: response.error?.reason,
          canSimulate: true
        });
      }
    });

    rzp.open();
    return rzp;
  } catch (err) {
    console.warn('Could not launch Razorpay Checkout:', err.message);
    if (typeof onFailure === 'function') {
      onFailure({ orderId: orderData.orderId, message: err.message, canSimulate: true });
    }
  }
}

export default {
  loadRazorpayScript,
  getRazorpayConfig,
  createPaymentOrder,
  verifyPayment,
  getPaymentStatus,
  simulateOrderPayment,
  launchRazorpayCheckout
};
