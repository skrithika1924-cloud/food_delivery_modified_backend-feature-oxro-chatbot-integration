import express from 'express';
import jwt from 'jsonwebtoken';
import { ordersStore } from '../data/ordersStore.js';
import { discoveryData } from '../data/discoveryStore.js';
import { userStore, isValidPhoneNumber } from '../data/userStore.js';
import {
  calculateDeliveryFeeFromDistance,
  calculateOrderFees,
  resolveDistanceKm
} from '../utils/pricing.js';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'oxro_super_secret_jwt_key_2026_change_in_production';

// GET /api/orders - List all orders
router.get('/', async (req, res) => {
  try {
    const orders = await ordersStore.getAllOrders();
    res.json({
      success: true,
      count: orders.length,
      orders
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/orders/:orderId/payment-status - Retrieve order payment status
router.get('/:orderId/payment-status', async (req, res) => {
  try {
    const { orderId } = req.params;
    const order = await ordersStore.findById(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: `Order '${orderId}' not found.`
      });
    }

    res.json({
      success: true,
      orderId: order.orderId,
      paymentStatus: order.paymentStatus,
      status: order.status,
      paymentMethod: order.paymentMethod,
      totalAmount: order.totalAmount,
      currency: order.currency || 'INR',
      razorpayOrderId: order.razorpayOrderId,
      razorpayPaymentId: order.razorpayPaymentId,
      paidAt: order.paidAt,
      createdAt: order.createdAt
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/orders/:orderId - Track specific order
router.get('/:orderId', async (req, res) => {
  try {
    const order = await ordersStore.findById(req.params.orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: `Order '${req.params.orderId}' not found`
      });
    }

    res.json({
      success: true,
      order
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/orders - Create direct order (backward compatibility)
router.post('/', async (req, res) => {
  try {
    let authUser = null;
    try {
      const authHeader = req.headers.authorization;
      if (authHeader && authHeader.startsWith('Bearer ')) {
        authUser = jwt.verify(authHeader.slice('Bearer '.length).trim(), JWT_SECRET);
      }
    } catch {
      authUser = null;
    }

    const dbUser = authUser?.id ? await userStore.findById(authUser.id) : null;
    const profilePhone = String(dbUser?.phone || '').trim();
    if (authUser?.id) {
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

    const { items, deliveryAddress, deliveryLat, deliveryLng, distanceKm, restaurantId, restaurantName, paymentMethod, specialInstructions, totalAmount } = req.body;

    if (!items || !items.length) {
      return res.status(400).json({
        success: false,
        message: 'Cart items are required to place an order'
      });
    }

    const subtotal = items.reduce(
      (sum, item) => sum + (Number(item.price) || 0) * (Number(item.quantity) || 1),
      0
    );
    const resolvedDistanceKm = resolveDistanceKm({
      items,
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
    const calculatedTotal = totalAmount || Number((subtotal + deliveryFee + platformFee + smallCartFee + taxesAndCharges).toFixed(2));

    const newOrder = await ordersStore.createOrder({
      items,
      customerId: dbUser?.id || authUser?.id,
      customerName: dbUser?.name || authUser?.name,
      customerEmail: dbUser?.email || authUser?.email,
      customerPhone: profilePhone || undefined,
      subtotal,
      deliveryFee,
      smallCartFee,
      platformFee,
      taxesAndCharges,
      totalAmount: calculatedTotal,
      deliveryAddress: deliveryAddress || 'Indiranagar, Bengaluru',
      paymentMethod: paymentMethod || 'cod',
      paymentStatus: paymentMethod === 'cod' ? 'pending' : 'paid',
      status: 'confirmed'
    });

    res.status(201).json({
      success: true,
      message: '🎉 Order placed successfully!',
      order: newOrder
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
