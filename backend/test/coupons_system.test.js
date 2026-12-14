import couponStore, { initializeCouponStore } from '../data/couponsStore.js';
import dotenv from 'dotenv';
dotenv.config();

async function runTests() {
  process.env.NODE_ENV = 'test';
  await initializeCouponStore();
  console.log('====================================================');
  console.log('🧪 RUNNING OXRO CUSTOMER COUPONS & OFFERS TEST SUITE');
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

  // 1. Available coupons query
  await test('1. Retrieve available default coupons', async () => {
    const available = await couponStore.getAvailableCoupons({ subtotal: 300 });
    if (!Array.isArray(available) || available.length === 0) {
      throw new Error('Expected at least one available coupon.');
    }
    const codes = available.map((c) => c.code);
    if (!codes.includes('WELCOME50') && !codes.includes('SAVE20')) {
      throw new Error(`Missing standard coupons. Found: ${codes.join(', ')}`);
    }
  });

  // 2. Validate WELCOME50 with min order check
  await test('2. Reject WELCOME50 when order subtotal is below ₹199', async () => {
    const result = await couponStore.validateCoupon({
      code: 'WELCOME50',
      customerId: TEST_USER,
      subtotal: 150
    });
    if (result.valid) {
      throw new Error('WELCOME50 should have failed for ₹150 subtotal (min order ₹199 required).');
    }
  });

  // 3. Validate WELCOME50 50% discount with cap
  await test('3. Apply WELCOME50 and cap maximum discount at ₹100', async () => {
    const result = await couponStore.validateCoupon({
      code: 'WELCOME50',
      customerId: TEST_USER,
      subtotal: 350
    });
    if (!result.valid) {
      throw new Error(`WELCOME50 validation failed: ${result.message}`);
    }
    // 50% of 350 is 175, capped at ₹100
    if (result.discountAmount !== 100) {
      throw new Error(`Expected discount of 100, got ${result.discountAmount}`);
    }
  });

  // 4. Validate OXRO100 flat discount
  await test('4. Apply OXRO100 flat ₹100 off on order above ₹499', async () => {
    const result = await couponStore.validateCoupon({
      code: 'OXRO100',
      customerId: TEST_USER,
      subtotal: 550
    });
    if (!result.valid) {
      throw new Error(`OXRO100 failed: ${result.message}`);
    }
    if (result.discountAmount !== 100) {
      throw new Error(`Expected flat discount 100, got ${result.discountAmount}`);
    }
  });

  // 5. Validate SAVE20 20% discount
  await test('5. Apply SAVE20 20% discount capped at ₹75', async () => {
    const result = await couponStore.validateCoupon({
      code: 'SAVE20',
      customerId: TEST_USER,
      subtotal: 300
    });
    if (!result.valid) {
      throw new Error(`SAVE20 failed: ${result.message}`);
    }
    // 20% of 300 is 60
    if (result.discountAmount !== 60) {
      throw new Error(`Expected discount of 60, got ${result.discountAmount}`);
    }
  });

  // 6. Record coupon usage and enforce per-customer usage limit
  await test('6. Record usage and enforce per-customer usage limits', async () => {
    const singleUseCouponCode = `ONEUSE-${Date.now()}`;
    await couponStore.createCoupon({
      code: singleUseCouponCode,
      title: 'Single Use Offer',
      description: 'Single use test coupon',
      discountType: 'fixed',
      discountValue: 50,
      minOrderAmount: 100,
      perCustomerUsageLimit: 1,
      firstOrderOnly: false
    });

    // First use must be valid
    const firstCheck = await couponStore.validateCoupon({
      code: singleUseCouponCode,
      customerId: TEST_USER,
      subtotal: 200
    });
    if (!firstCheck.valid) {
      throw new Error(`First use should be valid: ${firstCheck.message}`);
    }

    // Record usage
    await couponStore.recordUsage(singleUseCouponCode, TEST_USER);

    // Second use must fail
    const secondCheck = await couponStore.validateCoupon({
      code: singleUseCouponCode,
      customerId: TEST_USER,
      subtotal: 200
    });
    if (secondCheck.valid) {
      throw new Error('Second application should have been rejected due to usage limit reached.');
    }
  });

  // 7. Expired coupon validation
  await test('7. Reject expired coupons automatically', async () => {
    const expiredCode = `EXP-${Date.now()}`;
    await couponStore.createCoupon({
      code: expiredCode,
      title: 'Expired Promo',
      description: 'Expired test',
      discountType: 'fixed',
      discountValue: 40,
      minOrderAmount: 50,
      expiryDate: new Date('2020-01-01').toISOString()
    });

    const check = await couponStore.validateCoupon({
      code: expiredCode,
      customerId: TEST_USER,
      subtotal: 200
    });

    if (check.valid) {
      throw new Error('Expired coupon should not validate.');
    }
  });

  // 8. Restaurant restriction check
  await test('8. Enforce restaurant restriction rules', async () => {
    const restrictedCode = `RESTRICT-${Date.now()}`;
    await couponStore.createCoupon({
      code: restrictedCode,
      title: 'Restaurant Only Promo',
      description: 'Applicable to specific outlet only',
      discountType: 'fixed',
      discountValue: 30,
      minOrderAmount: 50,
      applicableRestaurants: ['res-burger-barn-exclusive']
    });

    // Check with wrong restaurant
    const wrongRes = await couponStore.validateCoupon({
      code: restrictedCode,
      customerId: TEST_USER,
      subtotal: 200,
      restaurantId: 'res-other-pizza'
    });
    if (wrongRes.valid) {
      throw new Error('Should reject coupon when applied to ineligible restaurant.');
    }

    // Check with correct restaurant
    const correctRes = await couponStore.validateCoupon({
      code: restrictedCode,
      customerId: TEST_USER,
      subtotal: 200,
      restaurantId: 'res-burger-barn-exclusive'
    });
    if (!correctRes.valid) {
      throw new Error(`Should accept coupon on eligible restaurant: ${correctRes.message}`);
    }
  });

  // 9. Admin Update and Deactivate
  await test('9. Admin update and deactivation toggling', async () => {
    const testAdminCode = `ADMIN-${Date.now()}`;
    const created = await couponStore.createCoupon({
      code: testAdminCode,
      title: 'Admin Test',
      discountType: 'fixed',
      discountValue: 50,
      minOrderAmount: 100
    });

    // Deactivate
    await couponStore.updateCoupon(created.id, { isActive: false });

    const validateDeactivated = await couponStore.validateCoupon({
      code: testAdminCode,
      customerId: TEST_USER,
      subtotal: 200
    });

    if (validateDeactivated.valid) {
      throw new Error('Deactivated coupon should not be applicable.');
    }

    // Delete
    await couponStore.deleteCoupon(created.id);
  });

  console.log('\n====================================================');
  console.log(`🏁 TEST RUN FINISHED: ${passed} Passed, ${failed} Failed`);
  console.log('====================================================\n');

  if (failed > 0) {
    process.exit(1);
  }
}

runTests();
