import {
  OrderValidationError,
  getActiveDeliveryZonesFromDb,
  checkDeliveryEligibilityByPincode,
  createOrderFromUserCartInDb,
  getUserOrdersFromDb,
  getUserOrderByIdFromDb,
  cancelUserOrderInDb
} from '../config/db.js';

const handleOrderError = (res, err, fallbackMessage) => {
  if (err instanceof OrderValidationError) {
    return res.status(err.status).json({
      success: false,
      code: err.code,
      message: err.message,
      ...(err.availableStock !== undefined ? { availableStock: err.availableStock } : {})
    });
  }
  console.error(fallbackMessage, err);
  return res.status(500).json({ success: false, message: fallbackMessage });
};

// POST /api/orders - Create secure transactional order from authenticated user's cart
export const placeOrder = async (req, res) => {
  try {
    // Never trust userId, subtotal, price, discountAmount, or total_amount from frontend
    const userId = req.user.id;
    const { customer, paymentMethod, couponCode, idempotencyKey } = req.body || {};
    const headerIdempotency = req.headers['x-idempotency-key'];

    const { duplicate, order } = await createOrderFromUserCartInDb(userId, {
      customer: customer || {},
      paymentMethod: paymentMethod || customer?.paymentMethod || 'COD',
      couponCode,
      idempotencyKey: headerIdempotency || idempotencyKey || null
    });

    return res.status(duplicate ? 200 : 201).json({
      success: true,
      duplicate,
      message: duplicate
        ? 'Order already placed for this checkout request.'
        : 'Order placed successfully! Fresh pickles are being prepared.',
      orderId: order.order_id,
      data: order
    });
  } catch (err) {
    return handleOrderError(res, err, 'Failed to place order.');
  }
};

// GET /api/orders - List only the authenticated customer's orders
export const getMyOrders = async (req, res) => {
  try {
    const orders = await getUserOrdersFromDb(req.user.id);
    return res.json({
      success: true,
      count: orders.length,
      data: orders
    });
  } catch (err) {
    return handleOrderError(res, err, 'Failed to fetch orders.');
  }
};

// GET /api/orders/:orderId - View single order details (ownership enforced)
export const getOrderById = async (req, res) => {
  try {
    const order = await getUserOrderByIdFromDb(req.user.id, req.params.orderId, req.user.role);
    return res.json({ success: true, data: order });
  } catch (err) {
    return handleOrderError(res, err, 'Failed to fetch order details.');
  }
};

// POST /api/orders/:orderId/cancel - Cancel order where allowed and restore stock
export const cancelOrder = async (req, res) => {
  try {
    const order = await cancelUserOrderInDb(req.user.id, req.params.orderId, req.user.role);
    return res.json({
      success: true,
      message: 'Order cancelled successfully.',
      data: order
    });
  } catch (err) {
    return handleOrderError(res, err, 'Failed to cancel order.');
  }
};

// GET /api/orders/delivery-eligibility/:pincode - Check delivery coverage, fee, and ETA
export const checkDeliveryEligibility = async (req, res) => {
  try {
    const zone = await checkDeliveryEligibilityByPincode(req.params.pincode);
    return res.json({ success: true, data: zone });
  } catch (err) {
    return handleOrderError(res, err, 'Failed to check delivery eligibility.');
  }
};

// GET /api/orders/delivery-zones - List currently active local delivery zones
export const getActiveDeliveryZones = async (req, res) => {
  try {
    const zones = await getActiveDeliveryZonesFromDb();
    return res.json({ success: true, count: zones.length, data: zones });
  } catch (err) {
    return handleOrderError(res, err, 'Failed to load delivery zones.');
  }
};
