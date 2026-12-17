import crypto from 'crypto';
import {
  createRazorpayOrder,
  verifyPaymentSignature,
  razorpayConfig
} from '../services/razorpayService.js';
import { ordersStore } from './ordersStore.js';
import { initializeDocument, writeDocument } from './supabaseStore.js';
import { syncWalletToSupabase, syncWalletTransactionToSupabase } from './supabaseTableSync.js';

// In-memory cache loaded from Supabase on startup; all mutations are written through.
let wallets = {};
let ledger = [];
let topups = {};
let pendingAuthRequests = {};
let idempotencyRecords = {}; // idempotencyKey -> cached response

// Per-user async mutex lock queue to prevent race conditions & double spends
const userLocks = new Map();

async function acquireLock(userId) {
  while (userLocks.has(userId)) {
    await userLocks.get(userId);
  }
  let resolver;
  const promise = new Promise((resolve) => {
    resolver = resolve;
  });
  userLocks.set(userId, promise);
  return () => {
    userLocks.delete(userId);
    resolver();
  };
}

// Helpers for Indian Currency integer Paise
export function rupeesToPaise(rupees) {
  return Math.round(Number(rupees) * 100);
}

export function paiseToRupees(paise) {
  return Number(((Number(paise) || 0) / 100).toFixed(2));
}

export async function initializeWalletStore() {
  [wallets, ledger, topups, pendingAuthRequests, idempotencyRecords] = await Promise.all([
    initializeDocument('wallets', {}),
    initializeDocument('wallet_ledger', []),
    initializeDocument('wallet_topups', {}),
    initializeDocument('wallet_pending_authorizations', {}),
    initializeDocument('wallet_idempotency', {})
  ]);
}

async function saveWallets(uid = null) {
  await writeDocument('wallets', wallets);
  if (uid && wallets[uid]) {
    await syncWalletToSupabase(wallets[uid]);
  }
}
async function saveLedger(txnRecord = null) {
  await writeDocument('wallet_ledger', ledger);
  if (txnRecord) {
    await syncWalletTransactionToSupabase(txnRecord);
  }
}
function saveTopups() { return writeDocument('wallet_topups', topups); }
function savePendingAuthRequests() { return writeDocument('wallet_pending_authorizations', pendingAuthRequests); }
function saveIdempotencyRecords() { return writeDocument('wallet_idempotency', idempotencyRecords); }

export const walletStore = {
  /**
   * Get or initialize customer wallet
   */
  getWallet(userId, userName = 'Valued Customer') {
    const uid = userId || 'user-demo-001';
    if (!wallets[uid]) {
      wallets[uid] = {
        userId: uid,
        userName,
        balance: 0,
        promoBalance: 0,
        currency: 'INR',
        totalAdded: 0,
        totalSpent: 0,
        totalCashback: 0,
        isActive: true,
        updatedAt: new Date().toISOString()
      };
      saveWallets(uid).catch(() => {});
    }

    const raw = wallets[uid];
    return {
      userId: raw.userId,
      userName: raw.userName,
      currency: raw.currency || 'INR',
      balance: paiseToRupees(raw.balance),
      promoBalance: paiseToRupees(raw.promoBalance || 0),
      totalBalance: paiseToRupees((raw.balance || 0) + (raw.promoBalance || 0)),
      totalAdded: paiseToRupees(raw.totalAdded || 0),
      totalSpent: paiseToRupees(raw.totalSpent || 0),
      totalCashback: paiseToRupees(raw.totalCashback || 0),
      // Raw integer paise for precision
      balanceInPaise: raw.balance,
      promoBalanceInPaise: raw.promoBalance || 0,
      updatedAt: raw.updatedAt
    };
  },

  /**
   * Get wallet summary statistics
   */
  getSummary(userId, userName) {
    return this.getWallet(userId, userName);
  },

  /**
   * 1. CREATE TOP-UP ORDER
   * Validates min/max amounts, initializes Razorpay payment order
   */
  async createTopUpOrder({
    userId,
    userName = 'Valued Customer',
    amountInRupees,
    customerEmail,
    customerPhone,
    idempotencyKey
  }) {
    const amt = Number(amountInRupees);
    if (!amt || isNaN(amt) || amt < 10) {
      throw new Error('Minimum wallet top-up amount is ₹10.');
    }
    if (amt > 20000) {
      throw new Error('Maximum top-up limit per transaction is ₹20,000.');
    }

    const uid = userId || 'user-demo-001';
    const amountInPaise = rupeesToPaise(amt);
    const topUpId = `TOPUP-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;

    // Check idempotency
    if (idempotencyKey && idempotencyRecords[idempotencyKey]) {
      return idempotencyRecords[idempotencyKey];
    }

    // Call Razorpay Service
    const razorpayOrder = await createRazorpayOrder({
      amountInPaise,
      currency: 'INR',
      receipt: topUpId,
      notes: {
        userId: uid,
        topUpId,
        purpose: 'OXRO Wallet Top-up'
      }
    });

    if (razorpayOrder.isSimulated && process.env.NODE_ENV === 'production') {
      throw new Error('Razorpay wallet payments are unavailable. Configure valid Razorpay credentials.');
    }

    const topUpRecord = {
      topUpId,
      userId: uid,
      userName,
      amountInRupees: amt,
      amountInPaise,
      currency: 'INR',
      razorpayOrderId: razorpayOrder.id,
      keyId: razorpayConfig.keyId,
      status: 'created',
      idempotencyKey: idempotencyKey || null,
      createdAt: new Date().toISOString()
    };

    topups[topUpId] = topUpRecord;
    await saveTopups();

    const response = {
      success: true,
      topUpId,
      razorpayOrderId: razorpayOrder.id,
      amount: amt,
      amountInPaise,
      currency: 'INR',
      keyId: razorpayConfig.keyId,
      isSimulated: Boolean(razorpayOrder.isSimulated),
      customer: {
        id: uid,
        name: userName,
        email: customerEmail || 'customer@oxro.com',
        phone: customerPhone || '+91 98765 43210'
      }
    };

    if (idempotencyKey) {
      idempotencyRecords[idempotencyKey] = response;
      await saveIdempotencyRecords();
    }

    return response;
  },

  /**
   * 2. VERIFY TOP-UP PAYMENT AND CREDIT WALLET
   * Cryptographically verifies Razorpay signature and applies funds atomically
   */
  async verifyTopUp({
    userId,
    userName = 'Valued Customer',
    razorpayOrderId,
    razorpayPaymentId,
    razorpaySignature,
    idempotencyKey
  }) {
    if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      throw new Error('Payment verification parameters missing (orderId, paymentId, signature required).');
    }

    // Idempotency check: prevent duplicate credit if verified multiple times
    const existingTxn = ledger.find(
      (t) =>
        t.razorpayPaymentId === razorpayPaymentId ||
        (t.razorpayOrderId === razorpayOrderId && t.status === 'successful') ||
        (idempotencyKey && t.idempotencyKey === idempotencyKey)
    );

    if (existingTxn) {
      const currentWallet = this.getWallet(existingTxn.userId);
      return {
        success: true,
        alreadyProcessed: true,
        message: 'Top-up has already been processed and credited.',
        wallet: currentWallet,
        transaction: existingTxn
      };
    }

    // Locate top-up record
    const topUpEntry = Object.values(topups).find((t) => t.razorpayOrderId === razorpayOrderId);
    const amountInPaise = topUpEntry ? topUpEntry.amountInPaise : 10000;
    const uid = userId || topUpEntry?.userId || 'user-demo-001';

    // Verify HMAC SHA-256 signature
    const isValidSignature = verifyPaymentSignature({
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature
    });

    if (!isValidSignature) {
      if (topUpEntry) {
        topUpEntry.status = 'failed';
        topUpEntry.failureReason = 'Signature mismatch';
        await saveTopups();
      }
      throw new Error('Payment verification failed. Invalid transaction signature.');
    }

    // Acquire concurrency lock on user's wallet
    const releaseLock = await acquireLock(uid);
    try {
      this.getWallet(uid, userName);
      const userWallet = wallets[uid];

      userWallet.balance = (userWallet.balance || 0) + amountInPaise;
      userWallet.totalAdded = (userWallet.totalAdded || 0) + amountInPaise;
      userWallet.updatedAt = new Date().toISOString();
      await saveWallets(uid);

      // Update top-up record
      if (topUpEntry) {
        topUpEntry.status = 'paid';
        topUpEntry.razorpayPaymentId = razorpayPaymentId;
        topUpEntry.razorpaySignature = razorpaySignature;
        topUpEntry.paidAt = new Date().toISOString();
        await saveTopups();
      }

      // Record in ledger
      const transactionId = `TXN-TOPUP-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;
      const txnRecord = {
        transactionId,
        idempotencyKey: idempotencyKey || `topup-${razorpayPaymentId}`,
        userId: uid,
        userName: userWallet.userName || userName,
        type: 'TOPUP',
        direction: 'credit',
        amount: amountInPaise,
        currency: 'INR',
        balanceAfter: userWallet.balance,
        status: 'successful',
        referenceId: razorpayPaymentId,
        razorpayOrderId,
        razorpayPaymentId,
        description: `Added ₹${paiseToRupees(amountInPaise)} to OXRO Wallet via Razorpay`,
        metadata: {
          gateway: 'Razorpay',
          paymentId: razorpayPaymentId
        },
        createdAt: new Date().toISOString()
      };

      ledger.unshift(txnRecord);
      await saveLedger(txnRecord);

      const updatedWallet = this.getWallet(uid);
      return {
        success: true,
        message: `🎉 ₹${paiseToRupees(amountInPaise)} added to your OXRO Wallet successfully!`,
        wallet: updatedWallet,
        transaction: {
          ...txnRecord,
          amountInRupees: paiseToRupees(txnRecord.amount),
          balanceAfterInRupees: paiseToRupees(txnRecord.balanceAfter)
        }
      };
    } finally {
      releaseLock();
    }
  },

  /**
   * 3. APPLY WALLET FUNDS TO CHECKOUT ORDER (ATOMIC DEDUCTION)
   */
  async applyToOrder({
    userId,
    orderId,
    amountInRupees,
    idempotencyKey,
    notes = 'Order payment with OXRO Wallet'
  }) {
    const amt = Number(amountInRupees);
    if (!amt || isNaN(amt) || amt <= 0) {
      throw new Error('Valid wallet payment amount is required.');
    }

    const uid = userId || 'user-demo-001';
    const amountInPaise = rupeesToPaise(amt);

    // Idempotency check: prevent double spend on retry
    const existing = ledger.find(
      (t) =>
        t.type === 'ORDER_PAYMENT' &&
        t.status === 'successful' &&
        ((t.orderId === orderId && t.amount === amountInPaise) ||
          (idempotencyKey && t.idempotencyKey === idempotencyKey))
    );

    if (existing) {
      return {
        success: true,
        alreadyProcessed: true,
        message: 'Wallet payment has already been recorded for this order.',
        wallet: this.getWallet(uid),
        transaction: existing
      };
    }

    const releaseLock = await acquireLock(uid);
    try {
      this.getWallet(uid);
      const userWallet = wallets[uid];

      const availableBalance = userWallet.balance || 0;
      if (availableBalance < amountInPaise) {
        throw new Error(
          `Insufficient wallet balance. Available: ₹${paiseToRupees(availableBalance)}, Required: ₹${amt.toFixed(2)}`
        );
      }

      // Deduct atomically
      userWallet.balance -= amountInPaise;
      userWallet.totalSpent = (userWallet.totalSpent || 0) + amountInPaise;
      userWallet.updatedAt = new Date().toISOString();
      await saveWallets(uid);

      const transactionId = `TXN-PAY-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;
      const txnRecord = {
        transactionId,
        idempotencyKey: idempotencyKey || `order-pay-${orderId}-${Date.now()}`,
        userId: uid,
        userName: userWallet.userName,
        type: 'ORDER_PAYMENT',
        direction: 'debit',
        amount: amountInPaise,
        currency: 'INR',
        balanceAfter: userWallet.balance,
        status: 'successful',
        orderId: orderId || null,
        referenceId: orderId || transactionId,
        description: `Paid for Order #${orderId || 'Direct'} using OXRO Wallet`,
        metadata: {
          notes
        },
        createdAt: new Date().toISOString()
      };

      ledger.unshift(txnRecord);
      await saveLedger(txnRecord);

      return {
        success: true,
        message: `₹${amt.toFixed(2)} debited from wallet for Order #${orderId}.`,
        debitedAmount: amt,
        debitedAmountPaise: amountInPaise,
        wallet: this.getWallet(uid),
        transaction: {
          ...txnRecord,
          amountInRupees: paiseToRupees(txnRecord.amount),
          balanceAfterInRupees: paiseToRupees(txnRecord.balanceAfter)
        }
      };
    } finally {
      releaseLock();
    }
  },

  /**
   * 4. CREDIT CASHBACK ON ELIGIBLE ORDERS
   */
  async creditCashback({
    userId,
    orderId,
    orderAmountInRupees,
    percentage = 5,
    idempotencyKey,
    notes
  }) {
    if (!orderId) throw new Error('Order ID is required to credit cashback.');
    const uid = userId || 'user-demo-001';

    // Idempotency: Verify order has not already received cashback
    const existingCashback = ledger.find(
      (t) =>
        t.type === 'CASHBACK' &&
        t.orderId === orderId &&
        t.status === 'successful'
    );
    if (existingCashback) {
      return {
        success: true,
        alreadyProcessed: true,
        message: 'Cashback already credited for this order.',
        transaction: existingCashback
      };
    }

    const orderAmt = Number(orderAmountInRupees) || 100;
    // Calculate cashback, capped at ₹100
    const rawCashback = Math.min(Math.round((orderAmt * percentage) / 100), 100);
    const cashbackPaise = Math.max(100, rupeesToPaise(rawCashback)); // at least ₹1

    const releaseLock = await acquireLock(uid);
    try {
      this.getWallet(uid);
      const userWallet = wallets[uid];

      userWallet.balance = (userWallet.balance || 0) + cashbackPaise;
      userWallet.totalCashback = (userWallet.totalCashback || 0) + cashbackPaise;
      userWallet.updatedAt = new Date().toISOString();
      await saveWallets(uid);

      const transactionId = `TXN-CB-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;
      const txnRecord = {
        transactionId,
        idempotencyKey: idempotencyKey || `cb-${orderId}`,
        userId: uid,
        userName: userWallet.userName,
        type: 'CASHBACK',
        direction: 'credit',
        amount: cashbackPaise,
        currency: 'INR',
        balanceAfter: userWallet.balance,
        status: 'successful',
        orderId,
        referenceId: orderId,
        description: notes || `Promotional ${percentage}% Cashback on Order #${orderId}`,
        metadata: {
          percentage,
          orderAmount: orderAmt
        },
        createdAt: new Date().toISOString()
      };

      ledger.unshift(txnRecord);
      await saveLedger(txnRecord);

      return {
        success: true,
        message: `🎉 ₹${paiseToRupees(cashbackPaise)} cashback credited to your wallet!`,
        cashbackAmount: paiseToRupees(cashbackPaise),
        wallet: this.getWallet(uid),
        transaction: txnRecord
      };
    } finally {
      releaseLock();
    }
  },

  /**
   * 5. PROCESS REFUND FOR CANCELLED OR ELIGIBLE ORDERS
   */
  async processRefund({
    userId,
    orderId,
    refundAmountInRupees,
    reason = 'Order cancellation / authorized refund',
    idempotencyKey,
    adminId
  }) {
    if (!orderId) throw new Error('Order ID is required to process a refund.');

    // Validate order status in ordersStore
    const order = await ordersStore.findById(orderId);
    if (order && order.paymentStatus === 'refunded') {
      throw new Error(`Order #${orderId} has already been refunded.`);
    }

    // Check duplicate refund in ledger
    const existingRefund = ledger.find(
      (t) =>
        t.type === 'REFUND' &&
        t.orderId === orderId &&
        t.status === 'successful'
    );
    if (existingRefund) {
      return {
        success: true,
        alreadyProcessed: true,
        message: 'Refund has already been processed for this order.',
        transaction: existingRefund
      };
    }

    const uid = userId || order?.customerId || 'user-demo-001';
    let refundPaise;
    if (refundAmountInRupees) {
      refundPaise = rupeesToPaise(refundAmountInRupees);
    } else if (order) {
      refundPaise = rupeesToPaise(order.totalAmount);
    } else {
      refundPaise = rupeesToPaise(100);
    }

    const releaseLock = await acquireLock(uid);
    try {
      this.getWallet(uid);
      const userWallet = wallets[uid];

      userWallet.balance = (userWallet.balance || 0) + refundPaise;
      // Adjust totalSpent if user had paid with wallet
      if (userWallet.totalSpent >= refundPaise) {
        userWallet.totalSpent -= refundPaise;
      }
      userWallet.updatedAt = new Date().toISOString();
      await saveWallets(uid);

      // Update order status if order exists
      if (order) {
        await ordersStore.updateOrder(orderId, {
          status: 'cancelled',
          paymentStatus: 'refunded',
          refundedAt: new Date().toISOString(),
          refundAmount: paiseToRupees(refundPaise)
        });
      }

      const transactionId = `TXN-REF-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;
      const txnRecord = {
        transactionId,
        idempotencyKey: idempotencyKey || `ref-${orderId}`,
        userId: uid,
        userName: userWallet.userName,
        type: 'REFUND',
        direction: 'credit',
        amount: refundPaise,
        currency: 'INR',
        balanceAfter: userWallet.balance,
        status: 'successful',
        orderId,
        referenceId: orderId,
        description: `Refund of ₹${paiseToRupees(refundPaise)} for Order #${orderId}: ${reason}`,
        metadata: {
          reason,
          processedBy: adminId || 'OXRO Automated Refund System'
        },
        createdAt: new Date().toISOString()
      };

      ledger.unshift(txnRecord);
      await saveLedger(txnRecord);

      return {
        success: true,
        message: `₹${paiseToRupees(refundPaise)} refunded back to customer's wallet.`,
        refundAmount: paiseToRupees(refundPaise),
        wallet: this.getWallet(uid),
        transaction: txnRecord
      };
    } finally {
      releaseLock();
    }
  },

  /**
   * 6. ADMIN ADJUSTMENT WITH MANDATORY AUDIT REASON
   */
  async adminAdjust({
    userId,
    amountInRupees,
    direction = 'credit', // 'credit' | 'debit'
    reason,
    adminId = 'admin-oxro',
    idempotencyKey
  }) {
    if (!reason || !reason.trim()) {
      throw new Error('A mandatory audit reason must be provided for balance adjustments.');
    }
    const amt = Number(amountInRupees);
    if (!amt || isNaN(amt) || amt <= 0) {
      throw new Error('Valid adjustment amount is required.');
    }

    const uid = userId || 'user-demo-001';
    const amountInPaise = rupeesToPaise(amt);

    const releaseLock = await acquireLock(uid);
    try {
      this.getWallet(uid);
      const userWallet = wallets[uid];

      if (direction === 'debit' && userWallet.balance < amountInPaise) {
        throw new Error(`Insufficient customer balance to deduct ₹${amt}. Current balance: ₹${paiseToRupees(userWallet.balance)}`);
      }

      if (direction === 'credit') {
        userWallet.balance = (userWallet.balance || 0) + amountInPaise;
      } else {
        userWallet.balance -= amountInPaise;
      }
      userWallet.updatedAt = new Date().toISOString();
      await saveWallets(uid);

      const transactionId = `TXN-ADJ-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;
      const txnRecord = {
        transactionId,
        idempotencyKey: idempotencyKey || `adj-${Date.now()}`,
        userId: uid,
        userName: userWallet.userName,
        type: 'ADMIN_ADJUSTMENT',
        direction: direction === 'credit' ? 'credit' : 'debit',
        amount: amountInPaise,
        currency: 'INR',
        balanceAfter: userWallet.balance,
        status: 'successful',
        referenceId: `ADJ-${adminId}`,
        description: `Admin adjustment (${direction.toUpperCase()}): ${reason.trim()}`,
        metadata: {
          adminId,
          reason: reason.trim()
        },
        createdAt: new Date().toISOString()
      };

      ledger.unshift(txnRecord);
      await saveLedger(txnRecord);

      return {
        success: true,
        message: `Admin adjustment applied successfully (${direction} of ₹${amt}).`,
        wallet: this.getWallet(uid),
        transaction: txnRecord
      };
    } finally {
      releaseLock();
    }
  },

  /**
   * 7. GET TRANSACTION HISTORY WITH FILTERS & PAGINATION
   */
  getTransactions({
    userId,
    type = 'all',
    search = '',
    page = 1,
    limit = 10
  }) {
    const uid = userId || 'user-demo-001';
    let userTxns = ledger.filter(
      (entry) =>
        entry.userId === uid ||
        entry.customerId === uid ||
        (uid === 'all' && true)
    );

    // Filter by type
    if (type && type !== 'all') {
      const filterType = type.toUpperCase();
      userTxns = userTxns.filter((t) => {
        if (filterType === 'TOPUP') return t.type === 'TOPUP';
        if (filterType === 'ORDER_PAYMENT') return t.type === 'ORDER_PAYMENT' || t.type === 'WALLET_PAYMENT';
        if (filterType === 'REFUND') return t.type === 'REFUND';
        if (filterType === 'CASHBACK') return t.type === 'CASHBACK' || t.type === 'PROMO_CREDIT';
        if (filterType === 'SMART_CHANGE') return t.type === 'SMART_CHANGE_CREDIT';
        return t.type === filterType;
      });
    }

    // Text search by transaction reference or description
    if (search && search.trim()) {
      const q = search.trim().toLowerCase();
      userTxns = userTxns.filter(
        (t) =>
          (t.transactionId && t.transactionId.toLowerCase().includes(q)) ||
          (t.orderId && t.orderId.toLowerCase().includes(q)) ||
          (t.referenceId && t.referenceId.toLowerCase().includes(q)) ||
          (t.description && t.description.toLowerCase().includes(q)) ||
          (t.razorpayPaymentId && t.razorpayPaymentId.toLowerCase().includes(q))
      );
    }

    // Pagination
    const totalCount = userTxns.length;
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.max(1, parseInt(limit, 10) || 10);
    const totalPages = Math.ceil(totalCount / limitNum) || 1;
    const startIndex = (pageNum - 1) * limitNum;
    const paginatedItems = userTxns.slice(startIndex, startIndex + limitNum).map((t) => ({
      ...t,
      amountInRupees: paiseToRupees(t.amount || (t.changeAmount ? rupeesToPaise(t.changeAmount) : (t.amountDebited ? rupeesToPaise(t.amountDebited) : 0))),
      balanceAfterInRupees: paiseToRupees(t.balanceAfter || (t.newWalletBalance ? rupeesToPaise(t.newWalletBalance) : 0))
    }));

    return {
      transactions: paginatedItems,
      pagination: {
        page: pageNum,
        limit: limitNum,
        totalCount,
        totalPages,
        hasNextPage: pageNum < totalPages,
        hasPrevPage: pageNum > 1
      }
    };
  },

  /**
   * Get all customer wallets for Admin Panel Search
   */
  getAllWallets(search = '') {
    const list = Object.values(wallets).map((w) => ({
      ...w,
      balanceInRupees: paiseToRupees(w.balance),
      promoBalanceInRupees: paiseToRupees(w.promoBalance || 0),
      totalBalanceInRupees: paiseToRupees((w.balance || 0) + (w.promoBalance || 0)),
      totalAddedInRupees: paiseToRupees(w.totalAdded || 0),
      totalSpentInRupees: paiseToRupees(w.totalSpent || 0),
      totalCashbackInRupees: paiseToRupees(w.totalCashback || 0)
    }));

    if (!search || !search.trim()) return list;
    const q = search.trim().toLowerCase();
    return list.filter(
      (w) =>
        (w.userId && w.userId.toLowerCase().includes(q)) ||
        (w.userName && w.userName.toLowerCase().includes(q))
    );
  },

  getAllLedger() {
    return [...ledger];
  },

  /**
   * BACKWARD COMPATIBILITY: Smart Change features
   */
  calculateChange({ orderAmount, cashReceived }) {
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
  },

  async requestAuthorization({
    orderId,
    customerId = 'user-demo-001',
    customerName = 'Priya Sharma',
    deliveryPartnerId = 'dp-ramesh-12',
    deliveryPartnerName = 'Ramesh Kumar',
    orderAmount,
    cashReceived
  }) {
    const calc = this.calculateChange({ orderAmount, cashReceived });
    if (calc.exactChange <= 0) {
      throw new Error('No change due for this order amount.');
    }

    const authCode = Math.floor(1000 + Math.random() * 9000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();

    const request = {
      orderId,
      customerId,
      customerName,
      deliveryPartnerId,
      deliveryPartnerName,
      orderAmount: calc.orderAmount,
      cashReceived: calc.cashReceived,
      changeAmount: calc.exactChange,
      authCode,
      status: 'pending_approval',
      createdAt: new Date().toISOString(),
      expiresAt
    };

    pendingAuthRequests[orderId] = request;
    await savePendingAuthRequests();
    return {
      orderId,
      authCode,
      changeAmount: calc.exactChange,
      status: 'pending_approval',
      expiresAt
    };
  },

  getPendingAuth(orderId) {
    return pendingAuthRequests[orderId] || null;
  },

  async customerApprove(orderId, customerId) {
    const req = pendingAuthRequests[orderId];
    if (!req) throw new Error(`No pending Smart Change request found for order ${orderId}.`);
    req.status = 'approved_by_customer';
    req.approvedAt = new Date().toISOString();
    await savePendingAuthRequests();
    return req;
  },

  async processSmartChange({
    idempotencyKey,
    orderId,
    customerId = 'user-demo-001',
    customerName = 'Priya Sharma',
    deliveryPartnerId = 'dp-ramesh-12',
    deliveryPartnerName = 'Ramesh Kumar',
    cashReceived,
    orderAmount,
    authCodeProvided,
    simulateFailure = false
  }) {
    const calc = this.calculateChange({ orderAmount, cashReceived });
    const changeAmount = calc.exactChange;
    const changePaise = rupeesToPaise(changeAmount);

    this.getWallet(customerId, customerName);
    const userWallet = wallets[customerId];

    if (simulateFailure) {
      const failedEntry = {
        transactionId: `TXN-FAIL-${Date.now()}`,
        idempotencyKey: idempotencyKey || `fail-${orderId}`,
        userId: customerId,
        userName: customerName,
        type: 'SMART_CHANGE_CREDIT',
        direction: 'credit',
        amount: changePaise,
        currency: 'INR',
        balanceAfter: userWallet.balance,
        status: 'failed',
        orderId,
        description: 'Failed smart change credit',
        createdAt: new Date().toISOString()
      };
      ledger.unshift(failedEntry);
      await saveLedger(failedEntry);
      return {
        success: false,
        status: 'failed',
        message: 'Wallet credit failed. Please return physical cash to customer.'
      };
    }

    userWallet.balance = (userWallet.balance || 0) + changePaise;
    userWallet.totalAdded = (userWallet.totalAdded || 0) + changePaise;
    userWallet.updatedAt = new Date().toISOString();
    await saveWallets(customerId);

    const transactionId = `TXN-SC-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;
    const txnRecord = {
      transactionId,
      idempotencyKey: idempotencyKey || `sc-${orderId}`,
      userId: customerId,
      userName: customerName,
      deliveryPartnerId,
      deliveryPartnerName,
      orderAmount: calc.orderAmount,
      cashReceived: calc.cashReceived,
      changeAmount,
      type: 'SMART_CHANGE_CREDIT',
      direction: 'credit',
      amount: changePaise,
      currency: 'INR',
      balanceAfter: userWallet.balance,
      status: 'successful',
      orderId,
      description: `OXRO Smart Change: ₹${changeAmount} change from COD credited to wallet`,
      createdAt: new Date().toISOString()
    };

    ledger.unshift(txnRecord);
    await saveLedger(txnRecord);

    delete pendingAuthRequests[orderId];
    await savePendingAuthRequests();

    return {
      success: true,
      status: 'successful',
      transactionId,
      changeAmount,
      newWalletBalance: paiseToRupees(userWallet.balance),
      wallet: this.getWallet(customerId)
    };
  },

  async debitWallet({ userId = 'user-demo-001', amount, orderId, notes }) {
    const amt = Number(amount);
    const amtPaise = rupeesToPaise(amt);
    this.getWallet(userId);
    const userWallet = wallets[userId];

    if (userWallet.balance < amtPaise) {
      throw new Error(`Insufficient wallet balance. Available: ₹${paiseToRupees(userWallet.balance)}, Required: ₹${amt}`);
    }

    userWallet.balance -= amtPaise;
    userWallet.totalSpent = (userWallet.totalSpent || 0) + amtPaise;
    userWallet.updatedAt = new Date().toISOString();
    await saveWallets(userId);

    const transactionId = `TXN-DEB-${Date.now()}`;
    const txn = {
      transactionId,
      userId,
      userName: userWallet.userName,
      type: 'WALLET_PAYMENT',
      direction: 'debit',
      amount: amtPaise,
      currency: 'INR',
      balanceAfter: userWallet.balance,
      status: 'successful',
      orderId,
      description: notes || `Paid ₹${amt} using OXRO Wallet`,
      createdAt: new Date().toISOString()
    };
    ledger.unshift(txn);
    await saveLedger(txn);

    return {
      success: true,
      transactionId,
      debitedAmount: amt,
      newWalletBalance: paiseToRupees(userWallet.balance),
      wallet: this.getWallet(userId)
    };
  },

  getReconciliationReport() {
    const scTxns = ledger.filter((l) => l.type === 'SMART_CHANGE_CREDIT');
    const successfulCredits = scTxns.filter((t) => t.status === 'successful');
    const failedCredits = scTxns.filter((t) => t.status === 'failed');

    const totalCodCashCollected = successfulCredits.reduce((sum, t) => sum + (t.cashReceived || 0), 0);
    const totalSmartChangeCredited = successfulCredits.reduce((sum, t) => sum + (t.changeAmount || paiseToRupees(t.amount)), 0);
    const totalWalletLiability = Object.values(wallets).reduce((sum, w) => sum + paiseToRupees(w.balance), 0);

    return {
      totalCodCashCollected,
      totalSmartChangeCredited,
      totalPhysicalCashReturned: 0,
      successfulCreditsCount: successfulCredits.length,
      failedCreditsCount: failedCredits.length,
      totalWalletLiability,
      partnerCashInHand: totalCodCashCollected,
      ledgerCount: ledger.length
    };
  },

  async runTestSuite() {
    const results = [];
    const runTest = (name, fn) => {
      try {
        fn();
        results.push({ name, status: 'PASSED', time: new Date().toISOString() });
      } catch (err) {
        results.push({ name, status: 'FAILED', error: err.message, time: new Date().toISOString() });
      }
    };

    runTest('1. Exact Change Calculation', () => {
      const calc = this.calculateChange({ orderAmount: 320, cashReceived: 500 });
      if (calc.exactChange !== 180) throw new Error(`Expected 180, got ${calc.exactChange}`);
    });

    runTest('2. Min Topup Validation', () => {
      try {
        this.createTopUpOrder({ amountInRupees: 5 });
        throw new Error('Should fail min amount');
      } catch (e) {
        if (!e.message.includes('Minimum')) throw e;
      }
    });

    runTest('3. Wallet Balance Integrity', () => {
      const w = this.getWallet('user-demo-001');
      if (typeof w.balance !== 'number' || w.balance < 0) throw new Error('Balance invalid');
    });

    return results;
  }
};

export default walletStore;
