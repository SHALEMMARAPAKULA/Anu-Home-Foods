// =======================================================
// ANU HOME FOODS - Express REST API Backend Server
// =======================================================

import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { ensureDb } from './config/db.js';
import { apiRateLimiter } from './middleware/rateLimiter.js';
import productRoutes from './routes/productRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import authRoutes from './routes/authRoutes.js';
import cartRoutes from './routes/cartRoutes.js';
import wishlistRoutes from './routes/wishlistRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
import reviewRoutes from './routes/reviewRoutes.js';
import adminRoutes from './routes/adminRoutes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.disable('x-powered-by');
app.set('trust proxy', 1);

app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

const allowedOrigins = (process.env.CORS_ORIGIN || process.env.FRONTEND_URL || '')
  .split(',')
  .map(s => s.trim())
  .filter(Boolean);

// Middleware
app.use(cors({
  origin: (origin, callback) => {
    // Allow non-browser server-to-server requests (webhooks, health checks)
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) return callback(null, true);
    if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin)) return callback(null, true);
    if (/^https:\/\/anu-home-foods[a-z0-9-]*\.vercel\.app$/i.test(origin)) return callback(null, true);
    if (allowedOrigins.length === 0 && process.env.NODE_ENV !== 'production' && !process.env.VERCEL) {
      return callback(null, true);
    }
    return callback(null, false);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Auth-Token', 'X-Idempotency-Key']
}));
app.use(express.json({
  verify: (req, res, buf) => {
    if (req.originalUrl && req.originalUrl.startsWith('/api/payments/webhook')) {
      req.rawBody = buf;
    }
  }
}));
app.use(express.urlencoded({ extended: true }));

// API Root & Health Check
app.get('/', (req, res) => {
  res.json({
    status: 'OK',
    app: 'ANU HOME FOODS REST API',
    health: '/api/health'
  });
});

app.get('/api/health', async (req, res) => {
  const pool = await ensureDb();
  res.json({
    status: 'OK',
    app: 'ANU HOME FOODS REST API',
    database: pool ? 'mysql' : 'in-memory',
    timestamp: new Date().toISOString()
  });
});

// Routes
app.use('/api/products', productRoutes);
app.use('/api/orders', apiRateLimiter, orderRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/cart', apiRateLimiter, cartRoutes);
app.use('/api/wishlist', apiRateLimiter, wishlistRoutes);
app.use('/api/notifications', apiRateLimiter, notificationRoutes);
app.use('/api/payments', apiRateLimiter, paymentRoutes);
app.use('/api/reviews', apiRateLimiter, reviewRoutes);
app.use('/api/admin', apiRateLimiter, adminRoutes);

// Error Handling Middleware (avoid leaking internals/stack in HTTP responses)
app.use((err, req, res, next) => {
  console.error('Unhandled API Error:', err.message);
  res.status(500).json({
    success: false,
    message: 'Internal Server Error'
  });
});

// Start Server locally (Vercel handles the exported Express app directly)
if (!process.env.VERCEL) {
  const server = app.listen(PORT, () => {
    console.log(`🌶️ ANU HOME FOODS REST API Server running on port http://localhost:${PORT}`);
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`❌ Port ${PORT} is already in use. Stop the existing process or set a different PORT.`);
      process.exit(1);
    }
    throw err;
  });
}

export default app;
