// =======================================================
// ANU HOME FOODS - Persistent Cart REST API Controller
// =======================================================

import {
  getUserActiveCartFromDb,
  saveUserCartToDb,
  mergeUserCartInDb,
  clearUserCartInDb
} from '../config/db.js';

// GET /api/cart - Get user cart
export const getCart = async (req, res) => {
  try {
    const userId = req.user.id;
    const items = await getUserActiveCartFromDb(userId);
    return res.json({
      success: true,
      data: items
    });
  } catch (err) {
    console.error('getCart Error:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve user cart.'
    });
  }
};

// POST /api/cart/sync - Sync active cart
export const syncCart = async (req, res) => {
  try {
    const userId = req.user.id;
    const { items } = req.body;
    const savedItems = await saveUserCartToDb(userId, items || []);
    return res.json({
      success: true,
      message: 'Cart synchronized successfully.',
      data: savedItems
    });
  } catch (err) {
    console.error('syncCart Error:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to sync cart.'
    });
  }
};

// POST /api/cart/merge - Merge guest cart with user persistent cart
export const mergeCart = async (req, res) => {
  try {
    const userId = req.user.id;
    const { guestItems } = req.body;
    const mergedItems = await mergeUserCartInDb(userId, guestItems || []);
    return res.json({
      success: true,
      message: 'Cart merged successfully.',
      data: mergedItems
    });
  } catch (err) {
    console.error('mergeCart Error:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to merge cart.'
    });
  }
};

// DELETE /api/cart - Clear user cart
export const clearCart = async (req, res) => {
  try {
    const userId = req.user.id;
    await clearUserCartInDb(userId);
    return res.json({
      success: true,
      message: 'User cart cleared successfully.'
    });
  } catch (err) {
    console.error('clearCart Error:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to clear user cart.'
    });
  }
};
