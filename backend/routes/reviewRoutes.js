import express from 'express';
import { authenticateUser, optionalAuthenticateUser } from '../middleware/authMiddleware.js';
import {
  getProductReviews,
  createReview,
  updateOwnReview
} from '../controllers/reviewController.js';

const router = express.Router();

// Public product reviews + optional personalized eligibility/own-review info when logged in
router.get('/product/:productId', optionalAuthenticateUser, getProductReviews);

// Authenticated verified-buyer review submission & self-edit
router.post('/', authenticateUser, createReview);
router.put('/:reviewId', authenticateUser, updateOwnReview);

export default router;
