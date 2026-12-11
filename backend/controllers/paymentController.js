// =======================================================
// ANU HOME FOODS - Secure PayU Payment Controller
// Merchant Salt / Webhook Secret are strictly backend-only.
// =======================================================

import {
  OrderValidationError,
  PaymentValidationError,
  createPayuCheckoutSessionInDb,
  handlePayuCallbackInDb,
  verifyPayuOrderByCustomerInDb,
  recordPayuFailureInDb,
  processPayuWebhookInDb
} from '../config/db.js';
import {
  getPayuConfig,
  buildPayuHostedCheckoutRequest,
  verifyPayuReverseHash,
  verifyPayuWebhookSignature,
  verifyPayuTransactionApi
} from '../services/payuService.js';

const handlePaymentError = (res, err, fallbackMessage) => {
  if (err instanceof PaymentValidationError || err instanceof OrderValidationError) {
    return res.status(err.status).json({
      success: false,
      code: err.code,
      message: err.message
    });
  }
  console.error(fallbackMessage, err.message);
  return res.status(err.gatewayStatus || 500).json({
    success: false,
    message: process.env.NODE_ENV === 'production' ? fallbackMessage : (err.message || fallbackMessage)
  });
};

const isAllowedFrontendOrigin = (urlStr) => {
  if (!urlStr || typeof urlStr !== 'string') return false;
  try {
    const parsed = new URL(urlStr.trim());
    if (!['http:', 'https:'].includes(parsed.protocol)) return false;
    const configured = [process.env.FRONTEND_URL, process.env.CORS_ORIGIN]
      .filter(Boolean)
      .flatMap(val => val.split(',').map(s => s.trim()).filter(Boolean));
    if (configured.some(origin => {
      try {
        return parsed.origin === new URL(origin).origin;
      } catch {
        return false;
      }
    })) {
      return true;
    }
    if (/^(localhost|127\.0\.0\.1)$/i.test(parsed.hostname)) return true;
    if (/^anu-home-foods[a-z0-9-]*\.vercel\.app$/i.test(parsed.hostname)) return true;
    return false;
  } catch {
    return false;
  }
};

const resolveBackendBaseUrl = (req) => {
  if (process.env.BACKEND_URL) {
    return String(process.env.BACKEND_URL).replace(/\/+$/, '');
  }
  const proto = String(req.headers['x-forwarded-proto'] || req.protocol || 'http').split(',')[0].trim();
  const host = String(req.headers['x-forwarded-host'] || req.get('host') || 'localhost:5000').split(',')[0].trim();
  return `${proto}://${host}`;
};

const decodeCandidateOrigin = (rawVal) => {
  if (!rawVal || typeof rawVal !== 'string') return null;
  const trimmed = rawVal.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  try {
    const decoded = Buffer.from(trimmed, 'base64url').toString('utf8');
    if (/^https?:\/\//i.test(decoded)) return decoded;
  } catch {
    // ignore invalid base64url
  }
  return null;
};

const resolveFrontendBaseUrl = (req, candidateOrigin = null) => {
  const normalizedCandidate = decodeCandidateOrigin(candidateOrigin);
  if (normalizedCandidate && isAllowedFrontendOrigin(normalizedCandidate)) {
    return new URL(normalizedCandidate).origin;
  }
  const reqOrigin = req.headers.origin;
  if (reqOrigin && isAllowedFrontendOrigin(reqOrigin)) {
    return new URL(reqOrigin).origin;
  }
  if (process.env.FRONTEND_URL) {
    return String(process.env.FRONTEND_URL).split(',')[0].trim().replace(/\/+$/, '');
  }
  return 'http://localhost:3000';
};

// POST /api/payments/create-order (Authenticated Customer)
export const createPaymentOrder = async (req, res) => {
  try {
    const { orderId } = req.body || {};
    const backendBase = resolveBackendBaseUrl(req);
    const frontendOrigin = resolveFrontendBaseUrl(req, req.body?.frontendOrigin);

    const session = await createPayuCheckoutSessionInDb(req.user.id, orderId, {
      surl: `${backendBase}/api/payments/payu/success`,
      furl: `${backendBase}/api/payments/payu/failure`,
      frontendOrigin,
      buildRequestFn: buildPayuHostedCheckoutRequest
    });

    return res.json({
      success: true,
      ...session
    });
  } catch (err) {
    return handlePaymentError(res, err, 'Failed to initialize PayU payment checkout.');
  }
};

// POST /api/payments/verify (Authenticated Customer / API reconciliation)
export const verifyPayment = async (req, res) => {
  try {
    const result = await verifyPayuOrderByCustomerInDb(req.user.id, req.body || {}, {
      verifyReverseHashFn: verifyPayuReverseHash,
      verifyWithPayuApiFn: verifyPayuTransactionApi
    });

    return res.json({
      success: true,
      message: 'PayU payment verified successfully.',
      data: result
    });
  } catch (err) {
    return handlePaymentError(res, err, 'Failed to verify PayU payment.');
  }
};

// POST /api/payments/failure (Authenticated Customer)
export const recordPaymentFailure = async (req, res) => {
  try {
    const { orderId, txnid, mihpayid, reason } = req.body || {};
    const updatedOrder = await recordPayuFailureInDb(req.user.id, {
      orderId,
      txnid,
      mihpayid,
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

// POST /api/payments/payu/success (Browser POST redirect from PayU surl)
export const handlePayuSuccessCallback = async (req, res) => {
  const body = req.body || {};
  const frontendBase = resolveFrontendBaseUrl(req, body.udf2);
  try {
    const result = await handlePayuCallbackInDb(body, {
      verifyReverseHashFn: verifyPayuReverseHash,
      verifyWithPayuApiFn: verifyPayuTransactionApi
    });
    if (result.verified) {
      return res.redirect(302, `${frontendBase}/orders?payment=success&orderId=${encodeURIComponent(result.orderId)}`);
    }
    return res.redirect(
      302,
      `${frontendBase}/orders?payment=failed&orderId=${encodeURIComponent(result.orderId)}&reason=${encodeURIComponent(result.failureReason || 'Payment not completed')}`
    );
  } catch (err) {
    const fallbackOrderId = body.udf1 || '';
    return res.redirect(
      302,
      `${frontendBase}/orders?payment=failed&orderId=${encodeURIComponent(fallbackOrderId)}&reason=${encodeURIComponent(err.message || 'Verification failed')}`
    );
  }
};

// POST /api/payments/payu/failure (Browser POST redirect from PayU furl)
export const handlePayuFailureCallback = async (req, res) => {
  const body = req.body || {};
  const frontendBase = resolveFrontendBaseUrl(req, body.udf2);
  try {
    const result = await handlePayuCallbackInDb(body, {
      verifyReverseHashFn: verifyPayuReverseHash,
      verifyWithPayuApiFn: null
    });
    if (result.verified) {
      return res.redirect(302, `${frontendBase}/orders?payment=success&orderId=${encodeURIComponent(result.orderId)}`);
    }
    return res.redirect(
      302,
      `${frontendBase}/orders?payment=failed&orderId=${encodeURIComponent(result.orderId)}&reason=${encodeURIComponent(result.failureReason || 'Payment failed or cancelled')}`
    );
  } catch (err) {
    const fallbackOrderId = body.udf1 || '';
    return res.redirect(
      302,
      `${frontendBase}/orders?payment=failed&orderId=${encodeURIComponent(fallbackOrderId)}&reason=${encodeURIComponent(err.message || 'Payment failed')}`
    );
  }
};

// POST /api/payments/webhook (PayU Server-to-Server Webhook)
export const handlePaymentWebhook = async (req, res) => {
  try {
    const cfg = getPayuConfig();
    const headerSignature =
      req.headers['x-payu-signature'] ||
      req.headers['x-razorpay-signature'] ||
      req.headers['signature'] ||
      null;
    const eventId = req.headers['x-payu-event-id'] || req.headers['x-event-id'] || null;

    const result = await processPayuWebhookInDb({
      eventId,
      body: req.body || {},
      rawBody: req.rawBody ?? JSON.stringify(req.body || {}),
      headerSignature,
      verifyWebhookFn: verifyPayuWebhookSignature
    });

    return res.status(200).json({
      success: true,
      provider: cfg.provider,
      ...result
    });
  } catch (err) {
    return handlePaymentError(res, err, 'Webhook verification failed.');
  }
};
