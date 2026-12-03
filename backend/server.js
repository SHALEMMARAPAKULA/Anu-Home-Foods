// =======================================================
// ANU HOME FOODS - Express REST API Backend Server
// =======================================================

import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { ensureDb } from './config/db.js';
import productRoutes from './routes/productRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import authRoutes from './routes/authRoutes.js';
import cartRoutes from './routes/cartRoutes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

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
app.use('/api/orders', orderRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/cart', cartRoutes);

// Error Handling Middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: 'Internal Server Error',
    error: err.message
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
