import express from 'express';
import couponStore from '../data/couponsStore.js';

const router = express.Router();

/**
 * =========================================================
 * CUSTOMER / PUBLIC COUPON ENDPOINTS
 * =========================================================
 */

/**
 * 1. GET /api/coupons/available
 * Returns all active, currently valid coupons applicable for the specified restaurant,
 * order subtotal, and customer.
 */
router.get('/available', async (req, res) => {
  try {
    const { restaurantId, customerId, subtotal, paymentMethod } = req.query;

    const availableCoupons = await couponStore.getAvailableCoupons({
      restaurantId: restaurantId ? String(restaurantId) : undefined,
      customerId: customerId ? String(customerId) : undefined,
      subtotal: subtotal !== undefined ? Number(subtotal) : undefined,
      paymentMethod: paymentMethod ? String(paymentMethod) : 'all'
    });

    res.json({
      success: true,
      count: availableCoupons.length,
      coupons: availableCoupons
    });
  } catch (error) {
    console.error('Error fetching available coupons:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve available coupons.',
      error: error.message
    });
  }
});

/**
 * 2. POST /api/coupons/validate
 * Validates a coupon code and calculates discount without mutating usage.
 * Body: { code, customerId, subtotal, restaurantId, paymentMethod }
 */
router.post('/validate', async (req, res) => {
  try {
    const { code, customerId, subtotal, restaurantId, paymentMethod } = req.body;

    if (!code || typeof code !== 'string') {
      return res.status(200).json({
        success: false,
        valid: false,
        message: 'Please enter a valid coupon code.'
      });
    }

    const validation = await couponStore.validateCoupon({
      code,
      customerId,
      subtotal: Number(subtotal) || 0,
      restaurantId,
      paymentMethod
    });

    if (!validation.valid) {
      return res.status(200).json({
        success: false,
        valid: false,
        message: validation.message,
        code: validation.code
      });
    }

    res.json({
      success: true,
      valid: true,
      message: validation.message,
      coupon: validation.coupon,
      discountAmount: validation.discountAmount,
      finalSubtotal: validation.finalSubtotal
    });
  } catch (error) {
    console.error('Error validating coupon:', error);
    res.status(500).json({
      success: false,
      valid: false,
      message: error.message || 'Error validating coupon.'
    });
  }
});

/**
 * 3. POST /api/coupons/apply
 * Applies coupon to current session/order context and returns the calculated discount.
 */
router.post('/apply', async (req, res) => {
  try {
    const { code, customerId, subtotal, restaurantId, paymentMethod } = req.body;

    if (!code || typeof code !== 'string') {
      return res.status(200).json({
        success: false,
        applied: false,
        message: 'Please enter a coupon code.'
      });
    }

    const validation = await couponStore.validateCoupon({
      code,
      customerId,
      subtotal: Number(subtotal) || 0,
      restaurantId,
      paymentMethod
    });

    if (!validation.valid) {
      return res.status(200).json({
        success: false,
        applied: false,
        message: validation.message
      });
    }

    res.json({
      success: true,
      applied: true,
      message: `🎉 Coupon '${validation.coupon.code}' applied! You saved ₹${validation.discountAmount}.`,
      coupon: {
        id: validation.coupon.id,
        code: validation.coupon.code,
        title: validation.coupon.title,
        description: validation.coupon.description,
        discountType: validation.coupon.discountType,
        discountValue: validation.coupon.discountValue,
        minOrderAmount: validation.coupon.minOrderAmount,
        maxDiscountAmount: validation.coupon.maxDiscountAmount
      },
      discountAmount: validation.discountAmount,
      finalSubtotal: validation.finalSubtotal
    });
  } catch (error) {
    console.error('Error applying coupon:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to apply coupon.'
    });
  }
});

/**
 * 4. POST /api/coupons/remove
 * Removes an applied coupon and returns un-discounted calculations.
 */
router.post('/remove', (req, res) => {
  const { code } = req.body;
  res.json({
    success: true,
    applied: false,
    message: code ? `Coupon '${code.toUpperCase()}' removed.` : 'Coupon removed.',
    discountAmount: 0
  });
});

/**
 * =========================================================
 * ADMIN COUPON MANAGEMENT ENDPOINTS
 * =========================================================
 */

/**
 * 5. GET /api/coupons/admin OR /api/admin/coupons
 * Returns all coupons for admin dashboard, including usage stats and active/inactive status.
 */
router.get(['/', '/admin', '/all'], async (req, res) => {
  try {
    const coupons = await couponStore.getAllCoupons();
    res.json({
      success: true,
      count: coupons.length,
      coupons
    });
  } catch (error) {
    console.error('Error fetching admin coupons:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve admin coupons.'
    });
  }
});

/**
 * 6. POST /api/coupons/admin OR /api/admin/coupons
 * Creates a new coupon with full administration parameters.
 */
router.post(['/', '/admin'], async (req, res) => {
  try {
    const couponData = req.body;
    if (!couponData.code || !couponData.discountValue) {
      return res.status(400).json({
        success: false,
        message: 'Coupon code and discount value are required.'
      });
    }

    const createdCoupon = await couponStore.createCoupon(couponData);
    res.status(201).json({
      success: true,
      message: `Coupon '${createdCoupon.code}' created successfully!`,
      coupon: createdCoupon
    });
  } catch (error) {
    console.error('Error creating coupon:', error);
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to create coupon.'
    });
  }
});

/**
 * 7. PUT /api/coupons/admin/:id OR /api/admin/coupons/:id
 * Updates an existing coupon or toggles active status.
 */
router.put(['/:id', '/admin/:id'], async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const updated = await couponStore.updateCoupon(id, updates);
    res.json({
      success: true,
      message: `Coupon '${updated.code}' updated successfully!`,
      coupon: updated
    });
  } catch (error) {
    console.error('Error updating coupon:', error);
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to update coupon.'
    });
  }
});

/**
 * 8. DELETE /api/coupons/admin/:id OR /api/admin/coupons/:id
 * Deletes or permanently removes a coupon.
 */
router.delete(['/:id', '/admin/:id'], async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await couponStore.deleteCoupon(id);
    res.json({
      success: true,
      message: `Coupon '${deleted.code}' deleted successfully.`,
      coupon: deleted
    });
  } catch (error) {
    console.error('Error deleting coupon:', error);
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to delete coupon.'
    });
  }
});

export default router;
