import {
  ORDERS_DB,
  CartValidationError,
  validateOrderItemsStockAndPrice
} from '../config/db.js';

// Place New Pickle Order
export const placeOrder = async (req, res) => {
  try {
    const { customer, items, couponCode } = req.body || {};

    if (!customer || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Invalid order payload' });
    }

    // Re-check stock and compute authoritative prices from database/catalog
    const { items: validatedItems, subtotal } = await validateOrderItemsStockAndPrice(items);

    const normalizedCoupon = typeof couponCode === 'string' ? couponCode.trim().toUpperCase() : '';
    const discountAmount = normalizedCoupon === 'ANU10' ? Math.round(subtotal * 0.1) : 0;
    const afterDiscount = subtotal - discountAmount;
    const shippingFee = afterDiscount >= 500 || afterDiscount === 0 ? 0 : 50;
    const totalAmount = Number((afterDiscount + shippingFee).toFixed(2));

    const orderId = `AHF-${Math.floor(100000 + Math.random() * 900000)}`;
    const newOrder = {
      orderId,
      customer,
      items: validatedItems,
      subtotal,
      discountAmount,
      shippingFee,
      total_amount: totalAmount,
      status: 'Placed',
      createdAt: new Date().toISOString()
    };

    ORDERS_DB.push(newOrder);

    return res.status(201).json({
      success: true,
      message: 'Order placed successfully!',
      orderId,
      data: newOrder
    });
  } catch (err) {
    if (err instanceof CartValidationError) {
      return res.status(err.status).json({
        success: false,
        code: err.code,
        message: err.message,
        ...(err.availableStock !== undefined ? { availableStock: err.availableStock } : {})
      });
    }
    console.error('placeOrder Error:', err);
    return res.status(500).json({ success: false, message: 'Failed to place order.' });
  }
};

// Get Order Details by Order ID
export const getOrderById = (req, res) => {
  const { orderId } = req.params;
  const order = ORDERS_DB.find(o => o.orderId === orderId);

  if (!order) {
    return res.status(404).json({ success: false, message: 'Order not found' });
  }

  res.json({ success: true, data: order });
};
