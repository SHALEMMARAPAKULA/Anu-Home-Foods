// =======================================================
// ANU HOME FOODS - Persistent Wishlist REST API Routes
// =======================================================

import express from 'express';
import { authenticateUser } from '../middleware/authMiddleware.js';
import {
  getWishlist,
  addToWishlist,
  removeFromWishlist
} from '../controllers/wishlistController.js';

const router = express.Router();

// Require verified JWT authentication; user identity comes strictly from req.user.id
router.use(authenticateUser);

router.get('/', getWishlist);
router.post('/', addToWishlist);
router.delete('/:productId', removeFromWishlist);

export default router;
