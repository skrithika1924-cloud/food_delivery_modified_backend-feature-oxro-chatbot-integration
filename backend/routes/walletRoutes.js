import express from 'express';
import crypto from 'crypto';
import { walletStore } from '../data/walletStore.js';
import { ordersStore } from '../data/ordersStore.js';
import { authenticateToken } from '../middleware/authMiddleware.js';

const router = express.Router();

/**
 * 1. GET /api/wallet
 * GET /api/wallet/balance/:userId?
 * Retrieve authenticated customer wallet balance & lifetime summary stats
 */
router.get('/', authenticateToken, async (req, res) => {
  try {
    const userId = req.user?.id || req.query.userId || 'user-demo-001';
    const userName = req.user?.name || req.query.userName || 'Priya Sharma';
    const wallet = walletStore.getWallet(userId, userName);

    res.json({
      success: true,
      wallet
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/balance/:userId?', authenticateToken, async (req, res) => {
  try {
    const userId = req.params.userId || req.user?.id || req.query.userId || 'user-demo-001';
    const userName = req.query.userName || req.user?.name || 'Priya Sharma';
    const wallet = walletStore.getWallet(userId, userName);

    res.json({
      success: true,
      wallet
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * 2. POST /api/wallet/topup/create
 * Validate top-up amount and generate Razorpay payment order
 */
router.post('/topup/create', authenticateToken, async (req, res) => {
  try {
    const { amount, idempotencyKey, customerEmail, customerPhone } = req.body;
    const userId = req.user?.id || req.body.userId || 'user-demo-001';
    const userName = req.user?.name || req.body.userName || 'Priya Sharma';

    const result = await walletStore.createTopUpOrder({
      userId,
      userName,
      amountInRupees: amount,
      customerEmail: customerEmail || req.user?.email,
      customerPhone,
      idempotencyKey
    });

    res.status(201).json(result);
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

/**
 * 3. POST /api/wallet/topup/verify
 * Cryptographically verify Razorpay payment signature & credit wallet idempotently
 */
router.post('/topup/verify', authenticateToken, async (req, res) => {
  try {
    const {
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
      idempotencyKey
    } = req.body;

    const userId = req.user?.id || req.body.userId || 'user-demo-001';
    const userName = req.user?.name || req.body.userName || 'Priya Sharma';

    const result = await walletStore.verifyTopUp({
      userId,
      userName,
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
      idempotencyKey
    });

    res.status(200).json(result);
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

/**
 * 3b. POST /api/wallet/topup/simulate-test
 * Complete a cryptographically signed test top-up in development without requiring live bank funds
 */
router.post('/topup/simulate-test', authenticateToken, async (req, res) => {
  try {
    if (process.env.NODE_ENV === 'production') {
      return res.status(404).json({ success: false, message: 'Test wallet payments are unavailable.' });
    }

    const { amount, customerEmail } = req.body;
    const userId = req.user?.id || req.body.userId || 'guest';
    const userName = req.user?.name || req.body.userName || 'Valued Customer';

    const cleanAmt = Math.min(20000, Math.max(10, Number(amount) || 100));

    // 1. Create top-up order
    const topup = await walletStore.createTopUpOrder({
      userId,
      userName,
      amountInRupees: cleanAmt,
      customerEmail: customerEmail || req.user?.email || 'customer@oxro.com',
      idempotencyKey: `sim-topup-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
    });

    // 2. Cryptographic signature with configured secret
    const testPaymentId = `pay_sim_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const secret = process.env.RAZORPAY_KEY_SECRET || 'fx9wa6O7ytT4Vk2pSPnYFFCo';
    const signature = crypto
      .createHmac('sha256', secret)
      .update(`${topup.razorpayOrderId}|${testPaymentId}`)
      .digest('hex');

    // 3. Atomically verify & credit wallet
    const result = await walletStore.verifyTopUp({
      userId,
      userName,
      razorpayOrderId: topup.razorpayOrderId,
      razorpayPaymentId: testPaymentId,
      razorpaySignature: signature
    });

    res.status(200).json(result);
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

/**
 * 4. GET /api/wallet/transactions
 * GET /api/wallet/transactions/:userId?
 * Retrieve paginated, filtered, searchable transaction history
 */
router.get('/transactions/:userId?', authenticateToken, async (req, res) => {
  try {
    const userId = req.params.userId || req.user?.id || req.query.userId || 'user-demo-001';
    const { type = 'all', search = '', page = 1, limit = 10 } = req.query;

    const result = walletStore.getTransactions({
      userId,
      type,
      search,
      page,
      limit
    });

    res.json({
      success: true,
      ...result
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * 5. POST /api/wallet/apply-to-order
 * Atomically apply wallet funds to an eligible checkout order
 */
router.post('/apply-to-order', authenticateToken, async (req, res) => {
  try {
    const { orderId, amount, idempotencyKey, notes } = req.body;
    const userId = req.user?.id || req.body.userId || 'user-demo-001';

    const result = await walletStore.applyToOrder({
      userId,
      orderId,
      amountInRupees: amount,
      idempotencyKey,
      notes
    });

    res.status(200).json(result);
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

/**
 * 6. POST /api/wallet/refund
 * Process authorized refund through the order/refund workflow
 */
router.post('/refund', authenticateToken, async (req, res) => {
  try {
    const { orderId, amount, reason, idempotencyKey } = req.body;
    const userId = req.user?.id || req.body.userId;
    const adminId = req.user?.role === 'admin' ? req.user.id : undefined;

    const result = await walletStore.processRefund({
      userId,
      orderId,
      refundAmountInRupees: amount,
      reason,
      idempotencyKey,
      adminId
    });

    res.status(200).json(result);
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

/**
 * 7. POST /api/wallet/cashback
 * Credit promotional cashback on eligible completed orders
 */
router.post('/cashback', authenticateToken, async (req, res) => {
  try {
    const { orderId, orderAmount, percentage = 5, idempotencyKey, notes } = req.body;
    const userId = req.user?.id || req.body.userId || 'user-demo-001';

    const result = await walletStore.creditCashback({
      userId,
      orderId,
      orderAmountInRupees: orderAmount,
      percentage,
      idempotencyKey,
      notes
    });

    res.status(200).json(result);
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

/**
 * 8. GET /api/wallet/admin/customers
 * Admin: Search and view customer wallets
 */
router.get('/admin/customers', authenticateToken, async (req, res) => {
  try {
    const { search = '' } = req.query;
    const customers = walletStore.getAllWallets(search);

    res.json({
      success: true,
      count: customers.length,
      customers
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * 9. POST /api/wallet/admin/adjust
 * Admin: Perform authorized balance adjustments with mandatory reason & audit record
 */
router.post('/admin/adjust', authenticateToken, async (req, res) => {
  try {
    const { userId, amount, direction, reason, idempotencyKey } = req.body;
    const adminId = req.user?.id || 'admin-portal';

    const result = await walletStore.adminAdjust({
      userId,
      amountInRupees: amount,
      direction,
      reason,
      adminId,
      idempotencyKey
    });

    res.status(200).json(result);
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

/**
 * BACKWARD COMPATIBILITY: Legacy /pay endpoint
 */
router.post('/pay', authenticateToken, async (req, res) => {
  try {
    const { userId, amount, orderId, notes } = req.body;
    const uid = req.user?.id || userId || 'user-demo-001';
    if (!amount || Number(amount) <= 0) {
      return res.status(400).json({ success: false, message: 'Valid payment amount is required.' });
    }

    const result = await walletStore.debitWallet({
      userId: uid,
      amount,
      orderId,
      notes
    });

    res.json(result);
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

/**
 * BACKWARD COMPATIBILITY: Smart Change endpoints
 */
router.post('/smart-change/calculate', async (req, res) => {
  try {
    const { orderAmount, cashReceived, orderId } = req.body;
    let finalOrderAmount = Number(orderAmount);

    if (orderId) {
      const order = await ordersStore.findById(orderId);
      if (order) {
        finalOrderAmount = Number(order.totalAmount);
      }
    }

    const calculation = walletStore.calculateChange({
      orderAmount: finalOrderAmount,
      cashReceived
    });

    res.json({
      success: true,
      calculation
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

router.post('/smart-change/request-authorization', async (req, res) => {
  try {
    const {
      orderId,
      customerId,
      customerName,
      deliveryPartnerId,
      deliveryPartnerName,
      orderAmount,
      cashReceived
    } = req.body;

    if (!orderId) {
      return res.status(400).json({ success: false, message: 'Order ID is required.' });
    }

    let finalOrderAmount = Number(orderAmount);
    let finalCustomerId = customerId;
    let finalCustomerName = customerName;

    const existingOrder = await ordersStore.findById(orderId);
    if (existingOrder) {
      finalOrderAmount = Number(existingOrder.totalAmount);
      finalCustomerId = existingOrder.customerId || customerId;
      finalCustomerName = existingOrder.customerName || customerName;
    }

    const authRequest = await walletStore.requestAuthorization({
      orderId,
      customerId: finalCustomerId,
      customerName: finalCustomerName,
      deliveryPartnerId,
      deliveryPartnerName,
      orderAmount: finalOrderAmount,
      cashReceived
    });

    res.status(201).json({
      success: true,
      message: 'OXRO Smart Change authorization request created.',
      authRequest
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

router.get('/smart-change/pending/:orderId', (req, res) => {
  try {
    const { orderId } = req.params;
    const pending = walletStore.getPendingAuth(orderId);

    res.json({
      success: true,
      pending
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post('/smart-change/customer-approve', async (req, res) => {
  try {
    const { orderId, customerId } = req.body;
    if (!orderId) {
      return res.status(400).json({ success: false, message: 'Order ID is required.' });
    }

    const updatedRequest = await walletStore.customerApprove(orderId, customerId);

    res.json({
      success: true,
      message: 'Smart Change approved by customer.',
      authRequest: updatedRequest
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

router.post('/smart-change/process', async (req, res) => {
  try {
    const {
      idempotencyKey,
      orderId,
      customerId,
      customerName,
      deliveryPartnerId,
      deliveryPartnerName,
      cashReceived,
      orderAmount,
      authCodeProvided,
      simulateFailure = false
    } = req.body;

    if (!orderId) {
      return res.status(400).json({ success: false, message: 'Order ID is required.' });
    }

    let finalOrderAmount = Number(orderAmount);
    let finalCustomerId = customerId;
    let finalCustomerName = customerName;

    const existingOrder = await ordersStore.findById(orderId);
    if (existingOrder) {
      finalOrderAmount = Number(existingOrder.totalAmount);
      finalCustomerId = existingOrder.customerId || customerId;
      finalCustomerName = existingOrder.customerName || customerName;
    }

    const result = await walletStore.processSmartChange({
      idempotencyKey,
      orderId,
      customerId: finalCustomerId,
      customerName: finalCustomerName,
      deliveryPartnerId,
      deliveryPartnerName,
      cashReceived,
      orderAmount: finalOrderAmount,
      authCodeProvided,
      simulateFailure
    });

    if (result.success && existingOrder) {
      await ordersStore.updateOrder(orderId, {
        paymentStatus: 'paid',
        status: 'delivered',
        codCashReceived: Number(cashReceived),
        smartChangeCredited: result.changeAmount
      });
    }

    res.status(result.status === 'failed' ? 400 : 200).json(result);
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

router.get('/admin/reconciliation', (req, res) => {
  try {
    const report = walletStore.getReconciliationReport();
    const ledger = walletStore.getAllLedger();

    res.json({
      success: true,
      report,
      ledger
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post('/admin/run-tests', async (req, res) => {
  try {
    const testResults = await walletStore.runTestSuite();
    const allPassed = testResults.every((t) => t.status === 'PASSED');

    res.json({
      success: true,
      allPassed,
      totalTests: testResults.length,
      testResults
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
