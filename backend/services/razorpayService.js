// =======================================================
// ANU HOME FOODS - Razorpay Payment Gateway Service
// Official Razorpay REST API + HMAC-SHA256 Signature Verification
// Uses backend environment variables ONLY:
//   PAYMENT_KEY_ID, PAYMENT_KEY_SECRET, PAYMENT_WEBHOOK_SECRET
// =======================================================

import crypto from 'node:crypto';

const RAZORPAY_API_BASE = 'https://api.razorpay.com/v1';

export const getRazorpayConfig = () => {
  const keyId = String(process.env.PAYMENT_KEY_ID || '').trim();
  const keySecret = String(process.env.PAYMENT_KEY_SECRET || '').trim();
  const webhookSecret = String(process.env.PAYMENT_WEBHOOK_SECRET || keySecret || '').trim();
  const isTestMode = !keyId || keyId.startsWith('rzp_test_');

  return {
    keyId,
    keySecret,
    webhookSecret,
    isTestMode,
    isConfigured: Boolean(keyId && keySecret)
  };
};

const timingSafeHexCompare = (expectedHex, providedHex) => {
  const a = Buffer.from(String(expectedHex || '').trim().toLowerCase(), 'utf8');
  const b = Buffer.from(String(providedHex || '').trim().toLowerCase(), 'utf8');
  if (a.length === 0 || a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
};

export const verifyRazorpayPaymentSignature = ({
  gatewayOrderId,
  gatewayPaymentId,
  signature,
  secret = null
}) => {
  const cfg = getRazorpayConfig();
  const activeSecret = secret || cfg.keySecret;
  if (!activeSecret || !gatewayOrderId || !gatewayPaymentId || !signature) {
    return false;
  }
  const payload = `${String(gatewayOrderId).trim()}|${String(gatewayPaymentId).trim()}`;
  const expected = crypto.createHmac('sha256', activeSecret).update(payload).digest('hex');
  return timingSafeHexCompare(expected, signature);
};

export const verifyRazorpayWebhookSignature = ({
  rawBody,
  signature,
  webhookSecret = null
}) => {
  const cfg = getRazorpayConfig();
  const activeSecret = webhookSecret || cfg.webhookSecret;
  if (!activeSecret || !signature || rawBody === undefined || rawBody === null) {
    return false;
  }
  const bodyBuffer = Buffer.isBuffer(rawBody)
    ? rawBody
    : Buffer.from(typeof rawBody === 'string' ? rawBody : JSON.stringify(rawBody), 'utf8');
  const expected = crypto.createHmac('sha256', activeSecret).update(bodyBuffer).digest('hex');
  return timingSafeHexCompare(expected, signature);
};

export const createRazorpayGatewayOrder = async ({
  amountInPaise,
  currency = 'INR',
  receipt,
  notes = {}
}) => {
  const cfg = getRazorpayConfig();
  if (!cfg.isConfigured) {
    throw new Error('Payment gateway credentials (PAYMENT_KEY_ID / PAYMENT_KEY_SECRET) are not configured.');
  }

  const amount = Math.round(Number(amountInPaise));
  if (!Number.isInteger(amount) || amount < 100) {
    throw new Error('Minimum Razorpay order amount is 100 paise (₹1.00).');
  }

  if (process.env.RAZORPAY_FORCE_SIMULATION === '1' && cfg.isTestMode) {
    return {
      id: `order_test_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`,
      entity: 'order',
      amount,
      currency,
      receipt,
      status: 'created',
      notes,
      sandboxSimulated: true
    };
  }

  const authHeader = `Basic ${Buffer.from(`${cfg.keyId}:${cfg.keySecret}`).toString('base64')}`;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);
    const res = await fetch(`${RAZORPAY_API_BASE}/orders`, {
      method: 'POST',
      signal: controller.signal,
      headers: {
        Authorization: authHeader,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        amount,
        currency,
        receipt,
        notes
      })
    });
    clearTimeout(timer);

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const apiMsg = data?.error?.description || data?.error?.reason || `Razorpay API error (${res.status})`;
      const err = new Error(apiMsg);
      err.gatewayStatus = res.status;
      throw err;
    }

    return {
      ...data,
      sandboxSimulated: false
    };
  } catch (err) {
    // Allow deterministic sandbox fallback in test mode when external network is offline/blocked
    const isNetworkBlock =
      !err.gatewayStatus &&
      (err.name === 'AbortError' ||
        /fetch failed|EACCES|ENOTFOUND|EAI_AGAIN|ECONNREFUSED|network/i.test(err.message || '') ||
        /EACCES|ENOTFOUND|EAI_AGAIN|ECONNREFUSED/i.test(err.cause?.code || ''));

    if (cfg.isTestMode && isNetworkBlock) {
      return {
        id: `order_test_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`,
        entity: 'order',
        amount,
        currency,
        receipt,
        status: 'created',
        notes,
        sandboxSimulated: true
      };
    }
    throw err;
  }
};

export const fetchRazorpayPaymentDetails = async (paymentId) => {
  const cfg = getRazorpayConfig();
  if (!cfg.isConfigured || !paymentId || process.env.RAZORPAY_FORCE_SIMULATION === '1') {
    return null;
  }

  const authHeader = `Basic ${Buffer.from(`${cfg.keyId}:${cfg.keySecret}`).toString('base64')}`;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const res = await fetch(`${RAZORPAY_API_BASE}/payments/${encodeURIComponent(paymentId)}`, {
      method: 'GET',
      signal: controller.signal,
      headers: { Authorization: authHeader }
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    return await res.json().catch(() => null);
  } catch {
    return null;
  }
};
