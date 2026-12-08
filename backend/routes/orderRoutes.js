import express from 'express';
import { authenticateUser } from '../middleware/authMiddleware.js';
import {
  placeOrder,
  getMyOrders,
  getOrderById,
  cancelOrder,
  checkDeliveryEligibility,
  getActiveDeliveryZones
} from '../controllers/orderController.js';

const router = express.Router();

// Public delivery zone coverage checks (fee & bulk threshold remain calculated server-side)
router.get('/delivery-zones', getActiveDeliveryZones);
router.get('/delivery-eligibility/:pincode', checkDeliveryEligibility);

// Require verified authentication for checkout & customer order management
router.use(authenticateUser);

router.post('/', placeOrder);
router.get('/', getMyOrders);
router.get('/:orderId', getOrderById);
router.post('/:orderId/cancel', cancelOrder);

export default router;
