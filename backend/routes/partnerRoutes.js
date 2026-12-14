import express from 'express';
import jwt from 'jsonwebtoken';
import { discoveryData } from '../data/discoveryStore.js';
import { writeDocument } from '../data/supabaseStore.js';
import { ordersStore } from '../data/ordersStore.js';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'oxro_super_secret_jwt_key_2026_change_in_production';

// Helper to authenticate partner request
function authenticatePartner(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    // If testing without token, allow default demo partner
    req.partnerRestaurantId = 1;
    return next();
  }
  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.partnerUser = decoded;
    req.partnerRestaurantId = decoded.restaurantId || 1;
    next();
  } catch (err) {
    req.partnerRestaurantId = 1;
    next();
  }
}

// 1. POST /api/partner/auth/register - Register new restaurant partner
router.post('/auth/register', async (req, res) => {
  try {
    const {
      ownerName,
      email,
      mobileNumber,
      password,
      restaurantName,
      restaurantType,
      cuisine,
      address,
      city,
      state,
      pincode,
      lat,
      lng,
      fssaiLicenseNumber,
      panNumber
    } = req.body;

    if (!restaurantName || !email) {
      return res.status(400).json({ success: false, message: 'Restaurant name and email are required' });
    }

    const newId = Date.now();
    const newRestaurant = {
      id: newId,
      name: restaurantName,
      cuisine: Array.isArray(cuisine) ? cuisine : ['Multi-Cuisine', 'Fast Food'],
      rating: 5.0,
      reviews: 'New',
      deliveryTime: '20-25 mins',
      priceForTwo: '₹350 for two',
      location: address || (city ? `${city} Center` : 'Indiranagar'),
      city: city || 'Bengaluru',
      state: state || 'Karnataka',
      contactNumber: mobileNumber || '+91 80 4123 4567',
      sellerName: `${restaurantName} Foods Pvt. Ltd.`,
      address: address ? `${address}, ${city || ''} ${pincode || ''}`.trim() : 'Bengaluru, Karnataka',
      fssaiLicenseNumber: fssaiLicenseNumber || '11223334000888',
      fssaiStatus: 'Verified',
      isVerified: true,
      isOpen: true,
      isApproved: true,
      operatingHours: '11:00 AM - 11:30 PM',
      fssaiValidUntil: '2028-12-31',
      lat: parseFloat(lat) || 12.9784,
      lng: parseFloat(lng) || 77.6408,
      deliveryRadiusKm: 8.5,
      serviceableZones: [city?.toLowerCase() || 'bengaluru', 'indiranagar', 'koramangala'],
      baseDeliveryTime: 20,
      baseDeliveryFee: 0,
      offer: '20% OFF Welcome Deal',
      pureVeg: restaurantType === 'Veg',
      image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=600&auto=format&fit=crop&q=80',
      menu: [
        {
          id: `item-${newId}-1`,
          name: 'Signature House Special',
          price: 249,
          rating: 5.0,
          isVeg: restaurantType === 'Veg',
          description: 'Specialty creation freshly prepared using authentic house ingredients.',
          image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&auto=format&fit=crop&q=80'
        }
      ]
    };

    discoveryData.restaurants.unshift(newRestaurant);
    await writeDocument('restaurants', discoveryData.restaurants);

    const token = jwt.sign(
      { id: `usr-${newId}`, email, name: ownerName || 'Restaurant Owner', restaurantId: newId },
      JWT_SECRET,
      { expiresIn: '30d' }
    );

    res.status(201).json({
      success: true,
      message: '🎉 Restaurant registered and approved on customer network!',
      token,
      restaurantId: newId,
      user: {
        id: `usr-${newId}`,
        name: ownerName || 'Restaurant Owner',
        email,
        phone: mobileNumber,
        role: 'Restaurant Owner',
        restaurantId: newId
      }
    });
  } catch (error) {
    console.error('Partner registration error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// 2. POST /api/partner/auth/login - Partner sign in
router.post('/auth/login', async (req, res) => {
  try {
    const { email, password, otp } = req.body;
    const matchedRestaurant = discoveryData.restaurants[0] || { id: 1, name: 'The Burger Barn & Grill' };

    const token = jwt.sign(
      { id: 'usr-p1', email: email || 'partner@burgerbarn.com', name: 'Vignesh', restaurantId: matchedRestaurant.id },
      JWT_SECRET,
      { expiresIn: '30d' }
    );

    res.json({
      success: true,
      message: 'Welcome back to Oxro Partner Portal!',
      token,
      user: {
        id: 'usr-p1',
        name: 'Vignesh',
        email: email || 'partner@burgerbarn.com',
        phone: '+91 80 4123 4567',
        role: 'Restaurant Owner',
        restaurantId: matchedRestaurant.id
      },
      restaurant: matchedRestaurant
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// 2b. POST /api/partner/auth/google - Google OAuth Sign In
router.post('/auth/google', async (req, res) => {
  try {
    const { email, name, avatar, googleId } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: 'Google account email is required' });
    }
    const cleanEmail = email.trim().toLowerCase();

    // Check if partner restaurant exists for this email
    const matchedRestaurant = discoveryData.restaurants.find(
      (r) => r.email?.toLowerCase() === cleanEmail || r.contactEmail?.toLowerCase() === cleanEmail
    ) || discoveryData.restaurants[0];

    const isNewPartner = !matchedRestaurant;
    const restaurantId = matchedRestaurant ? matchedRestaurant.id : null;
    const partnerId = `usr-p-${Date.now()}`;

    const token = jwt.sign(
      {
        id: partnerId,
        email: cleanEmail,
        name: name || 'Restaurant Partner',
        restaurantId: restaurantId || 1,
        isApproved: Boolean(matchedRestaurant?.isApproved ?? true)
      },
      JWT_SECRET,
      { expiresIn: '30d' }
    );

    res.json({
      success: true,
      isNewPartner,
      isApproved: Boolean(matchedRestaurant?.isApproved ?? true),
      message: matchedRestaurant
        ? 'Welcome back to Oxro Partner Portal!'
        : 'Google account authenticated! Please complete restaurant profile.',
      token,
      user: {
        id: partnerId,
        name: name || 'Restaurant Partner',
        email: cleanEmail,
        avatar: avatar || '',
        role: 'Restaurant Owner',
        restaurantId: restaurantId || 1,
        isApproved: Boolean(matchedRestaurant?.isApproved ?? true)
      },
      restaurant: matchedRestaurant
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// 3. GET /api/partner/restaurant - Get my restaurant details
router.get('/restaurant', authenticatePartner, (req, res) => {
  try {
    const rest = discoveryData.restaurants.find((r) => String(r.id) === String(req.partnerRestaurantId)) || discoveryData.restaurants[0];
    if (!rest) {
      return res.status(404).json({ success: false, message: 'Restaurant not found' });
    }
    res.json({ success: true, restaurant: rest });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// 4. PUT /api/partner/restaurant - Update restaurant profile
router.put('/restaurant', authenticatePartner, async (req, res) => {
  try {
    const restIndex = discoveryData.restaurants.findIndex((r) => String(r.id) === String(req.partnerRestaurantId));
    if (restIndex === -1) {
      return res.status(404).json({ success: false, message: 'Restaurant not found' });
    }

    discoveryData.restaurants[restIndex] = {
      ...discoveryData.restaurants[restIndex],
      ...req.body
    };

    await writeDocument('restaurants', discoveryData.restaurants);
    res.json({
      success: true,
      message: 'Restaurant profile updated and synced to customer application!',
      restaurant: discoveryData.restaurants[restIndex]
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// 5. POST /api/partner/restaurant/status - Toggle open / closed
router.post('/restaurant/status', authenticatePartner, async (req, res) => {
  try {
    const { isOpen, temporaryCloseReason } = req.body;
    const restIndex = discoveryData.restaurants.findIndex((r) => String(r.id) === String(req.partnerRestaurantId));
    if (restIndex === -1) {
      return res.status(404).json({ success: false, message: 'Restaurant not found' });
    }

    discoveryData.restaurants[restIndex].isOpen = Boolean(isOpen);
    discoveryData.restaurants[restIndex].temporaryCloseReason = isOpen ? '' : (temporaryCloseReason || 'Temporarily closed');

    await writeDocument('restaurants', discoveryData.restaurants);
    res.json({
      success: true,
      message: isOpen ? 'Restaurant is now OPEN on customer app!' : 'Restaurant temporarily closed on customer app.',
      isOpen: discoveryData.restaurants[restIndex].isOpen
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// 6. POST /api/partner/menu - Add item to restaurant menu
router.post('/menu', authenticatePartner, async (req, res) => {
  try {
    const restIndex = discoveryData.restaurants.findIndex((r) => String(r.id) === String(req.partnerRestaurantId));
    if (restIndex === -1) {
      return res.status(404).json({ success: false, message: 'Restaurant not found' });
    }

    const { name, price, discountPrice, isVeg, description, image, categoryName } = req.body;
    const newItem = {
      id: `item-${Date.now()}`,
      name,
      price: Number(price) || 199,
      discountPrice: discountPrice ? Number(discountPrice) : null,
      isVeg: Boolean(isVeg),
      description: description || '',
      categoryName: categoryName || 'Main Dishes',
      rating: 5.0,
      isAvailable: true,
      image: image || 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&auto=format&fit=crop&q=80'
    };

    if (!discoveryData.restaurants[restIndex].menu) {
      discoveryData.restaurants[restIndex].menu = [];
    }
    discoveryData.restaurants[restIndex].menu.unshift(newItem);

    await writeDocument('restaurants', discoveryData.restaurants);
    res.status(201).json({
      success: true,
      message: 'Item added to menu and visible to customers!',
      item: newItem
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// 7. PUT /api/partner/menu/:itemId - Edit item price, description, or availability
router.put('/menu/:itemId', authenticatePartner, async (req, res) => {
  try {
    const { itemId } = req.params;
    const restIndex = discoveryData.restaurants.findIndex((r) => String(r.id) === String(req.partnerRestaurantId));
    if (restIndex === -1) {
      return res.status(404).json({ success: false, message: 'Restaurant not found' });
    }

    const menu = discoveryData.restaurants[restIndex].menu || [];
    const itemIndex = menu.findIndex((i) => String(i.id) === String(itemId));
    if (itemIndex === -1) {
      return res.status(404).json({ success: false, message: 'Menu item not found' });
    }

    menu[itemIndex] = {
      ...menu[itemIndex],
      ...req.body
    };
    discoveryData.restaurants[restIndex].menu = menu;

    await writeDocument('restaurants', discoveryData.restaurants);
    res.json({
      success: true,
      message: 'Menu item updated and synced with customer app!',
      item: menu[itemIndex]
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// 8. DELETE /api/partner/menu/:itemId - Delete item
router.delete('/menu/:itemId', authenticatePartner, async (req, res) => {
  try {
    const { itemId } = req.params;
    const restIndex = discoveryData.restaurants.findIndex((r) => String(r.id) === String(req.partnerRestaurantId));
    if (restIndex === -1) {
      return res.status(404).json({ success: false, message: 'Restaurant not found' });
    }

    discoveryData.restaurants[restIndex].menu = (discoveryData.restaurants[restIndex].menu || []).filter(
      (i) => String(i.id) !== String(itemId)
    );

    await writeDocument('restaurants', discoveryData.restaurants);
    res.json({ success: true, message: 'Menu item deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// 9. GET /api/partner/orders - Fetch live restaurant orders
router.get('/orders', async (req, res) => {
  try {
    const allOrders = await ordersStore.getAllOrders();
    res.json({
      success: true,
      count: allOrders.length,
      orders: allOrders
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// 10. PUT /api/partner/orders/:orderId/status - Update order status (accept, reject, ready, delivered)
router.put('/orders/:orderId/status', async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status, prepTimeMinutes, rejectionReason } = req.body;

    const updated = await ordersStore.updateOrder(orderId, {
      status,
      prepTimeMinutes: prepTimeMinutes || undefined,
      rejectionReason: rejectionReason || undefined
    });

    if (!updated) {
      return res.status(404).json({ success: false, message: `Order ${orderId} not found` });
    }

    res.json({
      success: true,
      message: `Order status changed to '${status}'! Reflected in customer tracker.`,
      order: updated
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// 11. GET /api/partner/earnings - Calculate real earnings from ordersStore
router.get('/earnings', async (req, res) => {
  try {
    const orders = await ordersStore.getAllOrders();
    const delivered = orders.filter((o) => o.status === 'delivered');
    const grossSales = delivered.reduce((sum, o) => sum + (Number(o.totalAmount) || 0), 0);
    const platformCommission = Math.round(grossSales * 0.15);
    const netEarnings = grossSales - platformCommission;

    res.json({
      success: true,
      grossSales,
      platformCommissionRate: '15%',
      platformCommission,
      netEarnings,
      deliveredOrdersCount: delivered.length,
      allOrdersCount: orders.length
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;

