import express from 'express';
import { authenticateUser } from '../middleware/authMiddleware.js';
import {
  placeOrder,
  getMyOrders,
  getOrderById,
  cancelOrder,
  checkDeliveryEligibility
} from '../controllers/orderController.js';

const router = express.Router();

// Require verified authentication for checkout & customer order management
router.use(authenticateUser);

router.post('/', placeOrder);
router.get('/', getMyOrders);
router.get('/delivery-eligibility/:pincode', checkDeliveryEligibility);
router.get('/:orderId', getOrderById);
router.post('/:orderId/cancel', cancelOrder);

export default router;
