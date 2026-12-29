/**
 * OXRO Food Delivery - Coupon & Offers Client Service
 * Interacts with backend /api/coupons and /api/admin/coupons
 */

import { getStoredToken, getStoredUser } from './authService';
import { API_BASE_URL } from './apiConfig';

const API_BASE = `${API_BASE_URL}/coupons`;
const ADMIN_API_BASE = `${API_BASE_URL}/admin/coupons`;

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
  }
  return headers;
}

export const couponService = {
  /**
   * Fetch all active coupons available for a restaurant and/or customer
   */
  async getAvailableCoupons(params = {}) {
    const { restaurantId, subtotal, paymentMethod } = params;
    const user = getStoredUser();
    const query = new URLSearchParams();

    if (restaurantId) query.append('restaurantId', restaurantId);
    if (subtotal !== undefined) query.append('subtotal', subtotal);
    if (paymentMethod) query.append('paymentMethod', paymentMethod);
    if (user?.id) query.append('customerId', user.id);

    try {
      const res = await fetch(`${API_BASE}/available?${query.toString()}`, {
        headers: getAuthHeaders()
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to fetch coupons');
      return data.coupons || [];
    } catch (err) {
      console.warn('API error fetching coupons, using local fallback:', err.message);
      return [
        {
          id: 'coupon-welcome50',
          code: 'WELCOME50',
          title: '50% OFF up to ₹100',
          description: 'Get 50% OFF on your first order. Maximum discount ₹100.',
          discountType: 'percentage',
          discountValue: 50,
          minOrderAmount: 199,
          maxDiscountAmount: 100,
          firstOrderOnly: true,
          terms: ['Offer valid on first order.', 'Min order ₹199.', 'Max discount ₹100.']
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
          firstOrderOnly: false,
          terms: ['Flat ₹100 discount on min ₹499.', 'Valid across all payment modes.']
        },
        {
          id: 'coupon-save20',
          code: 'SAVE20',
          title: '20% OFF up to ₹75',
          description: 'Get 20% OFF on your order. Maximum discount ₹75.',
          discountType: 'percentage',
          discountValue: 20,
          minOrderAmount: 249,
          maxDiscountAmount: 75,
          firstOrderOnly: false,
          terms: ['20% off above ₹249.', 'Max discount ₹75.']
        },
        {
          id: 'coupon-freedel',
          code: 'FREEDEL',
          title: 'Free Delivery',
          description: 'Enjoy free delivery on eligible orders.',
          discountType: 'fixed',
          discountValue: 35,
          minOrderAmount: 149,
          maxDiscountAmount: 35,
          firstOrderOnly: false,
          terms: ['Free delivery on orders above ₹149.']
        }
      ];
    }
  },

  /**
   * Validate coupon code against current cart subtotal and parameters
   */
  async validateCoupon({ code, subtotal, restaurantId, paymentMethod }) {
    const user = getStoredUser();
    const payload = {
      code: (code || '').trim().toUpperCase(),
      subtotal: Number(subtotal) || 0,
      restaurantId,
      customerId: user?.id || (user?.email ? `cust-${user.email.replace(/[^a-zA-Z0-9]/g, '')}` : 'guest'),
      paymentMethod: paymentMethod || 'all'
    };

    const res = await fetch(`${API_BASE}/validate`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload)
    });

    const data = await res.json();
    if (!res.ok || !data.valid) {
      throw new Error(data.message || 'Invalid coupon code.');
    }
    return data;
  },

  /**
   * Apply coupon code and receive official discount amount
   */
  async applyCoupon({ code, subtotal, restaurantId, paymentMethod }) {
    const user = getStoredUser();
    const payload = {
      code: (code || '').trim().toUpperCase(),
      subtotal: Number(subtotal) || 0,
      restaurantId,
      customerId: user?.id || (user?.email ? `cust-${user.email.replace(/[^a-zA-Z0-9]/g, '')}` : 'guest'),
      paymentMethod: paymentMethod || 'all'
    };

    const res = await fetch(`${API_BASE}/apply`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload)
    });

    const data = await res.json();
    if (!res.ok || !data.applied) {
      throw new Error(data.message || 'Could not apply coupon.');
    }
    return data;
  },

  /**
   * Remove currently applied coupon
   */
  async removeCoupon(code) {
    try {
      const res = await fetch(`${API_BASE}/remove`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ code })
      });
      return await res.json();
    } catch {
      return { success: true, applied: false, discountAmount: 0 };
    }
  },

  /**
   * Admin: Fetch all coupons
   */
  async getAllAdminCoupons() {
    const res = await fetch(ADMIN_API_BASE, {
      headers: getAuthHeaders()
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to fetch admin coupons');
    return data.coupons || [];
  },

  /**
   * Admin: Create a new coupon
   */
  async createAdminCoupon(couponData) {
    const res = await fetch(ADMIN_API_BASE, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(couponData)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to create coupon');
    return data.coupon;
  },

  /**
   * Admin: Update coupon
   */
  async updateAdminCoupon(id, updates) {
    const res = await fetch(`${ADMIN_API_BASE}/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(updates)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to update coupon');
    return data.coupon;
  },

  /**
   * Admin: Delete coupon
   */
  async deleteAdminCoupon(id) {
    const res = await fetch(`${ADMIN_API_BASE}/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to delete coupon');
    return data;
  }
};

export default couponService;
