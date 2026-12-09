// =======================================================
// ANU HOME FOODS - Secure Razorpay Payment Controller
// Secret keys are strictly backend-only (process.env).
// =======================================================

import {
  OrderValidationError,
  PaymentValidationError,
  createGatewayOrderForOrderInDb,
  verifyRazorpayPaymentInDb,
  recordRazorpayFailureInDb,
  processRazorpayWebhookInDb
} from '../config/db.js';
import {
  getRazorpayConfig,
  createRazorpayGatewayOrder,
  verifyRazorpayPaymentSignature,
  verifyRazorpayWebhookSignature,
  fetchRazorpayPaymentDetails
} from '../services/razorpayService.js';

const handlePaymentError = (res, err, fallbackMessage) => {
  if (err instanceof PaymentValidationError || err instanceof OrderValidationError) {
    return res.status(err.status).json({
      success: false,
      code: err.code,
      message: err.message
    });
  }
  console.error(fallbackMessage, err);
  return res.status(err.gatewayStatus || 500).json({
    success: false,
    message: err.message || fallbackMessage
  });
};

// POST /api/payments/create-order (Authenticated Customer)
export const createPaymentOrder = async (req, res) => {
  try {
    const { orderId } = req.body || {};
    const cfg = getRazorpayConfig();

    const gatewayPayload = await createGatewayOrderForOrderInDb(
      req.user.id,
      orderId,
      createRazorpayGatewayOrder
    );

    return res.json({
      success: true,
      keyId: cfg.keyId,
      isTestMode: cfg.isTestMode,
      ...gatewayPayload
    });
  } catch (err) {
    return handlePaymentError(res, err, 'Failed to initialize Razorpay payment order.');
  }
};

// POST /api/payments/verify (Authenticated Customer)
export const verifyPayment = async (req, res) => {
  try {
    const {
      orderId,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      amount,
      currency,
      paymentMethod
    } = req.body || {};

    const result = await verifyRazorpayPaymentInDb(
      req.user.id,
      {
        orderId,
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature,
        amount,
        currency,
        paymentMethod
      },
      {
        verifySignatureFn: verifyRazorpayPaymentSignature,
        fetchPaymentFn: fetchRazorpayPaymentDetails
      }
    );

    return res.json({
      success: true,
      message: 'Payment verified and completed successfully.',
      data: result
    });
  } catch (err) {
    return handlePaymentError(res, err, 'Failed to verify Razorpay payment.');
  }
};

// POST /api/payments/failure (Authenticated Customer)
export const recordPaymentFailure = async (req, res) => {
  try {
    const { orderId, razorpay_order_id, razorpay_payment_id, reason } = req.body || {};
    const updatedOrder = await recordRazorpayFailureInDb(req.user.id, {
      orderId,
      razorpay_order_id,
      razorpay_payment_id,
      reason
    });

    return res.json({
      success: true,
      message: 'Payment failure recorded. You can retry payment anytime.',
      data: updatedOrder
    });
  } catch (err) {
    return handlePaymentError(res, err, 'Failed to record payment failure.');
  }
};

// POST /api/payments/webhook (Razorpay Server-to-Server Webhook)
export const handlePaymentWebhook = async (req, res) => {
  try {
    const signature = req.headers['x-razorpay-signature'];
    const eventId = req.headers['x-razorpay-event-id'] || null;

    const result = await processRazorpayWebhookInDb({
      eventId,
      body: req.body || {},
      rawBody: req.rawBody ?? JSON.stringify(req.body || {}),
      signature,
      verifyWebhookFn: verifyRazorpayWebhookSignature
    });

    return res.status(200).json({
      success: true,
      ...result
    });
  } catch (err) {
    return handlePaymentError(res, err, 'Webhook verification failed.');
  }
};
