import Razorpay from 'razorpay';
import crypto from 'crypto';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const RAZORPAY_KEY_ID = process.env.RAZORPAY_KEY_ID || 'rzp_test_5173oxroFoodDemo';
const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET || 'oxroDemoSecretKey2026Secure';
const RAZORPAY_WEBHOOK_SECRET = process.env.RAZORPAY_WEBHOOK_SECRET || 'oxroWebhookSecretKey2026';

const isLiveConfigured = Boolean(
  RAZORPAY_KEY_ID &&
  RAZORPAY_KEY_SECRET &&
  !RAZORPAY_KEY_ID.includes('your_razorpay_key_id') &&
  !RAZORPAY_KEY_SECRET.includes('your_razorpay_key_secret') &&
  !RAZORPAY_KEY_ID.includes('oxroFoodDemo') &&
  process.env.NODE_ENV !== 'test'
);

// Initialize Razorpay SDK instance
export const razorpayInstance = isLiveConfigured
  ? new Razorpay({
      key_id: RAZORPAY_KEY_ID,
      key_secret: RAZORPAY_KEY_SECRET
    })
  : null;

export const razorpayConfig = {
  keyId: RAZORPAY_KEY_ID,
  isLiveConfigured
};

/**
 * Create a new payment order using Razorpay SDK
 * @param {Object} params
 * @param {number} params.amountInPaise - Amount in Indian Paise (₹100 = 10000 paise)
 * @param {string} params.currency - Currency code (e.g., 'INR')
 * @param {string} params.receipt - Internal receipt / order ID
 * @param {Object} params.notes - Metadata / notes
 */
export async function createRazorpayOrder({ amountInPaise, currency = 'INR', receipt, notes = {} }) {
  if (isLiveConfigured && razorpayInstance) {
    try {
      // Sanitize notes to comply with Razorpay constraints (max 15 pairs, key <= 30, val <= 256)
      const safeNotes = {};
      Object.entries(notes || {}).slice(0, 15).forEach(([k, v]) => {
        const key = String(k).slice(0, 30);
        const val = typeof v === 'string' ? v.slice(0, 250) : String(v).slice(0, 250);
        safeNotes[key] = val;
      });

      const order = await razorpayInstance.orders.create({
        amount: Math.round(amountInPaise),
        currency,
        receipt: String(receipt).slice(0, 40),
        notes: safeNotes,
        payment_capture: 1 // Auto-capture payment
      });
      return {
        id: order.id,
        amount: order.amount,
        currency: order.currency,
        receipt: order.receipt,
        isSimulated: false
      };
    } catch (error) {
      console.warn('[Razorpay Service] Razorpay API call failed or unavailable:', error?.message || error?.error?.description || error);
      // Gracefully fall back to development simulation mode so checkout flow is never blocked
      const simulatedOrderId = `order_${crypto.randomBytes(8).toString('hex')}`;
      return {
        id: simulatedOrderId,
        amount: Math.round(amountInPaise),
        currency,
        receipt,
        isSimulated: true
      };
    }
  }

  // Developer fallback simulation when real Razorpay test credentials are not yet pasted in .env
  console.log(`[Razorpay Service - Test Mode] Creating mock Razorpay order for receipt: ${receipt}, amount: ₹${(amountInPaise / 100).toFixed(2)}`);
  const simulatedOrderId = `order_${crypto.randomBytes(8).toString('hex')}`;
  return {
    id: simulatedOrderId,
    amount: Math.round(amountInPaise),
    currency,
    receipt,
    isSimulated: true
  };
}

/**
 * Verify payment signature using HMAC SHA-256
 * @param {Object} params
 * @param {string} params.razorpayOrderId
 * @param {string} params.razorpayPaymentId
 * @param {string} params.razorpaySignature
 */
export function verifyPaymentSignature({ razorpayOrderId, razorpayPaymentId, razorpaySignature, secret }) {
  if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
    return false;
  }

  try {
    const keySecret = secret || process.env.RAZORPAY_KEY_SECRET || RAZORPAY_KEY_SECRET;
    const payload = `${razorpayOrderId}|${razorpayPaymentId}`;
    const generatedSignature = crypto
      .createHmac('sha256', keySecret)
      .update(payload)
      .digest('hex');

    if (razorpaySignature === generatedSignature) {
      return true;
    }

    const genBuf = Buffer.from(generatedSignature, 'utf-8');
    const sigBuf = Buffer.from(razorpaySignature, 'utf-8');

    if (genBuf.length === sigBuf.length) {
      try {
        return crypto.timingSafeEqual(genBuf, sigBuf);
      } catch (timingError) {
        return false;
      }
    }

    return false;
  } catch (error) {
    console.error('Signature verification error:', error);
    return false;
  }
}

/**
 * Verify webhook signature using raw body Buffer
 * @param {Object} params
 * @param {Buffer|string} params.rawBody
 * @param {string} params.signature
 * @param {string} [params.secret]
 */
export function verifyWebhookSignature({ rawBody, signature, secret }) {
  if (!rawBody || !signature) {
    return false;
  }

  try {
    const webhookSecret = secret || process.env.RAZORPAY_WEBHOOK_SECRET || RAZORPAY_WEBHOOK_SECRET;
    const bodyPayload = Buffer.isBuffer(rawBody) ? rawBody : Buffer.from(String(rawBody), 'utf-8');
    const expectedSignature = crypto
      .createHmac('sha256', webhookSecret)
      .update(bodyPayload)
      .digest('hex');

    const expectedBuf = Buffer.from(expectedSignature, 'utf-8');
    const sigBuf = Buffer.from(signature, 'utf-8');

    if (expectedBuf.length !== sigBuf.length) {
      return false;
    }

    return crypto.timingSafeEqual(expectedBuf, sigBuf);
  } catch (error) {
    console.error('Webhook signature verification error:', error);
    return false;
  }
}

export default {
  razorpayInstance,
  razorpayConfig,
  createRazorpayOrder,
  verifyPaymentSignature,
  verifyWebhookSignature
};
