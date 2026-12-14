import express from 'express';
import { ordersStore } from '../data/ordersStore.js';

const router = express.Router();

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
    const { items, deliveryAddress, paymentMethod, specialInstructions, totalAmount } = req.body;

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
    const deliveryFee = 0;
    const smallCartFee = subtotal === 0 || subtotal >= 99 
      ? 0 
      : (subtotal < 50 ? 20 : (subtotal <= 69 ? 15 : 10));
    const platformFee = subtotal > 0 ? 14.39 : 0;
    const taxesAndCharges = 0;
    const calculatedTotal = totalAmount || Number((subtotal + deliveryFee + platformFee + smallCartFee).toFixed(2));

    const newOrder = await ordersStore.createOrder({
      items,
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
