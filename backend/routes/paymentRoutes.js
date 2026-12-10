// =======================================================
// ANU HOME FOODS - PayU Payment Routes (/api/payments)
// =======================================================

import express from 'express';
import { authenticateUser } from '../middleware/authMiddleware.js';
import {
  createPaymentOrder,
  verifyPayment,
  recordPaymentFailure,
  handlePayuSuccessCallback,
  handlePayuFailureCallback,
  handlePaymentWebhook
} from '../controllers/paymentController.js';

const router = express.Router();

// PayU browser POST callbacks (surl / furl) & server-to-server webhook
router.post('/payu/success', handlePayuSuccessCallback);
router.post('/payu/failure', handlePayuFailureCallback);
router.post('/webhook', handlePaymentWebhook);

// Authenticated customer payment lifecycle endpoints
router.post('/create-order', authenticateUser, createPaymentOrder);
router.post('/verify', authenticateUser, verifyPayment);
router.post('/failure', authenticateUser, recordPaymentFailure);

export default router;
