// =======================================================
// ANU HOME FOODS - Protected Admin API Routes (/api/admin)
// Enforces authenticateUser -> requireAdmin on every route.
// =======================================================

import express from 'express';
import { authenticateUser } from '../middleware/authMiddleware.js';
import { requireAdmin } from '../middleware/adminMiddleware.js';
import {
  getAdminDashboard,
  getAdminProducts,
  createAdminProduct,
  updateAdminProduct,
  toggleAdminProductStatus,
  addAdminVariant,
  updateAdminVariant,
  getAdminOrders,
  getAdminOrderDetails,
  updateAdminOrderStatus,
  getAdminUsers,
  getAdminCustomerOrders,
  toggleAdminCustomerStatus,
  getAdminPayments,
  markAdminCodCollected,
  getAdminDeliveryZones,
  createAdminDeliveryZone,
  updateAdminDeliveryZone,
  getAdminInventory,
  updateAdminInventorySettings,
  adjustAdminInventoryStock,
  deactivateOutOfStockVariants,
  getAdminReviews,
  toggleAdminReviewStatus,
  deleteAdminReview,
  getAdminAnalytics
} from '../controllers/adminController.js';

const router = express.Router();

// Protect all /api/admin/* routes independently on the backend
router.use(authenticateUser, requireAdmin);

router.get('/dashboard', getAdminDashboard);

// Product & variant management
router.get('/products', getAdminProducts);
router.post('/products', createAdminProduct);
router.put('/products/:productId', updateAdminProduct);
router.patch('/products/:productId/status', toggleAdminProductStatus);
router.post('/products/:productId/variants', addAdminVariant);
router.put('/products/:productId/variants/:variantId', updateAdminVariant);

// Order management
router.get('/orders', getAdminOrders);
router.get('/orders/:orderId', getAdminOrderDetails);
router.put('/orders/:orderId/status', updateAdminOrderStatus);

// Customer management (alias /users and /customers)
router.get('/users', getAdminUsers);
router.get('/customers', getAdminUsers);
router.get('/customers/:userId/orders', getAdminCustomerOrders);
router.put('/customers/:userId/status', toggleAdminCustomerStatus);

// Payments & delivery zone management
router.get('/payments', getAdminPayments);
router.post('/payments/:orderId/cod-collected', markAdminCodCollected);
router.get('/delivery', getAdminDeliveryZones);
router.post('/delivery', createAdminDeliveryZone);
router.put('/delivery/:zoneId', updateAdminDeliveryZone);

// Inventory management
router.get('/inventory', getAdminInventory);
router.put('/inventory/settings', updateAdminInventorySettings);
router.patch('/inventory/variants/:variantId', adjustAdminInventoryStock);
router.post('/inventory/deactivate-out-of-stock', deactivateOutOfStockVariants);

// Reviews & Ratings Moderation
router.get('/reviews', getAdminReviews);
router.patch('/reviews/:reviewId/status', toggleAdminReviewStatus);
router.delete('/reviews/:reviewId', deleteAdminReview);

// Analytics & Reports
router.get('/analytics', getAdminAnalytics);

export default router;
