/**
 * Integration & Unit Tests for Razorpay Payment Gateway
 * Run via: node backend/test/payments.test.js
 */

import http from 'http';
import crypto from 'crypto';
import app from '../server.js';
import { ordersStore } from '../data/ordersStore.js';
import { initializeStores } from '../data/initializeStores.js';
import { verifyPaymentSignature, verifyWebhookSignature } from '../services/razorpayService.js';

const TEST_PORT = 5066;
const BASE_URL = `http://localhost:${TEST_PORT}`;

async function request(path, options = {}) {
  const url = `${BASE_URL}${path}`;
  const { headers, ...restOptions } = options;
  const res = await fetch(url, {
    ...restOptions,
    headers: { 'Content-Type': 'application/json', ...(headers || {}) }
  });
  const data = await res.json();
  return { status: res.status, data };
}

async function runTests() {
  process.env.NODE_ENV = 'test';
  await initializeStores();
  console.log('\n======================================================');
  console.log('💳 Starting Razorpay Payment Gateway Integration Test Suite');
  console.log('======================================================\n');

  let server;
  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`  ✅ PASS: ${message}`);
      passed++;
    } else {
      console.error(`  ❌ FAIL: ${message}`);
      failed++;
    }
  }

  try {
    server = app.listen(TEST_PORT);
    await new Promise((r) => setTimeout(r, 600));

    console.log('--- Phase 1: Payment Signature Security Logic ---');

    const testSecret = process.env.RAZORPAY_KEY_SECRET || 'oxroDemoSecretKey2026Secure';
    const testOrderId = 'order_test_987654321';
    const testPaymentId = 'pay_test_123456789';

    // Generate valid HMAC signature
    const validSignature = crypto
      .createHmac('sha256', testSecret)
      .update(`${testOrderId}|${testPaymentId}`)
      .digest('hex');

    assert(
      verifyPaymentSignature({
        razorpayOrderId: testOrderId,
        razorpayPaymentId: testPaymentId,
        razorpaySignature: validSignature
      }) === true,
      'HMAC SHA-256 signature matches with correct keys'
    );

    assert(
      verifyPaymentSignature({
        razorpayOrderId: testOrderId,
        razorpayPaymentId: testPaymentId,
        razorpaySignature: 'tampered_signature_hex_value_12345'
      }) === false,
      'Tampered payment signature is rejected'
    );

    console.log('\n--- Phase 2: API Endpoints (/api/payments) ---');

    // 2.1 Get Razorpay public config
    const resConfig = await request('/api/payments/config');
    assert(resConfig.status === 200, 'GET /api/payments/config returns 200');
    assert(Boolean(resConfig.data.keyId), 'Public keyId is returned');
    assert(resConfig.data.currency === 'INR', 'Currency is INR');

    // 2.2 Create Order - Empty Cart validation
    const resEmptyCart = await request('/api/payments/create-order', {
      method: 'POST',
      body: JSON.stringify({ items: [], deliveryAddress: 'Indiranagar' })
    });
    assert(resEmptyCart.status === 400, 'Rejects checkout with empty cart');

    // 2.3 Create Order - Missing Address validation
    const resNoAddress = await request('/api/payments/create-order', {
      method: 'POST',
      body: JSON.stringify({
        items: [{ id: '1', name: 'Biryani', price: 250, quantity: 1 }],
        deliveryAddress: ''
      })
    });
    assert(resNoAddress.status === 400, 'Rejects checkout with missing delivery address');

    // 2.4 Create Order - Online Razorpay Order creation & Server-side price recalculation
    const resCreate = await request('/api/payments/create-order', {
      method: 'POST',
      body: JSON.stringify({
        items: [
          { id: 'dish-1', name: 'Paneer Butter Masala', price: 280, quantity: 2 }, // 560
          { id: 'dish-2', name: 'Garlic Naan', price: 60, quantity: 2 } // 120
        ], // Subtotal: 680
        couponCode: 'OXRO50', // 50% max 150 discount -> 530
        deliveryAddress: 'Flat 101, Palm Meadows, Whitefield, Bengaluru',
        paymentMethod: 'online_razorpay',
        tip: 20
      })
    });

    assert(resCreate.status === 201, 'POST /api/payments/create-order returns 201 Created');
    assert(Boolean(resCreate.data.orderId), 'Internal orderId generated (e.g. OXRO-XXXXXX)');
    assert(Boolean(resCreate.data.razorpayOrderId), 'Razorpay order ID returned');
    assert(resCreate.data.amount > 0, 'Amount in paise is positive');
    // Verify math: subtotal=680, discount=150, deliveryFee=0, platformFee=14.39, gst=36.59 (5% restaurant ₹34 + 18% platform ₹2.59), tip=20 -> total=600.98 -> amount=60098 paise
    assert(resCreate.data.amount === 60098, `Server correctly calculated 60098 paise (₹600.98), got ${resCreate.data.amount}`);

    const internalOrderId = resCreate.data.orderId;
    const razorpayOrderId = resCreate.data.razorpayOrderId;

    // Check database record created
    const savedOrder = await ordersStore.findById(internalOrderId);
    assert(Boolean(savedOrder), 'Order persisted in database');
    assert(savedOrder.paymentStatus === 'created', 'Initial paymentStatus is created');
    assert(savedOrder.status === 'placed', 'Initial order status is placed');

    // 2.5 Verify Payment - Invalid Signature
    const resBadSig = await request('/api/payments/verify', {
      method: 'POST',
      body: JSON.stringify({
        orderId: internalOrderId,
        razorpayOrderId,
        razorpayPaymentId: 'pay_test_random123',
        razorpaySignature: 'invalid_tampered_signature'
      })
    });
    assert(resBadSig.status === 400, 'POST /api/payments/verify rejects fraudulent signature');

    // 2.6 Verify Payment - Valid HMAC Signature
    const realPaymentId = `pay_test_${Date.now()}`;
    const validOrderSig = crypto
      .createHmac('sha256', testSecret)
      .update(`${razorpayOrderId}|${realPaymentId}`)
      .digest('hex');

    const resGoodVerify = await request('/api/payments/verify', {
      method: 'POST',
      body: JSON.stringify({
        orderId: internalOrderId,
        razorpayOrderId,
        razorpayPaymentId: realPaymentId,
        razorpaySignature: validOrderSig
      })
    });

    assert(resGoodVerify.status === 200, 'POST /api/payments/verify returns 200 on valid signature');
    assert(resGoodVerify.data.order.paymentStatus === 'paid', 'Order paymentStatus updated to paid');
    assert(resGoodVerify.data.order.status === 'confirmed', 'Order status updated to confirmed');
    assert(resGoodVerify.data.order.razorpayPaymentId === realPaymentId, 'Razorpay payment ID recorded on order');

    // 2.7 Idempotency: Prevent duplicate payment updates
    const resIdempotent = await request('/api/payments/verify', {
      method: 'POST',
      body: JSON.stringify({
        orderId: internalOrderId,
        razorpayOrderId,
        razorpayPaymentId: realPaymentId,
        razorpaySignature: validOrderSig
      })
    });
    assert(resIdempotent.status === 200, 'Duplicate payment verification handled idempotently');

    // 2.8 Payment Status Endpoint
    const resStatus = await request(`/api/orders/${internalOrderId}/payment-status`);
    assert(resStatus.status === 200, 'GET /api/orders/:id/payment-status returns 200');
    assert(resStatus.data.paymentStatus === 'paid', 'Status endpoint returns paid status');
    assert(resStatus.data.totalAmount === 600.98, 'Status endpoint returns the calculated order total');

    // 2.8b Distance-based delivery fee + Restaurant GST (5%) + Delivery GST (5%) + Platform GST (18%)
    const resDistanceOrder = await request('/api/payments/create-order', {
      method: 'POST',
      body: JSON.stringify({
        items: [{ id: 'dish-dist', name: 'Biryani', price: 200, quantity: 1, restaurantId: 1 }],
        restaurantId: 1,
        deliveryLat: 13.01,
        deliveryLng: 77.6408, // ~3.5 km from restaurant #1 (12.9784, 77.6408) -> ₹33 delivery fee
        deliveryAddress: 'Banaswadi, Bengaluru',
        paymentMethod: 'cod'
      })
    });
    assert(resDistanceOrder.status === 201, 'Distance-based order returns 201');
    assert(resDistanceOrder.data.order.deliveryFee === 33, `Distance-based delivery fee is ₹33, got ₹${resDistanceOrder.data.order.deliveryFee}`);
    assert(resDistanceOrder.data.order.taxesAndCharges === 14.24, `GST (5% restaurant ₹10.00 + 18% platform ₹2.59 + 5% delivery ₹1.65) is ₹14.24, got ₹${resDistanceOrder.data.order.taxesAndCharges}`);
    assert(resDistanceOrder.data.order.totalAmount === 261.63, `Total with delivery fee & GST is ₹261.63, got ₹${resDistanceOrder.data.order.totalAmount}`);

    // 2.8c Authenticated user must have a mobile number in Profile before placing an order
    const profileSignup = await request('/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Mobile Required User',
        email: `mobile-req-${Date.now()}@example.com`
      })
    });
    assert(profileSignup.status === 201 && Boolean(profileSignup.data.token), 'Test user created for profile mobile test');
    const authToken = profileSignup.data.token;

    const resBlockedOrder = await request('/api/payments/create-order', {
      method: 'POST',
      headers: { Authorization: `Bearer ${authToken}` },
      body: JSON.stringify({
        items: [{ id: 'dish-m1', name: 'Masala Dosa', price: 150, quantity: 1 }],
        deliveryAddress: 'Indiranagar, Bengaluru',
        paymentMethod: 'cod'
      })
    });
    assert(resBlockedOrder.status === 400 && resBlockedOrder.data.requiresProfilePhone === true, 'Order blocked until mobile number is saved in Profile');

    const resSavePhone = await request('/api/auth/profile', {
      method: 'PUT',
      headers: { Authorization: `Bearer ${authToken}` },
      body: JSON.stringify({ phone: '9876543210' })
    });
    assert(resSavePhone.status === 200 && resSavePhone.data.user.phone === '9876543210', 'PUT /api/auth/profile saves mobile number');

    const resAllowedOrder = await request('/api/payments/create-order', {
      method: 'POST',
      headers: { Authorization: `Bearer ${authToken}` },
      body: JSON.stringify({
        items: [{ id: 'dish-m1', name: 'Masala Dosa', price: 150, quantity: 1 }],
        deliveryAddress: 'Indiranagar, Bengaluru',
        paymentMethod: 'cod'
      })
    });
    assert(resAllowedOrder.status === 201 && resAllowedOrder.data.order.customerPhone === '9876543210', 'Order succeeds using Profile mobile number');

    // 2.9 Cash on Delivery (COD) flow
    const resCod = await request('/api/payments/create-order', {
      method: 'POST',
      body: JSON.stringify({
        items: [{ id: 'dish-1', name: 'Burger', price: 150, quantity: 1 }],
        deliveryAddress: 'Koramangala, Bengaluru',
        paymentMethod: 'cod'
      })
    });
    assert(resCod.status === 201, 'COD order returns 201');
    assert(resCod.data.isCod === true, 'Response confirms isCod: true');
    assert(resCod.data.order.paymentStatus === 'pending', 'COD order payment status is pending');
    assert(resCod.data.order.status === 'confirmed', 'COD order status is confirmed');

    // 2.10 Webhook Signature & Event Reconciliation
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || 'oxroWebhookSecretKey2026';
    const webhookPayload = JSON.stringify({
      event: 'payment.captured',
      payload: {
        payment: {
          entity: {
            id: 'pay_webhook_reconcile_999',
            order_id: razorpayOrderId,
            amount: 59400,
            status: 'captured',
            method: 'upi'
          }
        }
      }
    });

    const webhookSig = crypto
      .createHmac('sha256', webhookSecret)
      .update(Buffer.from(webhookPayload))
      .digest('hex');

    const resWebhook = await request('/api/payments/webhook', {
      method: 'POST',
      headers: { 'x-razorpay-signature': webhookSig },
      body: webhookPayload
    });
    if (resWebhook.status !== 200) {
      console.log('resWebhook failure details:', resWebhook);
    }
    assert(resWebhook.status === 200, 'POST /api/payments/webhook accepts verified signature');

  } catch (error) {
    console.error('Test execution error:', error);
    failed++;
  } finally {
    if (server) {
      server.close();
    }
  }

  console.log('\n======================================================');
  console.log(`Results: ${passed} Passed, ${failed} Failed`);
  console.log('======================================================\n');

  setTimeout(() => {
    process.exit(failed > 0 ? 1 : 0);
  }, 100);
}

runTests();
