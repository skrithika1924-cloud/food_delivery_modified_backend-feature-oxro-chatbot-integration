import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import connectDB, { dbState } from './config/db.js';
import { flushDocumentWrites } from './data/supabaseStore.js';
import categoriesRoutes from './routes/categoriesRoutes.js';
import restaurantsRoutes from './routes/restaurantsRoutes.js';
import dineoutRoutes from './routes/dineoutRoutes.js';
import ordersRoutes from './routes/ordersRoutes.js';
import locationsRoutes from './routes/locationsRoutes.js';
import locationRoutes from './routes/locationRoutes.js';
import addressesRoutes from './routes/addressesRoutes.js';
import authRoutes from './routes/authRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
import walletRoutes from './routes/walletRoutes.js';
import couponsRoutes from './routes/couponsRoutes.js';
import partnerRoutes from './routes/partnerRoutes.js';
import chatbotRoutes from './routes/chatbotRoutes.js';



const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-razorpay-signature', 'x-user-id', 'x-user-name']
}));

// Preserve raw request body for Razorpay webhook verification
app.use(express.json({
  verify: (req, res, buf) => {
    req.rawBody = buf;
  }
}));
app.use(express.urlencoded({ extended: true }));

app.use((req, res, next) => {
  const sendJson = res.json.bind(res);
  res.json = (body) => {
    flushDocumentWrites()
      .then(() => sendJson(body))
      .catch((error) => {
        console.error('Supabase write failed:', error.message);
        if (!res.headersSent) {
          res.status(500);
          sendJson({ success: false, message: 'Database write failed.' });
        }
      });
    return res;
  };
  next();
});

// Request logger for development
app.use((req, res, next) => {
  console.log(`[${new Date().toLocaleTimeString()}] ${req.method} ${req.url}`);
  next();
});

// Root API Welcome & Health Route
app.get('/api', (req, res) => {
  res.json({
    status: 'ONLINE',
    platform: 'Oxro Food Delivery & Dineout API',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      payments: '/api/payments',
      categories: '/api/categories',
      restaurants: '/api/restaurants',
      locations: '/api/locations',
      location: '/api/location',
      addresses: '/api/addresses',
      dineout: '/api/dineout',
      orders: '/api/orders',
      wallet: '/api/wallet',
      coupons: '/api/coupons',
      adminCoupons: '/api/admin/coupons',
      health: '/api/health'
    }
  });
});

app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    database: dbState.isConnected
      ? 'connected'
      : dbState.isUsingMemoryFallback
        ? 'in-memory (not persistent)'
        : 'disconnected',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Mount Routes
app.use('/api/auth', authRoutes);
app.use('/api/chatbot', chatbotRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/wallet', walletRoutes);
app.use('/api/categories', categoriesRoutes);
app.use('/api/restaurants', restaurantsRoutes);
app.use('/api/locations', locationsRoutes);
app.use('/api/location', locationRoutes);
app.use('/api/addresses', addressesRoutes);
app.use('/api/dineout', dineoutRoutes);
app.use('/api/orders', ordersRoutes);
app.use('/api/coupons', couponsRoutes);
app.use('/api/admin/coupons', couponsRoutes);
app.use('/api/partner', partnerRoutes);

// 404 Route Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `API endpoint '${req.originalUrl}' does not exist.`
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({
    success: false,
    message: 'Internal Server Error',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// Start Server only when executed directly
import { fileURLToPath } from 'url';

const isDirectRun = process.argv[1] && (
  fileURLToPath(import.meta.url) === process.argv[1] ||
  process.argv[1].endsWith('server.js')
);

if (isDirectRun) {
  connectDB()
    .then(() => {
      const server = app.listen(PORT, () => {
        console.log('===============================================');
        console.log('🚀 Oxro Food Delivery API Server running');
        console.log(`📡 URL: http://localhost:${PORT}`);
        console.log(`🍔 Categories: http://localhost:${PORT}/api/categories`);
        console.log(`📍 Locations: http://localhost:${PORT}/api/locations`);
        console.log(`🍽️ Dineout: http://localhost:${PORT}/api/dineout`);
        console.log('===============================================');
      });
      server.on('error', (error) => {
        if (error.code === 'EADDRINUSE') {
          console.error(`Port ${PORT} is already in use. Stop the existing backend process or set a different PORT in backend/.env.`);
        } else {
          console.error(`Server error: ${error.message}`);
        }
        process.exitCode = 1;
      });
    })
    .catch((error) => {
      console.error(`Server startup failed: ${error.message}`);
      process.exitCode = 1;
    });
}

export default app;
