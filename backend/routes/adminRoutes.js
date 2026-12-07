// =======================================================
// ANU HOME FOODS - Protected Admin API Routes (/api/admin)
// Enforces authenticateUser -> requireAdmin on every route.
// =======================================================

import express from 'express';
import { authenticateUser } from '../middleware/authMiddleware.js';
import { requireAdmin } from '../middleware/adminMiddleware.js';
import {
  getAdminDashboard,
  getAdminOrders,
  updateAdminOrderStatus,
  getAdminUsers,
  createAdminProduct
} from '../controllers/adminController.js';

const router = express.Router();

// Protect all /api/admin/* routes independently on the backend
router.use(authenticateUser, requireAdmin);

router.get('/dashboard', getAdminDashboard);
router.get('/orders', getAdminOrders);
router.put('/orders/:orderId/status', updateAdminOrderStatus);
router.get('/users', getAdminUsers);
router.post('/products', createAdminProduct);

export default router;
