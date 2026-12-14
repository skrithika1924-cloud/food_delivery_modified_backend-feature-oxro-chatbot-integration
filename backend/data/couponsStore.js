import { initializeDocument, writeDocument } from './supabaseStore.js';

// Default initial coupons conforming to user specification:
// WELCOME50, OXRO100, SAVE20, FREEDEL
const DEFAULT_COUPONS = [
  {
    id: 'coupon-oxro50',
    code: 'OXRO50',
    title: '50% OFF up to ₹150',
    description: 'Get 50% OFF on your order. Maximum discount ₹150.',
    discountType: 'percentage',
    discountValue: 50,
    minOrderAmount: 199,
    maxDiscountAmount: 150,
    startDate: new Date('2026-01-01').toISOString(),
    expiryDate: new Date('2028-12-31').toISOString(),
    totalUsageLimit: 5000,
    perCustomerUsageLimit: 5,
    usedCount: 0,
    customerUsage: {},
    applicableRestaurants: [],
    firstOrderOnly: false,
    applicablePaymentMethods: ['all'],
    isActive: true,
    terms: [
      'Get 50% discount on orders above ₹199.',
      'Maximum savings capped at ₹150 per order.',
      'Usable across online and wallet payment modes.'
    ]
  },
  {
    id: 'coupon-welcome50',
    code: 'WELCOME50',
    title: '50% OFF up to ₹100',
    description: 'Get 50% OFF on your first order. Maximum discount ₹100.',
    discountType: 'percentage',
    discountValue: 50,
    minOrderAmount: 199,
    maxDiscountAmount: 100,
    startDate: new Date('2026-01-01').toISOString(),
    expiryDate: new Date('2028-12-31').toISOString(),
    totalUsageLimit: 10000,
    perCustomerUsageLimit: 1,
    usedCount: 142,
    customerUsage: {},
    applicableRestaurants: [], // empty = all restaurants
    firstOrderOnly: true,
    applicablePaymentMethods: ['all'],
    isActive: true,
    terms: [
      'Offer valid only on first order per user account.',
      'Minimum item subtotal of ₹199 required.',
      'Maximum discount capped at ₹100.',
      'Applicable on all partner restaurants across all cuisines.'
    ]
  },
  {
    id: 'coupon-oxro100',
    code: 'OXRO100',
    title: 'Flat ₹100 OFF',
    description: 'Get ₹100 OFF on orders above ₹499.',
    discountType: 'fixed',
    discountValue: 100,
    minOrderAmount: 499,
    maxDiscountAmount: 100,
    startDate: new Date('2026-01-01').toISOString(),
    expiryDate: new Date('2028-12-31').toISOString(),
    totalUsageLimit: 5000,
    perCustomerUsageLimit: 3,
    usedCount: 389,
    customerUsage: {},
    applicableRestaurants: [],
    firstOrderOnly: false,
    applicablePaymentMethods: ['all'],
    isActive: true,
    terms: [
      'Flat ₹100 discount applied on minimum order value of ₹499.',
      'Can be used up to 3 times per customer.',
      'Valid across all online payment modes and COD.'
    ]
  },  {
    id: 'coupon-save20',
    code: 'SAVE20',
    title: '20% OFF up to ₹75',
    description: 'Get 20% OFF on your order. Maximum discount ₹75.',
    discountType: 'percentage',
    discountValue: 20,
    minOrderAmount: 249,
    maxDiscountAmount: 75,
    startDate: new Date('2026-01-01').toISOString(),
    expiryDate: new Date('2028-12-31').toISOString(),
    totalUsageLimit: 8000,
    perCustomerUsageLimit: 5,
    usedCount: 512,
    customerUsage: {},
    applicableRestaurants: [],
    firstOrderOnly: false,
    applicablePaymentMethods: ['all'],
    isActive: true,
    terms: [
      'Get 20% discount on order above ₹249.',
      'Maximum savings capped at ₹75 per order.',
      'Usable up to 5 times per user.'
    ]
  },
  {
    id: 'coupon-freedel',
    code: 'FREEDEL',
    title: 'Free Delivery',
    description: 'Enjoy free delivery on eligible orders.',
    discountType: 'fixed',
    discountValue: 35, // standard delivery fee is ₹35
    minOrderAmount: 149,
    maxDiscountAmount: 35,
    startDate: new Date('2026-01-01').toISOString(),
    expiryDate: new Date('2028-12-31').toISOString(),
    totalUsageLimit: 12000,
    perCustomerUsageLimit: 10,
    usedCount: 780,
    customerUsage: {},
    applicableRestaurants: [],
    firstOrderOnly: false,
    applicablePaymentMethods: ['all'],
    isActive: true,
    terms: [
      'Waives delivery fee up to ₹35 on orders above ₹149.',
      'Unlimited validity across all express delivery zones.'
    ]
  }
];

let memoryCoupons = mergeWithDefaults([]);

function mergeWithDefaults(coupons) {
  const normalized = Array.isArray(coupons) ? coupons : [];
  const merged = new Map();

  [...normalized, ...DEFAULT_COUPONS].forEach((coupon) => {
    if (!coupon || !coupon.code) return;
    const code = String(coupon.code).trim().toUpperCase();
    if (!code) return;
    if (!merged.has(code)) {
      merged.set(code, { ...coupon, code });
    }
  });

  return [...merged.values()];
}

export async function initializeCouponStore() {
  const stored = await initializeDocument('coupons', DEFAULT_COUPONS);
  memoryCoupons = Array.isArray(stored) ? stored : [];
}

function saveData() { return writeDocument('coupons', memoryCoupons); }

export const couponStore = {
  // Get all active coupons (with optional restaurantId & user filter)
  async getAvailableCoupons(params = {}) {
    const now = new Date();
    const restaurantId = params.restaurantId;
    const userId = params.customerId || params.userId;

    return memoryCoupons.filter((c) => {
      if (!c.isActive) return false;
      if (c.startDate && new Date(c.startDate) > now) return false;
      if (c.expiryDate && new Date(c.expiryDate) < now) return false;
      if (c.totalUsageLimit && c.usedCount >= c.totalUsageLimit) return false;

      // Restaurant match
      if (
        restaurantId &&
        Array.isArray(c.applicableRestaurants) &&
        c.applicableRestaurants.length > 0 &&
        !c.applicableRestaurants.map(String).includes(String(restaurantId))
      ) {
        return false;
      }

      // Customer usage limit
      if (userId && c.customerUsage && c.perCustomerUsageLimit) {
        const usedByUser = c.customerUsage[userId] || 0;
        if (usedByUser >= c.perCustomerUsageLimit) return false;
      }

      return true;
    });
  },

  // Get all coupons for Admin management
  async getAllCoupons() {
    return memoryCoupons;
  },

  async getAllCouponsForAdmin() {
    return memoryCoupons;
  },

  // Find by coupon code
  async findByCode(rawCode) {
    const clean = (rawCode || '').trim().toUpperCase();
    return memoryCoupons.find((c) => c.code === clean) || null;
  },

  // Find by ID
  async findById(id) {
    return memoryCoupons.find((c) => c.id === id) || null;
  },

  // Validate coupon applicability
  async validateCoupon(params = {}) {
    const rawCode = params.code;
    const cleanCode = (rawCode || '').trim().toUpperCase();
    if (!cleanCode) {
      return { valid: false, isValid: false, message: 'Please enter a coupon code.' };
    }

    const coupon = memoryCoupons.find((c) => c.code === cleanCode);
    if (!coupon) {
      return { valid: false, isValid: false, message: `Coupon code '${cleanCode}' is invalid.` };
    }

    if (!coupon.isActive) {
      return { valid: false, isValid: false, message: `Coupon '${cleanCode}' is currently deactivated.` };
    }

    const now = new Date();
    if (coupon.startDate && new Date(coupon.startDate) > now) {
      return { valid: false, isValid: false, message: `Coupon '${cleanCode}' is not active yet.` };
    }

    if (coupon.expiryDate && new Date(coupon.expiryDate) < now) {
      return { valid: false, isValid: false, message: `Coupon expired.` };
    }

    if (coupon.totalUsageLimit && coupon.usedCount >= coupon.totalUsageLimit) {
      return { valid: false, isValid: false, message: 'Coupon usage limit reached.' };
    }

    const userOrderCount = Number(params.userOrderCount) || 0;
    if (coupon.firstOrderOnly && userOrderCount > 0) {
      return { valid: false, isValid: false, message: 'This coupon is valid only on your first order.' };
    }

    const userId = params.customerId || params.userId;
    if (userId && coupon.customerUsage && coupon.perCustomerUsageLimit) {
      const timesUsed = coupon.customerUsage[userId] || 0;
      if (timesUsed >= coupon.perCustomerUsageLimit) {
        return { valid: false, isValid: false, message: 'Coupon already used. Usage limit reached for this account.' };
      }
    }

    const restaurantId = params.restaurantId;
    if (
      restaurantId &&
      Array.isArray(coupon.applicableRestaurants) &&
      coupon.applicableRestaurants.length > 0 &&
      !coupon.applicableRestaurants.map(String).includes(String(restaurantId))
    ) {
      return { valid: false, isValid: false, message: 'Coupon not applicable to this restaurant.' };
    }

    const rawSubtotal = params.subtotal !== undefined ? params.subtotal : params.orderSubtotal;
    const numSubtotal = Number(rawSubtotal) || 0;
    if (coupon.minOrderAmount && numSubtotal < coupon.minOrderAmount) {
      const diff = coupon.minOrderAmount - numSubtotal;
      return {
        valid: false,
        isValid: false,
        message: `Minimum order amount not reached. Add ₹${diff.toFixed(0)} more to unlock '${coupon.code}'.`,
        minOrderAmount: coupon.minOrderAmount,
        diff
      };
    }

    const paymentMethod = params.paymentMethod || 'all';
    if (
      paymentMethod &&
      paymentMethod !== 'all' &&
      Array.isArray(coupon.applicablePaymentMethods) &&
      coupon.applicablePaymentMethods.length > 0 &&
      !coupon.applicablePaymentMethods.includes('all') &&
      !coupon.applicablePaymentMethods.includes(paymentMethod)
    ) {
      return {
        valid: false,
        isValid: false,
        message: `Coupon is valid only for ${coupon.applicablePaymentMethods.join(', ')} payment.`
      };
    }

    // Calculate discount
    let calculatedDiscount = 0;
    if (coupon.discountType === 'percentage') {
      calculatedDiscount = Math.round((numSubtotal * coupon.discountValue) / 100);
      if (coupon.maxDiscountAmount && coupon.maxDiscountAmount > 0) {
        calculatedDiscount = Math.min(calculatedDiscount, coupon.maxDiscountAmount);
      }
    } else {
      calculatedDiscount = Math.min(coupon.discountValue, numSubtotal);
    }

    const finalSubtotal = Math.max(0, numSubtotal - calculatedDiscount);

    return {
      valid: true,
      isValid: true,
      coupon: {
        id: coupon.id,
        code: coupon.code,
        title: coupon.title,
        description: coupon.description,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
        minOrderAmount: coupon.minOrderAmount,
        maxDiscountAmount: coupon.maxDiscountAmount,
        terms: coupon.terms || [],
        calculatedDiscount
      },
      discountAmount: calculatedDiscount,
      finalSubtotal,
      message: `🎉 Coupon '${coupon.code}' applied! You save ₹${calculatedDiscount}.`
    };
  },

  // Record safe usage on order completion
  async recordUsage(code, userId = 'guest') {
    const clean = (code || '').trim().toUpperCase();
    const coupon = memoryCoupons.find((c) => c.code === clean);
    if (!coupon) return null;

    coupon.usedCount = (coupon.usedCount || 0) + 1;
    if (!coupon.customerUsage) coupon.customerUsage = {};
    if (userId) {
      coupon.customerUsage[userId] = (coupon.customerUsage[userId] || 0) + 1;
    }

    await saveData();
    return coupon;
  },

  // Admin: Create new coupon
  async createCoupon(couponData) {
    const cleanCode = (couponData.code || '').trim().toUpperCase();
    if (!cleanCode) throw new Error('Coupon code is required.');

    const exists = memoryCoupons.some((c) => c.code === cleanCode);
    if (exists) throw new Error(`Coupon with code '${cleanCode}' already exists.`);

    const newCoupon = {
      id: `coupon-${Date.now()}`,
      code: cleanCode,
      title: couponData.title || `${couponData.discountValue}${couponData.discountType === 'percentage' ? '% OFF' : '₹ OFF'}`,
      description: couponData.description || `Special discount offer with ${cleanCode}`,
      discountType: couponData.discountType === 'fixed' ? 'fixed' : 'percentage',
      discountValue: Math.max(1, Number(couponData.discountValue) || 10),
      minOrderAmount: Math.max(0, Number(couponData.minOrderAmount) || 0),
      maxDiscountAmount: couponData.maxDiscountAmount ? Math.max(0, Number(couponData.maxDiscountAmount)) : null,
      startDate: couponData.startDate ? new Date(couponData.startDate).toISOString() : new Date().toISOString(),
      expiryDate: couponData.expiryDate ? new Date(couponData.expiryDate).toISOString() : new Date(Date.now() + 365 * 24 * 3600 * 1000).toISOString(),
      totalUsageLimit: couponData.totalUsageLimit ? Number(couponData.totalUsageLimit) : null,
      perCustomerUsageLimit: Math.max(1, Number(couponData.perCustomerUsageLimit) || 1),
      usedCount: 0,
      customerUsage: {},
      applicableRestaurants: Array.isArray(couponData.applicableRestaurants) ? couponData.applicableRestaurants : [],
      firstOrderOnly: Boolean(couponData.firstOrderOnly),
      applicablePaymentMethods: Array.isArray(couponData.applicablePaymentMethods) && couponData.applicablePaymentMethods.length > 0
        ? couponData.applicablePaymentMethods
        : ['all'],
      isActive: couponData.isActive !== false,
      terms: Array.isArray(couponData.terms) && couponData.terms.length > 0 ? couponData.terms : [
        `Valid on minimum order of ₹${couponData.minOrderAmount || 0}.`,
        'Cannot be combined with other promotional coupons.'
      ]
    };

    memoryCoupons.unshift(newCoupon);
    await saveData();
    return newCoupon;
  },

  // Admin: Update coupon
  async updateCoupon(id, updates) {
    const idx = memoryCoupons.findIndex((c) => c.id === id || c.code === id.toUpperCase());
    if (idx === -1) throw new Error('Coupon not found.');

    const existing = memoryCoupons[idx];

    // If changing code, verify uniqueness
    if (updates.code) {
      const clean = updates.code.trim().toUpperCase();
      const codeTaken = memoryCoupons.some((c, i) => c.code === clean && i !== idx);
      if (codeTaken) throw new Error(`Coupon code '${clean}' is already in use.`);
      existing.code = clean;
    }

    if (updates.title !== undefined) existing.title = updates.title;
    if (updates.description !== undefined) existing.description = updates.description;
    if (updates.discountType !== undefined) existing.discountType = updates.discountType;
    if (updates.discountValue !== undefined) existing.discountValue = Number(updates.discountValue);
    if (updates.minOrderAmount !== undefined) existing.minOrderAmount = Number(updates.minOrderAmount);
    if (updates.maxDiscountAmount !== undefined) {
      existing.maxDiscountAmount = updates.maxDiscountAmount ? Number(updates.maxDiscountAmount) : null;
    }
    if (updates.startDate !== undefined) existing.startDate = new Date(updates.startDate).toISOString();
    if (updates.expiryDate !== undefined) existing.expiryDate = new Date(updates.expiryDate).toISOString();
    if (updates.totalUsageLimit !== undefined) {
      existing.totalUsageLimit = updates.totalUsageLimit ? Number(updates.totalUsageLimit) : null;
    }
    if (updates.perCustomerUsageLimit !== undefined) {
      existing.perCustomerUsageLimit = Number(updates.perCustomerUsageLimit);
    }
    if (updates.applicableRestaurants !== undefined) {
      existing.applicableRestaurants = Array.isArray(updates.applicableRestaurants) ? updates.applicableRestaurants : [];
    }
    if (updates.firstOrderOnly !== undefined) existing.firstOrderOnly = Boolean(updates.firstOrderOnly);
    if (updates.applicablePaymentMethods !== undefined) {
      existing.applicablePaymentMethods = Array.isArray(updates.applicablePaymentMethods) ? updates.applicablePaymentMethods : ['all'];
    }
    if (updates.isActive !== undefined) existing.isActive = Boolean(updates.isActive);
    if (updates.terms !== undefined) existing.terms = Array.isArray(updates.terms) ? updates.terms : [];

    memoryCoupons[idx] = existing;
    await saveData();
    return existing;
  },

  // Admin: Delete/Deactivate
  async deleteCoupon(id) {
    const idx = memoryCoupons.findIndex((c) => c.id === id || c.code === id.toUpperCase());
    if (idx === -1) throw new Error('Coupon not found.');

    const deleted = memoryCoupons.splice(idx, 1)[0];
    await saveData();
    return deleted;
  }
};

export default couponStore;
