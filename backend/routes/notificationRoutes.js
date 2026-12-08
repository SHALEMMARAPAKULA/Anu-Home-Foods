// =======================================================
// ANU HOME FOODS - Order Notifications REST API Routes
// =======================================================

import express from 'express';
import { authenticateUser } from '../middleware/authMiddleware.js';
import {
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead
} from '../controllers/notificationController.js';

const router = express.Router();

// Strictly require authenticated user; users can only access their own notifications
router.use(authenticateUser);

router.get('/', getNotifications);
router.put('/read-all', markAllNotificationsRead);
router.put('/:id/read', markNotificationRead);

export default router;
