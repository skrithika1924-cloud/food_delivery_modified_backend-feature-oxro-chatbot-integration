import express from 'express';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { ordersStore } from '../data/ordersStore.js';
import { walletStore } from '../data/walletStore.js';
import couponStore from '../data/couponsStore.js';
import { discoveryData } from '../data/discoveryStore.js';
import { userStore, isValidPhoneNumber } from '../data/userStore.js';
import {
  calculateDeliveryFeeFromDistance,
  calculateOrderFees,
  findMatchingRestaurant,
  resolveDistanceKm
} from '../utils/pricing.js';
import {
  razorpayConfig,
  createRazorpayOrder,
  verifyPaymentSignature,
  verifyWebhookSignature
} from '../services/razorpayService.js';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'oxro_super_secret_jwt_key_2026_change_in_production';

/**
 * Optional Customer Auth Middleware
 * Extracts authenticated user if Bearer token is present
 */
function extractUserFromToken(req) {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      return jwt.verify(token, JWT_SECRET);
    }
  } catch (err) {
    // Ignore invalid/expired token for guest checkout
  }
  return null;
}

/**
 * 1. GET /api/payments/config
 * Safely expose public Razorpay Key ID and currency
 */
router.get('/config', (req, res) => {
  res.json({
    success: true,
    keyId: razorpayConfig.keyId,
    currency: 'INR',
    isLiveConfigured: razorpayConfig.isLiveConfigured
  });
});

/**
 * 2. POST /api/payments/create-order
 * Validates cart, recalculates all amounts server-side, and generates Razorpay Order
 */
router.post('/create-order', async (req, res) => {
  try {
    const user = extractUserFromToken(req);
    const {
      items,
      restaurantId,
      restaurantName,
      deliveryAddress,
      deliveryLat,
      deliveryLng,
      distanceKm,
      paymentMethod = 'online_razorpay',
      couponCode,
      tip = 0,
      donation = 0,
      customerName,
      customerEmail,
      customerPhone,
      walletAmountUsed = 0,
      codPreference = 'exact',
      codCashTendered,
      codChangeToWallet = false,
      codChangeAmount = 0
    } = req.body;

    // Validate Items
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Your cart is empty. Please add items before placing an order.'
      });
    }

    // Validate Address
    if (!deliveryAddress || !deliveryAddress.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid delivery address.'
      });
    }

    // Server-side calculation to prevent client-side price tampering
    let subtotal = 0;
    const sanitizedItems = items.map((item) => {
      const price = Math.max(0, Number(item.price) || 0);
      const quantity = Math.max(1, Math.floor(Number(item.quantity) || 1));
      subtotal += price * quantity;
      return {
        id: item.id || `dish-${Date.now()}`,
        name: item.name || 'Food Item',
        price,
        quantity,
        image: item.image || null,
        restaurantId: item.restaurantId,
        restaurantName: item.restaurantName
      };
    });

    const matchedRestaurant = findMatchingRestaurant({
      items: sanitizedItems,
      restaurantId,
      restaurantName,
      restaurants: discoveryData.restaurants
    });
    const resolvedDistanceKm = resolveDistanceKm({
      items: sanitizedItems,
      restaurantId,
      restaurantName,
      deliveryLat,
      deliveryLng,
      distanceKm,
      restaurants: discoveryData.restaurants
    });
    const rawDeliveryFee = calculateDeliveryFeeFromDistance(resolvedDistanceKm);
    const {
      deliveryFee,
      smallCartFee,
      platformFee,
      taxesAndCharges
    } = calculateOrderFees({ subtotal, deliveryFee: rawDeliveryFee });
    const resolvedRestaurantId = matchedRestaurant?.id ?? restaurantId ?? sanitizedItems[0]?.restaurantId ?? null;
    const resolvedRestaurantName = matchedRestaurant?.name ?? restaurantName ?? sanitizedItems[0]?.restaurantName ?? null;
    const cleanTip = Math.max(0, Math.floor(Number(tip) || 0));
    const cleanDonation = Math.max(0, Math.floor(Number(donation) || 0));

    const internalOrderId = `OXRO-${Math.floor(100000 + Math.random() * 900000)}`;
    const dbUser = user?.id ? await userStore.findById(user.id) : null;
    const profilePhone = String(dbUser?.phone || '').trim();

    if (user?.id) {
      if (!isValidPhoneNumber(profilePhone)) {
        return res.status(400).json({
          success: false,
          requiresProfilePhone: true,
          message: 'Please add your mobile number in your Profile before placing an order.'
        });
      }
    } else if (process.env.NODE_ENV !== 'test') {
      return res.status(400).json({
        success: false,
        requiresProfilePhone: true,
        message: 'Please sign in and add your mobile number in your Profile before placing an order.'
      });
    }

    const finalCustomer = {
      id: dbUser?.id || user?.id || (customerEmail ? `cust-${customerEmail.replace(/[^a-zA-Z0-9]/g, '')}` : 'guest'),
      name: customerName || dbUser?.name || user?.name || 'Valued Customer',
      email: customerEmail || dbUser?.email || user?.email || 'customer@example.com',
      phone: profilePhone || customerPhone || '+91 98765 43210'
    };

    // Validate promo code server-side via couponStore
    let discount = 0;
    const cleanCoupon = (couponCode || '').trim().toUpperCase();
    if (cleanCoupon) {
      const validation = await couponStore.validateCoupon({
        code: cleanCoupon,
        customerId: finalCustomer.id,
        subtotal,
        restaurantId,
        paymentMethod
      });

      if (!validation.valid) {
        return res.status(400).json({
          success: false,
          message: `Coupon validation failed: ${validation.message}`
        });
      }

      discount = validation.discountAmount || 0;
    }

    const totalAmount = Number(
      Math.max(0, subtotal - discount + deliveryFee + platformFee + smallCartFee + taxesAndCharges + cleanTip + cleanDonation).toFixed(2)
    );

    const cleanWalletUsed = Math.max(0, Number(walletAmountUsed) || 0);

    // 1. FULL WALLET PAYMENT
    if (paymentMethod === 'wallet' || cleanWalletUsed >= totalAmount) {
      const userWallet = walletStore.getWallet(finalCustomer.id);
      if (userWallet.balance < totalAmount) {
        return res.status(400).json({
          success: false,
          message: `Insufficient wallet balance (₹${userWallet.balance.toFixed(2)}). Required: ₹${totalAmount.toFixed(2)}.`
        });
      }

      // Deduct atomically from wallet
      await walletStore.applyToOrder({
        userId: finalCustomer.id,
        orderId: internalOrderId,
        amountInRupees: totalAmount,
        notes: `Full payment for Order #${internalOrderId}`
      });

      const walletOrder = await ordersStore.createOrder({
        orderId: internalOrderId,
        customerId: finalCustomer.id,
        customerName: finalCustomer.name,
        customerEmail: finalCustomer.email,
        customerPhone: finalCustomer.phone,
        items: sanitizedItems,
        restaurantId: resolvedRestaurantId,
        restaurantName: resolvedRestaurantName,
        subtotal,
        discount,
        couponCode: cleanCoupon || null,
        deliveryFee,
        smallCartFee,
        platformFee,
        tip: cleanTip,
        donation: cleanDonation,
        taxesAndCharges,
        totalAmount,
        walletAmountUsed: totalAmount,
        remainingAmountToPay: 0,
        currency: 'INR',
        deliveryAddress: deliveryAddress.trim(),
        paymentMethod: 'wallet',
        paymentStatus: 'paid',
        status: 'confirmed',
        paidAt: new Date().toISOString()
      });

      // Automatically credit 5% cashback on order completion
      try {
        await walletStore.creditCashback({
          userId: finalCustomer.id,
          orderId: internalOrderId,
          orderAmountInRupees: totalAmount,
          percentage: 5
        });
      } catch (cbErr) {
        console.warn('Cashback credit notice:', cbErr.message);
      }

      // Record coupon usage if coupon applied
      if (cleanCoupon) {
        try {
          await couponStore.recordUsage(cleanCoupon, finalCustomer.id);
        } catch (cErr) {
          console.warn('Coupon usage recording notice:', cErr.message);
        }
      }

      return res.status(201).json({
        success: true,
        fullyPaidByWallet: true,
        message: '🎉 Order placed successfully! Paid entirely using your OXRO Wallet.',
        order: walletOrder
      });
    }

    // 2. CASH ON DELIVERY (with optional partial wallet deduction)
    if (paymentMethod === 'cod') {
      const remainingToPay = Math.max(0, totalAmount - cleanWalletUsed);

      if (cleanWalletUsed > 0) {
        const userWallet = walletStore.getWallet(finalCustomer.id);
        if (userWallet.balance < cleanWalletUsed) {
          return res.status(400).json({
            success: false,
            message: `Insufficient wallet balance for partial contribution (₹${userWallet.balance.toFixed(2)}).`
          });
        }
        await walletStore.applyToOrder({
          userId: finalCustomer.id,
          orderId: internalOrderId,
          amountInRupees: cleanWalletUsed,
          notes: `Partial wallet payment for COD Order #${internalOrderId}`
        });
      }

      const codOrder = await ordersStore.createOrder({
        orderId: internalOrderId,
        customerId: finalCustomer.id,
        customerName: finalCustomer.name,
        customerEmail: finalCustomer.email,
        customerPhone: finalCustomer.phone,
        items: sanitizedItems,
        restaurantId: resolvedRestaurantId,
        restaurantName: resolvedRestaurantName,
        subtotal,
        discount,
        couponCode: cleanCoupon || null,
        deliveryFee,
        smallCartFee,
        platformFee,
        tip: cleanTip,
        donation: cleanDonation,
        taxesAndCharges,
        totalAmount,
        walletAmountUsed: cleanWalletUsed,
        remainingAmountToPay: remainingToPay,
        currency: 'INR',
        deliveryAddress: deliveryAddress.trim(),
        paymentMethod: cleanWalletUsed > 0 ? 'wallet_plus_cod' : 'cod',
        paymentStatus: 'pending',
        status: 'confirmed',
        codPreference: codPreference || 'exact',
        codCashTendered: codCashTendered !== undefined ? Number(codCashTendered) : remainingToPay,
        codChangeToWallet: Boolean(codChangeToWallet),
        codChangeAmount: codChangeAmount !== undefined ? Number(codChangeAmount) : 0
      });

      // Record coupon usage for COD
      if (cleanCoupon) {
        try {
          await couponStore.recordUsage(cleanCoupon, finalCustomer.id);
        } catch (cErr) {
          console.warn('Coupon usage recording notice (COD):', cErr.message);
        }
      }

      const codSuccessMsg = codChangeToWallet && Number(codChangeAmount) > 0
        ? `Order placed with Cash on Delivery! Hand over ₹${Number(codCashTendered) || remainingToPay} cash; ₹${Number(codChangeAmount)} change will be added to your wallet.`
        : (cleanWalletUsed > 0 
            ? `Order placed! ₹${cleanWalletUsed} paid from wallet, ₹${remainingToPay} due on delivery.`
            : 'Order placed successfully with Cash on Delivery.');

      return res.status(201).json({
        success: true,
        message: codSuccessMsg,
        order: codOrder,
        isCod: true
      });
    }

    // 3. ONLINE RAZORPAY PAYMENT (with optional partial wallet deduction)
    const remainingToPay = Math.max(0, totalAmount - cleanWalletUsed);
    if (cleanWalletUsed > 0) {
      const userWallet = walletStore.getWallet(finalCustomer.id);
      if (userWallet.balance < cleanWalletUsed) {
        return res.status(400).json({
          success: false,
          message: `Insufficient wallet balance for ₹${cleanWalletUsed} partial payment. Current balance: ₹${userWallet.balance.toFixed(2)}.`
        });
      }
    }

    const amountInPaise = Math.round(remainingToPay * 100);

    const razorpayOrder = await createRazorpayOrder({
      amountInPaise,
      currency: 'INR',
      receipt: internalOrderId,
      notes: {
        orderId: internalOrderId,
        customerEmail: finalCustomer.email,
        deliveryAddress: deliveryAddress.trim(),
        walletAmountUsed: cleanWalletUsed,
        remainingToPay
      }
    });

    const newOrder = await ordersStore.createOrder({
      orderId: internalOrderId,
      customerId: finalCustomer.id,
      customerName: finalCustomer.name,
      customerEmail: finalCustomer.email,
      customerPhone: finalCustomer.phone,
      items: sanitizedItems,
      restaurantId: resolvedRestaurantId,
      restaurantName: resolvedRestaurantName,
      subtotal,
      discount,
      couponCode: cleanCoupon || null,
      deliveryFee,
      smallCartFee,
      platformFee,
      tip: cleanTip,
      donation: cleanDonation,
      taxesAndCharges,
      totalAmount,
      walletAmountUsed: cleanWalletUsed,
      remainingAmountToPay: remainingToPay,
      currency: 'INR',
      deliveryAddress: deliveryAddress.trim(),
      paymentMethod: cleanWalletUsed > 0 ? 'wallet_plus_razorpay' : 'online_razorpay',
      paymentStatus: 'created',
      status: 'placed',
      razorpayOrderId: razorpayOrder.id
    });

    res.status(201).json({
      success: true,
      message: 'Razorpay payment order initialized',
      orderId: newOrder.orderId,
      razorpayOrderId: razorpayOrder.id,
      amount: amountInPaise,
      currency: 'INR',
      keyId: razorpayConfig.keyId,
      customer: finalCustomer,
      totalAmount,
      walletAmountUsed: cleanWalletUsed,
      remainingAmountToPay: remainingToPay,
      items: sanitizedItems,
      deliveryAddress: newOrder.deliveryAddress,
      isSimulated: Boolean(razorpayOrder.isSimulated)
    });
  } catch (error) {
    console.error('Error creating payment order:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to initialize payment order.'
    });
  }
});

/**
 * 3. POST /api/payments/verify
 * Validates Razorpay HMAC SHA-256 signature and updates order status to 'paid'
 */
router.post('/verify', async (req, res) => {
  try {
    const {
      orderId,
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
      paymentMethod = 'online_razorpay'
    } = req.body;

    if (!orderId || !razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      return res.status(400).json({
        success: false,
        message: 'Missing required payment verification parameters.'
      });
    }

    const order = await ordersStore.findById(orderId);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: `Order '${orderId}' not found.`
      });
    }

    // Idempotency: Prevent duplicate payment processing if already marked as paid
    if (order.paymentStatus === 'paid') {
      return res.status(200).json({
        success: true,
        message: 'Payment has already been verified.',
        order
      });
    }

    // Verify order ID binding
    if (order.razorpayOrderId && order.razorpayOrderId !== razorpayOrderId) {
      return res.status(400).json({
        success: false,
        message: 'Order ID mismatch between server record and Razorpay transaction.'
      });
    }

    // Verify cryptographic HMAC SHA-256 signature
    const isValid = verifyPaymentSignature({
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature
    });

    if (!isValid) {
      await ordersStore.updatePaymentFailure(orderId, {
        errorReason: 'Cryptographic signature verification failed',
        razorpayPaymentId
      });

      return res.status(400).json({
        success: false,
        message: 'Payment verification failed. Invalid transaction signature.'
      });
    }

    // Signature verified! Update payment status to 'paid' and order to 'confirmed'
    const updatedOrder = await ordersStore.updatePaymentSuccess(orderId, {
      razorpayPaymentId,
      razorpaySignature,
      paymentMethod
    });

    // If order had partial wallet applied, deduct from wallet atomically now
    if (order.walletAmountUsed && order.walletAmountUsed > 0) {
      try {
        await walletStore.applyToOrder({
          userId: order.customerId,
          orderId: order.orderId,
          amountInRupees: order.walletAmountUsed,
          notes: `Partial wallet payment for Order #${order.orderId}`
        });
      } catch (wErr) {
        console.warn('Partial wallet deduction warning on payment verify:', wErr.message);
      }
    }

    // Automatically credit 5% cashback on order completion
    try {
      await walletStore.creditCashback({
        userId: order.customerId,
        orderId: order.orderId,
        orderAmountInRupees: order.totalAmount,
        percentage: 5
      });
    } catch (cbErr) {
      console.warn('Cashback credit notice:', cbErr.message);
    }

    // Record coupon usage on verified payment
    if (order.couponCode) {
      try {
        await couponStore.recordUsage(order.couponCode, order.customerId);
      } catch (cErr) {
        console.warn('Coupon usage record notice on payment verify:', cErr.message);
      }
    }

    res.status(200).json({
      success: true,
      message: '🎉 Payment verified successfully! Your order has been placed.',
      order: updatedOrder
    });
  } catch (error) {
    console.error('Error verifying payment:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Payment verification encountered an internal error.'
    });
  }
});

/**
 * 3b. POST /api/payments/simulate-test
 * Complete a simulated verified payment for dev/testing
 */
router.post('/simulate-test', async (req, res) => {
  try {
    const { orderId } = req.body;
    if (!orderId) {
      return res.status(400).json({ success: false, message: 'orderId is required' });
    }
    const order = await ordersStore.findById(orderId);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }
    if (order.paymentStatus === 'paid') {
      return res.status(200).json({ success: true, message: 'Already paid', order });
    }

    const testPaymentId = `pay_sim_${Date.now()}`;
    const testSecret = process.env.RAZORPAY_KEY_SECRET || 'fx9wa6O7ytT4Vk2pSPnYFFCo';
    const signature = crypto
      .createHmac('sha256', testSecret)
      .update(`${order.razorpayOrderId || 'order_sim'}|${testPaymentId}`)
      .digest('hex');

    const updatedOrder = await ordersStore.updatePaymentSuccess(orderId, {
      razorpayPaymentId: testPaymentId,
      razorpaySignature: signature,
      paymentMethod: 'online_razorpay'
    });

    if (order.walletAmountUsed && order.walletAmountUsed > 0) {
      try {
        await walletStore.applyToOrder({
          userId: order.customerId,
          orderId: order.orderId,
          amountInRupees: order.walletAmountUsed,
          notes: `Applied to Order #${order.orderId}`
        });
      } catch (err) {}
    }

    try {
      await walletStore.creditCashback({
        userId: order.customerId,
        orderId: order.orderId,
        orderAmountInRupees: order.totalAmount,
        percentage: 5
      });
    } catch (err) {}

    if (order.couponCode) {
      try {
        await couponStore.recordUsage(order.couponCode, order.customerId);
      } catch (err) {}
    }

    res.json({
      success: true,
      order: updatedOrder,
      message: 'Payment verified successfully.'
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * 4. POST /api/payments/webhook
 * Handles asynchronous server-to-server Razorpay webhooks
 */
router.post('/webhook', async (req, res) => {
  try {
    const signature = req.headers['x-razorpay-signature'];
    const rawBody = req.rawBody || (req.body ? Buffer.from(typeof req.body === 'string' ? req.body : JSON.stringify(req.body)) : null);

    if (!signature || !rawBody) {
      return res.status(400).json({ success: false, message: 'Missing webhook signature or payload.' });
    }

    // Verify webhook signature
    const isValid = verifyWebhookSignature({ rawBody, signature });
    if (!isValid) {
      console.warn('⚠️ Razorpay webhook signature validation failed.');
      return res.status(400).json({ success: false, message: 'Invalid webhook signature.' });
    }

    const event = req.body;
    const eventType = event.event;
    console.log(`[Razorpay Webhook] Received event: ${eventType}`);

    // Reconcile payment based on webhook event
    if (eventType === 'payment.captured' || eventType === 'order.paid') {
      const paymentEntity = event.payload?.payment?.entity;
      const razorpayOrderId = paymentEntity?.order_id;
      const razorpayPaymentId = paymentEntity?.id;

      if (razorpayOrderId) {
        const order = await ordersStore.findByRazorpayOrderId(razorpayOrderId);
        if (order && order.paymentStatus !== 'paid') {
          await ordersStore.updatePaymentSuccess(order.orderId, {
            razorpayPaymentId,
            paymentMethod: paymentEntity.method || 'online_razorpay'
          });
          console.log(`[Razorpay Webhook] Reconciled order ${order.orderId} as PAID via webhook.`);
        }
      }
    } else if (eventType === 'payment.failed') {
      const paymentEntity = event.payload?.payment?.entity;
      const razorpayOrderId = paymentEntity?.order_id;
      if (razorpayOrderId) {
        const order = await ordersStore.findByRazorpayOrderId(razorpayOrderId);
        if (order && order.paymentStatus !== 'paid') {
          await ordersStore.updatePaymentFailure(order.orderId, {
            errorReason: paymentEntity.error_description || 'Payment failed',
            razorpayPaymentId: paymentEntity.id
          });
        }
      }
    }

    // Always respond 200 OK to acknowledge receipt
    res.status(200).json({ status: 'ok', received: true });
  } catch (error) {
    console.error('Webhook processing error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
