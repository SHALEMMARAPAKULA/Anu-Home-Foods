// =======================================================
// ANU HOME FOODS - Protected Admin Authorization Controller
// Minimal RBAC-protected endpoints (full admin UI deferred).
// =======================================================

import {
  PRODUCTS_DB,
  USERS_DB,
  ORDERS_DB,
  OrderValidationError,
  getAllOrdersFromDb,
  getAllUsersFromDb,
  adminUpdateOrderStatusInDb
} from '../config/db.js';

export const getAdminDashboard = async (req, res) => {
  try {
    const [orders, users] = await Promise.all([
      getAllOrdersFromDb(),
      getAllUsersFromDb()
    ]);

    return res.json({
      success: true,
      message: 'Admin access verified.',
      admin: req.user,
      stats: {
        productsCount: PRODUCTS_DB.length,
        ordersCount: Array.isArray(orders) ? orders.length : ORDERS_DB.length,
        usersCount: Array.isArray(users) ? users.length : USERS_DB.length
      }
    });
  } catch (err) {
    console.error('getAdminDashboard Error:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to load admin overview.'
    });
  }
};

export const getAdminOrders = async (req, res) => {
  try {
    const orders = await getAllOrdersFromDb();
    return res.json({
      success: true,
      count: orders.length,
      data: orders
    });
  } catch (err) {
    console.error('getAdminOrders Error:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to load orders.'
    });
  }
};

export const updateAdminOrderStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { orderStatus, paymentStatus, estimatedDelivery } = req.body || {};
    const updatedOrder = await adminUpdateOrderStatusInDb(orderId, {
      orderStatus,
      paymentStatus,
      estimatedDelivery
    });
    return res.json({
      success: true,
      message: 'Order status updated successfully.',
      data: updatedOrder
    });
  } catch (err) {
    if (err instanceof OrderValidationError) {
      return res.status(err.status).json({
        success: false,
        code: err.code,
        message: err.message
      });
    }
    console.error('updateAdminOrderStatus Error:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to update order status.'
    });
  }
};

export const getAdminUsers = async (req, res) => {
  try {
    const users = await getAllUsersFromDb();
    return res.json({
      success: true,
      count: users.length,
      data: users
    });
  } catch (err) {
    console.error('getAdminUsers Error:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to load users.'
    });
  }
};

export const createAdminProduct = async (req, res) => {
  const { name, price } = req.body || {};
  if (!name || price === undefined) {
    return res.status(400).json({
      success: false,
      message: 'Product name and price are required.'
    });
  }

  return res.status(201).json({
    success: true,
    message: 'Admin product authorization verified.',
    authorizedBy: req.user.email,
    product: { name, price }
  });
};
