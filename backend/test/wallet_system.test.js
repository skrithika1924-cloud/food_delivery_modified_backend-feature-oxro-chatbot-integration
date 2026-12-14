import crypto from 'crypto';
import { walletStore, initializeWalletStore } from '../data/walletStore.js';
import { ordersStore, initializeOrdersStore } from '../data/ordersStore.js';
import dotenv from 'dotenv';
dotenv.config();

const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET || 'oxroDemoSecretKey2026Secure';

function generateValidSignature(orderId, paymentId, secret = RAZORPAY_KEY_SECRET) {
  return crypto
    .createHmac('sha256', secret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');
}

async function runTests() {
  process.env.NODE_ENV = 'test';
  await Promise.all([initializeWalletStore(), initializeOrdersStore()]);
  console.log('====================================================');
  console.log('🧪 RUNNING OXRO DIGITAL WALLET SYSTEM TEST SUITE');
  console.log('====================================================\n');

  let passed = 0;
  let failed = 0;

  async function test(name, fn) {
    try {
      await fn();
      console.log(`✅ [PASS] ${name}`);
      passed++;
    } catch (err) {
      console.error(`❌ [FAIL] ${name}`);
      console.error(`   Error: ${err.message}`);
      failed++;
    }
  }

  const TEST_USER = `test-user-${Date.now()}`;

  // 1. Initial Balance Check
  await test('1. Initialize new customer wallet with 0 balance', async () => {
    const wallet = walletStore.getWallet(TEST_USER, 'Test User');
    if (wallet.balance !== 0) throw new Error(`Expected balance 0, got ${wallet.balance}`);
    if (wallet.currency !== 'INR') throw new Error('Currency should be INR');
  });

  // 2. Validate Top-up Min/Max Limits
  await test('2. Reject top-up below minimum limit (₹10)', async () => {
    try {
      await walletStore.createTopUpOrder({
        userId: TEST_USER,
        amountInRupees: 5
      });
      throw new Error('Should have rejected ₹5 topup');
    } catch (err) {
      if (!err.message.includes('Minimum wallet top-up')) throw err;
    }
  });

  await test('3. Reject top-up above maximum limit (₹20,000)', async () => {
    try {
      await walletStore.createTopUpOrder({
        userId: TEST_USER,
        amountInRupees: 25000
      });
      throw new Error('Should have rejected ₹25,000 topup');
    } catch (err) {
      if (!err.message.includes('Maximum top-up limit')) throw err;
    }
  });

  // 4. Create Top-up Order
  let topUpOrder;
  await test('4. Create valid top-up order for ₹500', async () => {
    topUpOrder = await walletStore.createTopUpOrder({
      userId: TEST_USER,
      amountInRupees: 500,
      customerEmail: 'test@oxro.com'
    });
    if (!topUpOrder.razorpayOrderId) throw new Error('Missing Razorpay order ID');
    if (topUpOrder.amount !== 500) throw new Error('Amount mismatch');
  });

  // 5. Reject Invalid Signature Verification
  await test('5. Reject top-up verification with forged/invalid signature', async () => {
    try {
      await walletStore.verifyTopUp({
        userId: TEST_USER,
        razorpayOrderId: topUpOrder.razorpayOrderId,
        razorpayPaymentId: 'pay_fraud_123',
        razorpaySignature: 'invalid_sha256_sig'
      });
      throw new Error('Should have rejected forged signature');
    } catch (err) {
      if (!err.message.includes('Invalid transaction signature')) throw err;
    }
  });

  // 6. Verify Top-up with Valid Cryptographic Signature
  const testPaymentId = `pay_test_${Date.now()}`;
  const validSignature = generateValidSignature(topUpOrder.razorpayOrderId, testPaymentId);

  await test('6. Cryptographically verify top-up and credit wallet atomically', async () => {
    const result = await walletStore.verifyTopUp({
      userId: TEST_USER,
      razorpayOrderId: topUpOrder.razorpayOrderId,
      razorpayPaymentId: testPaymentId,
      razorpaySignature: validSignature
    });
    if (!result.success) throw new Error('Top-up verification failed');
    if (result.wallet.balance !== 500) throw new Error(`Expected balance 500, got ${result.wallet.balance}`);
    if (result.wallet.totalAdded !== 500) throw new Error(`Expected totalAdded 500, got ${result.wallet.totalAdded}`);
  });

  // 7. Idempotency on Duplicate Payment Callback
  await test('7. Prevent duplicate wallet credit on repeated callback (Idempotency)', async () => {
    const duplicateResult = await walletStore.verifyTopUp({
      userId: TEST_USER,
      razorpayOrderId: topUpOrder.razorpayOrderId,
      razorpayPaymentId: testPaymentId,
      razorpaySignature: validSignature
    });
    if (!duplicateResult.alreadyProcessed) throw new Error('Should flag alreadyProcessed');
    const wallet = walletStore.getWallet(TEST_USER);
    if (wallet.balance !== 500) throw new Error(`Balance changed on duplicate call! Expected 500, got ${wallet.balance}`);
  });

  // 8. Reject Overdraft / Insufficient Balance
  await test('8. Reject checkout deduction when amount exceeds available balance', async () => {
    try {
      await walletStore.applyToOrder({
        userId: TEST_USER,
        orderId: 'OXRO-OVERDRAFT',
        amountInRupees: 650
      });
      throw new Error('Should have thrown Insufficient balance');
    } catch (err) {
      if (!err.message.includes('Insufficient wallet balance')) throw err;
    }
  });

  // 9. Atomic Wallet Deduction for Order Payment
  const orderId = `OXRO-TEST-${Date.now()}`;
  await test('9. Atomically deduct wallet funds for order payment', async () => {
    const debitResult = await walletStore.applyToOrder({
      userId: TEST_USER,
      orderId,
      amountInRupees: 200,
      notes: 'Paid for Pizza & Garlic Bread'
    });
    if (!debitResult.success) throw new Error('Debit failed');
    if (debitResult.wallet.balance !== 300) throw new Error(`Expected balance 300, got ${debitResult.wallet.balance}`);
    if (debitResult.wallet.totalSpent !== 200) throw new Error(`Expected totalSpent 200, got ${debitResult.wallet.totalSpent}`);
  });

  // 10. Promotional Cashback Credit
  await test('10. Credit promotional cashback on completed eligible order', async () => {
    const cbResult = await walletStore.creditCashback({
      userId: TEST_USER,
      orderId,
      orderAmountInRupees: 200,
      percentage: 10 // ₹20 cashback
    });
    if (!cbResult.success) throw new Error('Cashback failed');
    if (cbResult.wallet.balance !== 320) throw new Error(`Expected balance 320, got ${cbResult.wallet.balance}`);
    if (cbResult.wallet.totalCashback !== 20) throw new Error(`Expected totalCashback 20, got ${cbResult.wallet.totalCashback}`);
  });

  // 11. Prevent Duplicate Cashback on same Order
  await test('11. Prevent duplicate cashback credits for the same order', async () => {
    const duplicateCb = await walletStore.creditCashback({
      userId: TEST_USER,
      orderId,
      orderAmountInRupees: 200,
      percentage: 10
    });
    if (!duplicateCb.alreadyProcessed) throw new Error('Should be marked alreadyProcessed');
    const wallet = walletStore.getWallet(TEST_USER);
    if (wallet.balance !== 320) throw new Error(`Balance changed on duplicate cashback! Got ${wallet.balance}`);
  });

  // 12. Refund Processing
  await test('12. Process authorized refund back to customer wallet', async () => {
    const refResult = await walletStore.processRefund({
      userId: TEST_USER,
      orderId,
      refundAmountInRupees: 200,
      reason: 'Restaurant out of stock'
    });
    if (!refResult.success) throw new Error('Refund failed');
    if (refResult.wallet.balance !== 520) throw new Error(`Expected balance 520, got ${refResult.wallet.balance}`);
  });

  // 13. Prevent Duplicate Refund
  await test('13. Prevent duplicate refunds for the same order', async () => {
    const dupRef = await walletStore.processRefund({
      userId: TEST_USER,
      orderId,
      refundAmountInRupees: 200,
      reason: 'Duplicate request test'
    });
    if (!dupRef.alreadyProcessed) throw new Error('Should be marked alreadyProcessed');
    const wallet = walletStore.getWallet(TEST_USER);
    if (wallet.balance !== 520) throw new Error(`Balance altered on duplicate refund! Got ${wallet.balance}`);
  });

  // 14. Transaction History Filtering & Pagination
  await test('14. Retrieve paginated, filtered transaction history', async () => {
    const all = walletStore.getTransactions({ userId: TEST_USER, type: 'all' });
    if (all.transactions.length < 4) throw new Error(`Expected >= 4 transactions, got ${all.transactions.length}`);

    const topups = walletStore.getTransactions({ userId: TEST_USER, type: 'TOPUP' });
    if (topups.transactions.length !== 1) throw new Error(`Expected 1 topup, got ${topups.transactions.length}`);

    const refunds = walletStore.getTransactions({ userId: TEST_USER, type: 'REFUND' });
    if (refunds.transactions.length !== 1) throw new Error(`Expected 1 refund, got ${refunds.transactions.length}`);
  });

  // 15. Admin Balance Adjustment with Mandatory Reason
  await test('15. Perform authorized admin adjustment with mandatory reason', async () => {
    const adj = await walletStore.adminAdjust({
      userId: TEST_USER,
      amountInRupees: 50,
      direction: 'credit',
      reason: 'Customer goodwill compensation for delivery delay',
      adminId: 'admin-support-01'
    });
    if (!adj.success) throw new Error('Adjustment failed');
    if (adj.wallet.balance !== 570) throw new Error(`Expected balance 570, got ${adj.wallet.balance}`);
  });

  // 16. Concurrency Protection
  await test('16. Concurrency mutex protects against race conditions in simultaneous debits', async () => {
    // User currently has ₹570. Let's fire two simultaneous ₹400 debits. Exactly one should succeed, one should fail!
    const results = await Promise.allSettled([
      walletStore.applyToOrder({
        userId: TEST_USER,
        orderId: `RACE-1-${Date.now()}`,
        amountInRupees: 400
      }),
      walletStore.applyToOrder({
        userId: TEST_USER,
        orderId: `RACE-2-${Date.now()}`,
        amountInRupees: 400
      })
    ]);

    const succeeded = results.filter((r) => r.status === 'fulfilled');
    const rejected = results.filter((r) => r.status === 'rejected');

    if (succeeded.length !== 1 || rejected.length !== 1) {
      throw new Error(`Expected exactly 1 success and 1 rejection, got ${succeeded.length} successes and ${rejected.length} rejections!`);
    }

    const finalWallet = walletStore.getWallet(TEST_USER);
    if (finalWallet.balance !== 170) {
      throw new Error(`Expected final balance 170 (570 - 400), got ${finalWallet.balance}`);
    }
  });

  console.log('\n====================================================');
  console.log(`🎉 TEST SUMMARY: ${passed} PASSED, ${failed} FAILED`);
  console.log('====================================================');

  if (failed > 0) {
    process.exit(1);
  }
}

runTests();
