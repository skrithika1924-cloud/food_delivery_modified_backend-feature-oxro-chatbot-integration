/**
 * OXRO Digital Wallet & Smart Change Client Service
 * Communicates with /api/wallet REST endpoints
 */

import { getStoredToken, getStoredUser } from './authService';

const API_BASE = `${((typeof import.meta !== 'undefined' && import.meta?.env?.VITE_API_URL) || (typeof import.meta !== 'undefined' && import.meta?.env?.VITE_API_BASE_URL) || 'http://localhost:5000/api').replace(/\/+$/, '')}/wallet`;
const LOCAL_STORAGE_KEY = 'oxro_wallet_data_v2';

function getAuthHeaders() {
  const headers = {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  };
  const token = getStoredToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  const user = getStoredUser();
  if (user?.id) {
    headers['x-user-id'] = user.id;
    headers['x-user-name'] = user.name || 'Priya Sharma';
  }
  return headers;
}

function getLocalWalletData() {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.warn('LocalStorage unavailable for wallet:', e);
  }
  return {
    balance: 0,
    promoBalance: 0,
    totalAdded: 0,
    totalSpent: 0,
    totalCashback: 0,
    currency: 'INR',
    transactions: [],
    pendingAuth: null
  };
}

function saveLocalWalletData(data) {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    console.warn('Failed saving local wallet data:', e);
  }
}

/**
 * 1. Fetch wallet balance & lifetime summary
 */
export async function getWalletBalance(userId) {
  const uid = userId || getStoredUser()?.id || 'user-demo-001';
  try {
    const res = await fetch(`${API_BASE}/balance/${uid}`, {
      headers: getAuthHeaders()
    });
    if (res.ok) {
      const data = await res.json();
      if (data.success && data.wallet) {
        const local = getLocalWalletData();
        local.balance = data.wallet.balance;
        local.promoBalance = data.wallet.promoBalance || 0;
        local.totalAdded = data.wallet.totalAdded || 0;
        local.totalSpent = data.wallet.totalSpent || 0;
        local.totalCashback = data.wallet.totalCashback || 0;
        saveLocalWalletData(local);
        return data.wallet;
      }
    }
  } catch (err) {
    console.warn('[WalletService] Server offline, using local fallback:', err.message);
  }

  const local = getLocalWalletData();
  return {
    userId: uid,
    userName: getStoredUser()?.name || 'Priya Sharma',
    balance: local.balance,
    promoBalance: local.promoBalance || 0,
    totalBalance: (local.balance || 0) + (local.promoBalance || 0),
    totalAdded: local.totalAdded || 0,
    totalSpent: local.totalSpent || 0,
    totalCashback: local.totalCashback || 0,
    currency: 'INR'
  };
}

/**
 * 2. Fetch paginated, filtered transaction history
 */
export async function getWalletTransactions(userId, { type = 'all', search = '', page = 1, limit = 10 } = {}) {
  const uid = userId || getStoredUser()?.id || 'user-demo-001';
  try {
    const query = new URLSearchParams({
      type,
      search: search.trim(),
      page: String(page),
      limit: String(limit)
    });
    const res = await fetch(`${API_BASE}/transactions/${uid}?${query.toString()}`, {
      headers: getAuthHeaders()
    });
    if (res.ok) {
      const data = await res.json();
      if (data.success) {
        return {
          transactions: data.transactions || [],
          pagination: data.pagination || {
            page: 1,
            limit: 10,
            totalCount: data.transactions?.length || 0,
            totalPages: 1
          }
        };
      }
    }
  } catch (err) {
    console.warn('[WalletService] Failed fetching transactions from server:', err.message);
  }

  // Local fallback filter
  const local = getLocalWalletData();
  let list = local.transactions || [];
  if (type !== 'all') {
    list = list.filter((t) => t.type === type);
  }
  return {
    transactions: list,
    pagination: {
      page: 1,
      limit: 10,
      totalCount: list.length,
      totalPages: 1
    }
  };
}

/**
 * 3. Create Razorpay Top-up Order
 */
export async function createTopUpOrder({ amount, customerEmail, customerPhone, idempotencyKey }) {
  const user = getStoredUser();
  const res = await fetch(`${API_BASE}/topup/create`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({
      amount: Number(amount),
      customerEmail: customerEmail || user?.email,
      customerPhone: customerPhone || '+91 98765 43210',
      idempotencyKey
    })
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.message || 'Failed to initialize wallet top-up');
  }
  return data;
}

/**
 * 4. Verify Razorpay Top-up Payment & Credit Wallet
 */
export async function verifyTopUpPayment({
  razorpayOrderId,
  razorpayPaymentId,
  razorpaySignature,
  idempotencyKey
}) {
  const res = await fetch(`${API_BASE}/topup/verify`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
      idempotencyKey
    })
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.message || 'Wallet top-up payment verification failed');
  }

  // Broadcast wallet balance update across all open components
  window.dispatchEvent(
    new CustomEvent('oxro-wallet-updated', {
      detail: data.wallet
    })
  );

  return data;
}

/**
 * 4b. Simulate Top-up Payment in Test/Dev Mode
 */
export async function simulateTopUpPayment({ amount, customerEmail }) {
  const user = getStoredUser();
  const res = await fetch(`${API_BASE}/topup/simulate-test`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({
      amount: Number(amount),
      customerEmail: customerEmail || user?.email
    })
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.message || 'Simulated top-up failed');
  }

  window.dispatchEvent(
    new CustomEvent('oxro-wallet-updated', {
      detail: data.wallet
    })
  );

  return data;
}

/**
 * 5. Apply Wallet Balance to Order (1-click checkout or partial contribution)
 */
export async function payWithWallet({ userId, amount, orderId, notes }) {
  const uid = userId || getStoredUser()?.id || 'user-demo-001';
  const res = await fetch(`${API_BASE}/apply-to-order`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({
      userId: uid,
      orderId,
      amount: Number(amount),
      notes: notes || `Paid using OXRO Wallet for Order #${orderId}`
    })
  });

  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.message || 'Payment with wallet balance failed');
  }

  window.dispatchEvent(
    new CustomEvent('oxro-wallet-updated', {
      detail: data.wallet
    })
  );

  return data;
}

/**
 * 6. Request Refund for Cancelled Order
 */
export async function requestWalletRefund({ orderId, amount, reason }) {
  const res = await fetch(`${API_BASE}/refund`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({
      orderId,
      amount: amount ? Number(amount) : undefined,
      reason: reason || 'Customer requested refund'
    })
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.message || 'Refund request failed');
  }

  window.dispatchEvent(
    new CustomEvent('oxro-wallet-updated', {
      detail: data.wallet
    })
  );

  return data;
}

/**
 * 7. Admin Customer Search & Adjustment
 */
export async function getAdminCustomers(search = '') {
  const query = search ? `?search=${encodeURIComponent(search.trim())}` : '';
  const res = await fetch(`${API_BASE}/admin/customers${query}`, {
    headers: getAuthHeaders()
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.message || 'Failed fetching admin customers');
  }
  return data.customers || [];
}

export async function adminAdjustWallet({ userId, amount, direction = 'credit', reason }) {
  const res = await fetch(`${API_BASE}/admin/adjust`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({
      userId,
      amount: Number(amount),
      direction,
      reason
    })
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.message || 'Admin balance adjustment failed');
  }

  window.dispatchEvent(
    new CustomEvent('oxro-wallet-updated', {
      detail: data.wallet
    })
  );

  return data;
}

/**
 * SMART CHANGE METHODS (Preserved for compatibility)
 */
export function calculateSmartChange({ orderAmount, cashReceived }) {
  const orderAmt = Number(orderAmount);
  const cash = Number(cashReceived);
  if (!orderAmt || orderAmt <= 0) throw new Error('Valid order amount is required.');
  if (!cash || cash <= 0) throw new Error('Cash received must be greater than zero.');
  if (cash < orderAmt) throw new Error(`Insufficient cash. Order amount is ₹${orderAmt}, but only ₹${cash} was received.`);

  const exactChange = cash - orderAmt;
  return {
    orderAmount: orderAmt,
    cashReceived: cash,
    exactChange,
    canTransferToWallet: exactChange > 0,
    suggestedDenominations: [100, 200, 500].filter((d) => d > orderAmt)
  };
}

export async function requestSmartChangeAuth(payload) {
  try {
    const res = await fetch(`${API_BASE}/smart-change/request-authorization`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload)
    });
    if (res.ok) {
      const data = await res.json();
      return data.authRequest;
    }
  } catch (err) {
    console.warn('[WalletService] Fallback smart change request:', err.message);
  }
  const calc = calculateSmartChange({ orderAmount: payload.orderAmount, cashReceived: payload.cashReceived });
  return {
    orderId: payload.orderId,
    authCode: Math.floor(1000 + Math.random() * 9000).toString(),
    changeAmount: calc.exactChange,
    status: 'pending_approval'
  };
}

export async function getPendingSmartChange(orderId) {
  try {
    const res = await fetch(`${API_BASE}/smart-change/pending/${orderId}`, {
      headers: getAuthHeaders()
    });
    if (res.ok) {
      const data = await res.json();
      return data.pending || null;
    }
  } catch (err) {
    console.warn('[WalletService] Error fetching pending smart change:', err.message);
  }
  return null;
}

export async function customerApproveSmartChange(orderId, customerId) {
  try {
    const res = await fetch(`${API_BASE}/smart-change/customer-approve`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ orderId, customerId })
    });
    if (res.ok) return await res.json();
  } catch (err) {
    console.warn('[WalletService] Fallback customer approval:', err.message);
  }
  return { success: true, message: 'Approved locally' };
}

export async function processSmartChangeTransfer(payload) {
  try {
    const res = await fetch(`${API_BASE}/smart-change/process`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (data.success && data.wallet) {
      window.dispatchEvent(
        new CustomEvent('oxro-wallet-updated', {
          detail: data.wallet
        })
      );
    }
    return data;
  } catch (err) {
    console.warn('[WalletService] Fallback smart change transfer:', err.message);
  }
  return { success: true, message: 'Transferred locally' };
}

export const processSmartChange = processSmartChangeTransfer;

export async function getAdminReconciliation() {
  try {
    const res = await fetch(`${API_BASE}/admin/reconciliation`, {
      headers: getAuthHeaders()
    });
    if (res.ok) return await res.json();
  } catch (e) {
    console.warn('[WalletService] Error fetching admin reconciliation:', e);
  }
  return { report: {}, ledger: [] };
}

export async function runAdminTestSuite() {
  const res = await fetch(`${API_BASE}/admin/run-tests`, {
    method: 'POST',
    headers: getAuthHeaders()
  });
  return await res.json();
}
