// =======================================================
// ANU HOME FOODS - Payment Routes (/api/payments)
// =======================================================

import express from 'express';
import { authenticateUser } from '../middleware/authMiddleware.js';
import {
  createPaymentOrder,
  verifyPayment,
  recordPaymentFailure,
  handlePaymentWebhook
} from '../controllers/paymentController.js';

const router = express.Router();

// Razorpay server-to-server webhook (verified cryptographically via X-Razorpay-Signature)
router.post('/webhook', handlePaymentWebhook);

// Authenticated customer payment lifecycle endpoints
router.post('/create-order', authenticateUser, createPaymentOrder);
router.post('/verify', authenticateUser, verifyPayment);
router.post('/failure', authenticateUser, recordPaymentFailure);

export default router;
