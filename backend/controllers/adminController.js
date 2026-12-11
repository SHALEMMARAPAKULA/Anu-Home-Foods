// =======================================================
// ANU HOME FOODS - Protected Admin Dashboard & Store Controller
// Every route enforces authenticateUser -> requireAdmin.
// =======================================================

import {
  OrderValidationError,
  AdminValidationError,
  PaymentValidationError,
  getAdminDashboardStatsFromDb,
  getAdminProductsFromDb,
  adminCreateProductInDb,
  adminUpdateProductInDb,
  adminToggleProductStatusInDb,
  adminAddVariantInDb,
  adminUpdateVariantInDb,
  getAllOrdersFromDb,
  getUserOrderByIdFromDb,
  adminUpdateOrderStatusInDb,
  getAdminCustomersFromDb,
  getAdminCustomerOrdersFromDb,
  adminToggleCustomerStatusInDb,
  getAdminPaymentsFromDb,
  getAdminDeliveryZonesFromDb,
  adminCreateDeliveryZoneInDb,
  adminUpdateDeliveryZoneInDb,
  adminMarkCodCollectedInDb,
  getLowStockThresholdFromDb,
  updateLowStockThresholdInDb,
  getAdminInventoryOverviewFromDb,
  adminAdjustVariantStockInDb,
  adminDeactivateOutOfStockVariantsInDb,
  adminGetAllReviewsFromDb,
  adminSetReviewApprovalInDb,
  adminDeleteReviewInDb,
  getAdminAnalyticsFromDb
} from '../config/db.js';

const handleAdminError = (res, err, fallbackMessage) => {
  if (err instanceof AdminValidationError || err instanceof OrderValidationError || err instanceof PaymentValidationError) {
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

export const getAdminDashboard = async (req, res) => {
  try {
    const stats = await getAdminDashboardStatsFromDb();
    return res.json({
      success: true,
      message: 'Admin access verified.',
      admin: req.user,
      stats
    });
  } catch (err) {
    return handleAdminError(res, err, 'Failed to load admin overview.');
  }
};

// ------------------ PRODUCT & VARIANT MANAGEMENT ------------------
export const getAdminProducts = async (req, res) => {
  try {
    const products = await getAdminProductsFromDb();
    return res.json({
      success: true,
      count: products.length,
      data: products
    });
  } catch (err) {
    return handleAdminError(res, err, 'Failed to load admin products.');
  }
};

export const createAdminProduct = async (req, res) => {
  try {
    const product = await adminCreateProductInDb(req.body || {});
    return res.status(201).json({
      success: true,
      message: 'Product created successfully.',
      authorizedBy: req.user.email,
      data: product,
      product
    });
  } catch (err) {
    return handleAdminError(res, err, 'Failed to create product.');
  }
};

export const updateAdminProduct = async (req, res) => {
  try {
    const updated = await adminUpdateProductInDb(req.params.productId, req.body || {});
    return res.json({
      success: true,
      message: 'Product updated successfully.',
      data: updated
    });
  } catch (err) {
    return handleAdminError(res, err, 'Failed to update product.');
  }
};

export const toggleAdminProductStatus = async (req, res) => {
  try {
    const { is_active } = req.body || {};
    if (is_active === undefined) {
      return res.status(400).json({ success: false, message: 'is_active flag is required.' });
    }
    const updated = await adminToggleProductStatusInDb(req.params.productId, is_active);
    return res.json({
      success: true,
      message: `Product ${updated.is_active ? 'activated' : 'deactivated'} successfully.`,
      data: updated
    });
  } catch (err) {
    return handleAdminError(res, err, 'Failed to update product status.');
  }
};

export const addAdminVariant = async (req, res) => {
  try {
    const updatedProduct = await adminAddVariantInDb(req.params.productId, req.body || {});
    return res.status(201).json({
      success: true,
      message: 'Product variant added successfully.',
      data: updatedProduct
    });
  } catch (err) {
    return handleAdminError(res, err, 'Failed to add product variant.');
  }
};

export const updateAdminVariant = async (req, res) => {
  try {
    const updatedProduct = await adminUpdateVariantInDb(
      req.params.productId,
      req.params.variantId,
      req.body || {}
    );
    return res.json({
      success: true,
      message: 'Product variant updated successfully.',
      data: updatedProduct
    });
  } catch (err) {
    return handleAdminError(res, err, 'Failed to update product variant.');
  }
};

// ------------------ ORDER MANAGEMENT ------------------
export const getAdminOrders = async (req, res) => {
  try {
    const orders = await getAllOrdersFromDb();
    return res.json({
      success: true,
      count: orders.length,
      data: orders
    });
  } catch (err) {
    return handleAdminError(res, err, 'Failed to load orders.');
  }
};

export const getAdminOrderDetails = async (req, res) => {
  try {
    const order = await getUserOrderByIdFromDb(req.user.id, req.params.orderId, req.user.role);
    return res.json({
      success: true,
      data: order
    });
  } catch (err) {
    return handleAdminError(res, err, 'Failed to load order details.');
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
    return handleAdminError(res, err, 'Failed to update order status.');
  }
};

// ------------------ CUSTOMER MANAGEMENT ------------------
export const getAdminUsers = async (req, res) => {
  try {
    const customers = await getAdminCustomersFromDb();
    return res.json({
      success: true,
      count: customers.length,
      data: customers
    });
  } catch (err) {
    return handleAdminError(res, err, 'Failed to load customers.');
  }
};

export const getAdminCustomerOrders = async (req, res) => {
  try {
    const result = await getAdminCustomerOrdersFromDb(req.params.userId);
    return res.json({
      success: true,
      customer: result.customer,
      count: result.orders.length,
      data: result.orders
    });
  } catch (err) {
    return handleAdminError(res, err, 'Failed to load customer orders.');
  }
};

export const toggleAdminCustomerStatus = async (req, res) => {
  try {
    const { is_active } = req.body || {};
    if (is_active === undefined) {
      return res.status(400).json({ success: false, message: 'is_active flag is required.' });
    }
    const updated = await adminToggleCustomerStatusInDb(
      req.params.userId,
      is_active,
      req.user.id
    );
    return res.json({
      success: true,
      message: `Account ${updated.is_active ? 'activated' : 'deactivated'} successfully.`,
      data: updated
    });
  } catch (err) {
    return handleAdminError(res, err, 'Failed to update customer status.');
  }
};

// ------------------ PAYMENTS & DELIVERY MANAGEMENT ------------------
export const getAdminPayments = async (req, res) => {
  try {
    const payments = await getAdminPaymentsFromDb();
    return res.json({
      success: true,
      count: payments.length,
      data: payments
    });
  } catch (err) {
    return handleAdminError(res, err, 'Failed to load payment records.');
  }
};

export const markAdminCodCollected = async (req, res) => {
  try {
    const updatedOrder = await adminMarkCodCollectedInDb(req.params.orderId);
    return res.json({
      success: true,
      message: 'COD payment marked as collected.',
      data: updatedOrder
    });
  } catch (err) {
    return handleAdminError(res, err, 'Failed to mark COD payment as collected.');
  }
};

export const getAdminDeliveryZones = async (req, res) => {
  try {
    const zones = await getAdminDeliveryZonesFromDb();
    return res.json({
      success: true,
      count: zones.length,
      data: zones
    });
  } catch (err) {
    return handleAdminError(res, err, 'Failed to load delivery zones.');
  }
};

export const createAdminDeliveryZone = async (req, res) => {
  try {
    const zone = await adminCreateDeliveryZoneInDb(req.body || {});
    return res.status(201).json({
      success: true,
      message: 'Delivery zone created successfully.',
      data: zone
    });
  } catch (err) {
    return handleAdminError(res, err, 'Failed to create delivery zone.');
  }
};

export const updateAdminDeliveryZone = async (req, res) => {
  try {
    const updated = await adminUpdateDeliveryZoneInDb(req.params.zoneId, req.body || {});
    return res.json({
      success: true,
      message: 'Delivery zone updated successfully.',
      data: updated
    });
  } catch (err) {
    return handleAdminError(res, err, 'Failed to update delivery zone.');
  }
};

// ------------------ INVENTORY MANAGEMENT ------------------
export const getAdminInventory = async (req, res) => {
  try {
    const overview = await getAdminInventoryOverviewFromDb();
    return res.json({
      success: true,
      ...overview
    });
  } catch (err) {
    return handleAdminError(res, err, 'Failed to load inventory overview.');
  }
};

export const updateAdminInventorySettings = async (req, res) => {
  try {
    const rawThreshold = req.body?.low_stock_threshold ?? req.body?.lowStockThreshold;
    const threshold = await updateLowStockThresholdInDb(rawThreshold);
    const overview = await getAdminInventoryOverviewFromDb();
    return res.json({
      success: true,
      message: `Low-stock threshold updated to ${threshold}.`,
      low_stock_threshold: threshold,
      ...overview
    });
  } catch (err) {
    return handleAdminError(res, err, 'Failed to update inventory threshold settings.');
  }
};

export const adjustAdminInventoryStock = async (req, res) => {
  try {
    const result = await adminAdjustVariantStockInDb(req.params.variantId, req.body || {});
    return res.json({
      success: true,
      message: 'Variant inventory updated successfully.',
      data: result.updatedItem,
      overview: result.overview
    });
  } catch (err) {
    return handleAdminError(res, err, 'Failed to update variant inventory.');
  }
};

export const deactivateOutOfStockVariants = async (req, res) => {
  try {
    const productId = req.body?.productId || null;
    const result = await adminDeactivateOutOfStockVariantsInDb(productId);
    return res.json({
      success: true,
      message: `${result.deactivatedCount} out-of-stock variant(s) deactivated.`,
      deactivatedCount: result.deactivatedCount,
      overview: result.overview
    });
  } catch (err) {
    return handleAdminError(res, err, 'Failed to deactivate out-of-stock variants.');
  }
};

// ------------------ REVIEW MODERATION MANAGEMENT ------------------
export const getAdminReviews = async (req, res) => {
  try {
    const data = await adminGetAllReviewsFromDb();
    return res.json({
      success: true,
      ...data
    });
  } catch (err) {
    return handleAdminError(res, err, 'Failed to load reviews for moderation.');
  }
};

export const toggleAdminReviewStatus = async (req, res) => {
  try {
    if (req.body?.is_approved === undefined) {
      throw new AdminValidationError('is_approved boolean field is required.', 400, 'INVALID_REVIEW_STATUS');
    }
    const updated = await adminSetReviewApprovalInDb(req.params.reviewId, Boolean(req.body.is_approved));
    const overview = await adminGetAllReviewsFromDb();
    return res.json({
      success: true,
      message: updated.is_approved ? 'Review approved and visible on storefront.' : 'Review hidden from storefront.',
      data: updated,
      stats: overview.stats
    });
  } catch (err) {
    return handleAdminError(res, err, 'Failed to update review visibility.');
  }
};

export const deleteAdminReview = async (req, res) => {
  try {
    const removed = await adminDeleteReviewInDb(req.params.reviewId);
    const overview = await adminGetAllReviewsFromDb();
    return res.json({
      success: true,
      message: 'Review removed permanently.',
      removed,
      stats: overview.stats
    });
  } catch (err) {
    return handleAdminError(res, err, 'Failed to delete review.');
  }
};

// ------------------ ANALYTICS & REPORTING ------------------
export const getAdminAnalytics = async (req, res) => {
  try {
    const { range, startDate, endDate } = req.query || {};
    const analytics = await getAdminAnalyticsFromDb({ range, startDate, endDate });
    return res.json({
      success: true,
      ...analytics
    });
  } catch (err) {
    return handleAdminError(res, err, 'Failed to load store analytics.');
  }
};
