// =======================================================
// ANU HOME FOODS - Persistent Cart REST API Routes
// =======================================================

import express from 'express';
import { authenticateUser } from '../middleware/authMiddleware.js';
import {
  getCart,
  syncCart,
  mergeCart,
  clearCart
} from '../controllers/cartController.js';

const router = express.Router();

// Require JWT authentication for persistent cart operations
router.use(authenticateUser);

router.get('/', getCart);
router.post('/sync', syncCart);
router.post('/merge', mergeCart);
router.delete('/', clearCart);

export default router;
