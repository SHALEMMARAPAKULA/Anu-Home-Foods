// =======================================================
// ANU HOME FOODS - Verified Customer Reviews Controller
// Security: Never trust userId from frontend; always use req.user.id.
// =======================================================

import {
  ReviewValidationError,
  getProductReviewsFromDb,
  createProductReviewInDb,
  updateOwnReviewInDb
} from '../config/db.js';

const handleReviewError = (res, err, fallbackMessage) => {
  if (err instanceof ReviewValidationError) {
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

export const getProductReviews = async (req, res) => {
  try {
    const data = await getProductReviewsFromDb(req.params.productId, req.user?.id || null);
    return res.json({
      success: true,
      ...data
    });
  } catch (err) {
    return handleReviewError(res, err, 'Failed to load product reviews.');
  }
};

export const createReview = async (req, res) => {
  try {
    const userId = req.user?.id;
    const result = await createProductReviewInDb(userId, req.body || {});
    return res.status(201).json({
      success: true,
      message: 'Thank you! Your verified review has been published.',
      review: result.review,
      summary: result.summary
    });
  } catch (err) {
    return handleReviewError(res, err, 'Failed to submit review.');
  }
};

export const updateOwnReview = async (req, res) => {
  try {
    const userId = req.user?.id;
    const result = await updateOwnReviewInDb(userId, req.params.reviewId, req.body || {});
    return res.json({
      success: true,
      message: 'Your review has been updated.',
      review: result.review,
      summary: result.summary
    });
  } catch (err) {
    return handleReviewError(res, err, 'Failed to update review.');
  }
};
