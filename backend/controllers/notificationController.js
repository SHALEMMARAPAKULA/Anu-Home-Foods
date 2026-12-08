// =======================================================
// ANU HOME FOODS - Order Notifications REST API Controller
// Strictly enforces authenticated user ownership via req.user.id.
// =======================================================

import {
  NotificationValidationError,
  getUserNotificationsFromDb,
  markNotificationAsReadInDb,
  markAllNotificationsAsReadInDb
} from '../config/db.js';

const handleNotificationError = (res, err, fallbackMessage) => {
  if (err instanceof NotificationValidationError) {
    return res.status(err.status).json({
      success: false,
      code: err.code,
      message: err.message
    });
  }
  console.error(fallbackMessage, err);
  return res.status(500).json({
    success: false,
    message: fallbackMessage
  });
};

// GET /api/notifications - List current user's notifications + unread count
export const getNotifications = async (req, res) => {
  try {
    const { notifications, unreadCount } = await getUserNotificationsFromDb(req.user.id);
    return res.json({
      success: true,
      unreadCount,
      count: notifications.length,
      data: notifications
    });
  } catch (err) {
    return handleNotificationError(res, err, 'Failed to fetch notifications.');
  }
};

// PUT /api/notifications/:id/read - Mark single notification as read (ownership checked)
export const markNotificationRead = async (req, res) => {
  try {
    const { notification, unreadCount } = await markNotificationAsReadInDb(req.user.id, req.params.id);
    return res.json({
      success: true,
      message: 'Notification marked as read.',
      unreadCount,
      data: notification
    });
  } catch (err) {
    return handleNotificationError(res, err, 'Failed to mark notification as read.');
  }
};

// PUT /api/notifications/read-all - Mark all notifications of authenticated user as read
export const markAllNotificationsRead = async (req, res) => {
  try {
    const { notifications, unreadCount } = await markAllNotificationsAsReadInDb(req.user.id);
    return res.json({
      success: true,
      message: 'All notifications marked as read.',
      unreadCount,
      data: notifications
    });
  } catch (err) {
    return handleNotificationError(res, err, 'Failed to mark all notifications as read.');
  }
};
