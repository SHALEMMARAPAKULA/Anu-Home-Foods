// =======================================================
// ANU HOME FOODS - Persistent Cart REST API Controller
// =======================================================

import {
  CartValidationError,
  getUserActiveCartFromDb,
  addCartItemInDb,
  updateCartItemQuantityInDb,
  removeCartItemInDb,
  saveUserCartToDb,
  mergeUserCartInDb,
  clearUserCartInDb
} from '../config/db.js';

const handleCartError = (res, err, fallbackMessage) => {
  if (err instanceof CartValidationError) {
    return res.status(err.status).json({
      success: false,
      code: err.code,
      message: err.message,
      ...(err.availableStock !== undefined ? { availableStock: err.availableStock } : {})
    });
  }
  console.error(fallbackMessage, err);
  return res.status(500).json({
    success: false,
    message: fallbackMessage
  });
};

const summarizeCart = (items) => {
  const subtotal = items.reduce((sum, item) => sum + Number(item.unitPrice) * Number(item.quantity), 0);
  const totalItems = items.reduce((sum, item) => sum + Number(item.quantity), 0);
  return {
    subtotal: Number(subtotal.toFixed(2)),
    totalItems
  };
};

// GET /api/cart - Get user cart
export const getCart = async (req, res) => {
  try {
    const userId = req.user.id;
    const items = await getUserActiveCartFromDb(userId);
    return res.json({
      success: true,
      data: items,
      ...summarizeCart(items)
    });
  } catch (err) {
    return handleCartError(res, err, 'Failed to retrieve user cart.');
  }
};

// POST /api/cart/items - Add item to persistent cart
export const addCartItem = async (req, res) => {
  try {
    const userId = req.user.id;
    const { productId, variantId, selectedWeight, quantity } = req.body || {};
    // Intentionally ignore any client-supplied price/unitPrice; backend resolves from DB
    const items = await addCartItemInDb(userId, {
      productId,
      variantId,
      selectedWeight,
      quantity: quantity === undefined ? 1 : quantity
    });
    return res.status(201).json({
      success: true,
      message: 'Item added to cart.',
      data: items,
      ...summarizeCart(items)
    });
  } catch (err) {
    return handleCartError(res, err, 'Failed to add item to cart.');
  }
};

// PUT /api/cart/items/:itemId - Update quantity of a persistent cart item
export const updateCartItem = async (req, res) => {
  try {
    const userId = req.user.id;
    const { itemId } = req.params;
    const { quantity } = req.body || {};
    const items = await updateCartItemQuantityInDb(userId, itemId, quantity);
    return res.json({
      success: true,
      message: 'Cart item updated.',
      data: items,
      ...summarizeCart(items)
    });
  } catch (err) {
    return handleCartError(res, err, 'Failed to update cart item.');
  }
};

// DELETE /api/cart/items/:itemId - Remove a persistent cart item
export const deleteCartItem = async (req, res) => {
  try {
    const userId = req.user.id;
    const { itemId } = req.params;
    const items = await removeCartItemInDb(userId, itemId);
    return res.json({
      success: true,
      message: 'Item removed from cart.',
      data: items,
      ...summarizeCart(items)
    });
  } catch (err) {
    return handleCartError(res, err, 'Failed to remove item from cart.');
  }
};

// POST /api/cart/sync - Sync active cart (with full server-side validation)
export const syncCart = async (req, res) => {
  try {
    const userId = req.user.id;
    const { items } = req.body || {};
    const savedItems = await saveUserCartToDb(userId, items || []);
    return res.json({
      success: true,
      message: 'Cart synchronized successfully.',
      data: savedItems,
      ...summarizeCart(savedItems)
    });
  } catch (err) {
    return handleCartError(res, err, 'Failed to sync cart.');
  }
};

// POST /api/cart/merge - Merge guest cart with user persistent cart
export const mergeCart = async (req, res) => {
  try {
    const userId = req.user.id;
    const { guestItems } = req.body || {};
    const { items, warnings } = await mergeUserCartInDb(userId, guestItems || []);
    return res.json({
      success: true,
      message: 'Cart merged successfully.',
      data: items,
      warnings,
      ...summarizeCart(items)
    });
  } catch (err) {
    return handleCartError(res, err, 'Failed to merge cart.');
  }
};

// DELETE /api/cart - Clear user cart
export const clearCart = async (req, res) => {
  try {
    const userId = req.user.id;
    await clearUserCartInDb(userId);
    return res.json({
      success: true,
      message: 'User cart cleared successfully.',
      data: [],
      subtotal: 0,
      totalItems: 0
    });
  } catch (err) {
    return handleCartError(res, err, 'Failed to clear user cart.');
  }
};
