// =======================================================
// ANU HOME FOODS - Persistent Wishlist REST API Controller
// =======================================================

import {
  WishlistValidationError,
  getUserWishlistFromDb,
  addWishlistItemToDb,
  removeWishlistItemFromDb
} from '../config/db.js';

const handleWishlistError = (res, err, fallbackMessage) => {
  if (err instanceof WishlistValidationError) {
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

// GET /api/wishlist - Get authenticated user's persistent wishlist
export const getWishlist = async (req, res) => {
  try {
    const userId = req.user.id;
    const items = await getUserWishlistFromDb(userId);
    return res.json({
      success: true,
      count: items.length,
      data: items
    });
  } catch (err) {
    return handleWishlistError(res, err, 'Failed to load wishlist.');
  }
};

// POST /api/wishlist - Add product to authenticated user's persistent wishlist
export const addToWishlist = async (req, res) => {
  try {
    // Always derive user identity strictly from verified JWT token, never req.body.userId
    const userId = req.user.id;
    const { productId } = req.body || {};

    const { duplicate, items } = await addWishlistItemToDb(userId, productId);

    return res.status(duplicate ? 200 : 201).json({
      success: true,
      duplicate,
      message: duplicate
        ? 'Product is already in your wishlist.'
        : 'Product added to wishlist.',
      count: items.length,
      data: items
    });
  } catch (err) {
    return handleWishlistError(res, err, 'Failed to add product to wishlist.');
  }
};

// DELETE /api/wishlist/:productId - Remove product from authenticated user's wishlist
export const removeFromWishlist = async (req, res) => {
  try {
    const userId = req.user.id;
    const { productId } = req.params;

    const items = await removeWishlistItemFromDb(userId, productId);
    return res.json({
      success: true,
      message: 'Product removed from wishlist.',
      count: items.length,
      data: items
    });
  } catch (err) {
    return handleWishlistError(res, err, 'Failed to remove product from wishlist.');
  }
};
