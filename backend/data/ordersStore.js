import { initializeDocument, writeDocument } from './supabaseStore.js';
import { syncOrderToSupabase } from './supabaseTableSync.js';

let orders = [];

export async function initializeOrdersStore() {
  orders = await initializeDocument('orders', []);
  orders = orders.filter((order) =>
    order?.orderId &&
    order.orderId !== 'OXRO-100245' &&
    order.customerName !== 'Priya Sharma' &&
    order.customerEmail !== 'priya.foodie@example.com' &&
    !order.isDummy &&
    !order.isMock
  );
}

async function saveOrders() {
  return writeDocument('orders', orders);
}

export const ordersStore = {
  async getAllOrders() {
    return [...orders];
  },

  async findById(orderId) {
    if (!orderId) return null;
    return orders.find((order) => order.orderId === orderId) || null;
  },

  async findByRazorpayOrderId(razorpayOrderId) {
    if (!razorpayOrderId) return null;
    return orders.find((order) => order.razorpayOrderId === razorpayOrderId) || null;
  },

  async createOrder(orderData) {
    const now = new Date().toISOString();
    const newOrder = {
      orderId: orderData.orderId || `OXRO-${Math.floor(100000 + Math.random() * 900000)}`,
      customerId: orderData.customerId || 'guest',
      customerName: orderData.customerName || 'Valued Customer',
      customerEmail: orderData.customerEmail || 'customer@example.com',
      customerPhone: orderData.customerPhone || '+91 98765 00000',
      items: orderData.items || [],
      restaurantId: orderData.restaurantId || null,
      restaurantName: orderData.restaurantName || null,
      subtotal: Number(orderData.subtotal) || 0,
      discount: Number(orderData.discount) || 0,
      couponCode: orderData.couponCode || null,
      deliveryFee: Number(orderData.deliveryFee) || 0,
      smallCartFee: Number(orderData.smallCartFee) || 0,
      platformFee: Number(orderData.platformFee) || 0,
      tip: Number(orderData.tip) || 0,
      donation: Number(orderData.donation) || 0,
      taxesAndCharges: Number(orderData.taxesAndCharges) || 0,
      totalAmount: Number(orderData.totalAmount) || 0,
      walletAmountUsed: Number(orderData.walletAmountUsed) || 0,
      remainingAmountToPay:
        orderData.remainingAmountToPay !== undefined
          ? Number(orderData.remainingAmountToPay)
          : Number(orderData.totalAmount) || 0,
      currency: orderData.currency || 'INR',
      deliveryAddress: orderData.deliveryAddress || 'Indiranagar, Bengaluru',
      paymentMethod: orderData.paymentMethod || 'online_razorpay',
      paymentStatus: orderData.paymentStatus || 'created',
      status: orderData.status || 'placed',
      razorpayOrderId: orderData.razorpayOrderId || null,
      razorpayPaymentId: orderData.razorpayPaymentId || null,
      razorpaySignature: orderData.razorpaySignature || null,
      estimatedDeliveryMins: 28,
      driver: {
        name: 'Ramesh Kumar',
        phone: '+91 98765 12345',
        vehicle: 'Ather 450X (Electric)'
      },
      codPreference: orderData.codPreference || 'exact',
      codCashTendered: orderData.codCashTendered !== undefined ? Number(orderData.codCashTendered) : null,
      codChangeToWallet: Boolean(orderData.codChangeToWallet),
      codChangeAmount: orderData.codChangeAmount !== undefined ? Number(orderData.codChangeAmount) : 0,
      createdAt: now,
      updatedAt: now,
      paidAt: orderData.paymentStatus === 'paid' ? now : null
    };

    orders.unshift(newOrder);
    await saveOrders();
    await syncOrderToSupabase(newOrder);
    return newOrder;
  },

  async updateOrder(orderId, updateFields) {
    const index = orders.findIndex((order) => order.orderId === orderId);
    if (index === -1) return null;
    orders[index] = { ...orders[index], ...updateFields, updatedAt: new Date().toISOString() };
    await saveOrders();
    await syncOrderToSupabase(orders[index]);
    return orders[index];
  },

  async updatePaymentSuccess(orderId, { razorpayPaymentId, razorpaySignature, paymentMethod }) {
    const index = orders.findIndex((order) => order.orderId === orderId);
    if (index === -1) return null;
    const now = new Date().toISOString();
    orders[index] = {
      ...orders[index],
      paymentStatus: 'paid',
      status: 'confirmed',
      razorpayPaymentId: razorpayPaymentId || orders[index].razorpayPaymentId,
      razorpaySignature: razorpaySignature || orders[index].razorpaySignature,
      paymentMethod: paymentMethod || orders[index].paymentMethod || 'online_razorpay',
      paidAt: now,
      updatedAt: now
    };
    await saveOrders();
    await syncOrderToSupabase(orders[index]);
    return orders[index];
  },

  async updatePaymentFailure(orderId, { errorReason, razorpayPaymentId }) {
    const index = orders.findIndex((order) => order.orderId === orderId);
    if (index === -1) return null;
    orders[index] = {
      ...orders[index],
      paymentStatus: 'failed',
      status: 'placed',
      paymentFailureReason: errorReason || 'Payment failed or cancelled',
      razorpayPaymentId: razorpayPaymentId || orders[index].razorpayPaymentId,
      updatedAt: new Date().toISOString()
    };
    await saveOrders();
    await syncOrderToSupabase(orders[index]);
    return orders[index];
  },

  async _resetStore() {
    orders = [];
    await saveOrders();
  }
};

export default ordersStore;
