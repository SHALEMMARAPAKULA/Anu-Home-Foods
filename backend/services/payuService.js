// =======================================================
// ANU HOME FOODS - PayU India Payment Gateway Service
// PayU Hosted Checkout + SHA-512 Forward/Reverse Hash + verify_payment API
// Uses backend environment variables ONLY:
//   PAYMENT_ENV ('live' | 'test'), PAYMENT_KEY_ID, PAYMENT_KEY_SECRET, PAYMENT_WEBHOOK_SECRET
// =======================================================

import crypto from 'node:crypto';

export const getPayuConfig = () => {
  const envRaw = String(process.env.PAYMENT_ENV || 'live').trim().toLowerCase();
  const isTestMode = envRaw === 'test' || envRaw === 'sandbox';
  const key = String(process.env.PAYMENT_KEY_ID || '').trim();
  const salt = String(process.env.PAYMENT_KEY_SECRET || '').trim();
  const webhookSecret = String(process.env.PAYMENT_WEBHOOK_SECRET || salt || '').trim();

  const checkoutUrl = isTestMode
    ? 'https://test.payu.in/_payment'
    : 'https://secure.payu.in/_payment';
  const postServiceUrl = isTestMode
    ? 'https://test.payu.in/merchant/postservice.php?form=2'
    : 'https://info.payu.in/merchant/postservice.php?form=2';

  return {
    provider: 'PAYU',
    env: isTestMode ? 'test' : 'live',
    isTestMode,
    key,
    salt,
    webhookSecret,
    checkoutUrl,
    postServiceUrl,
    isConfigured: Boolean(key && salt)
  };
};

const sanitizePipe = (val) => String(val ?? '').replace(/\|/g, ' ').trim();

const timingSafeHexCompare = (expectedHex, providedHex) => {
  const a = Buffer.from(String(expectedHex || '').trim().toLowerCase(), 'utf8');
  const b = Buffer.from(String(providedHex || '').trim().toLowerCase(), 'utf8');
  if (a.length === 0 || a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
};

export const generatePayuForwardHash = ({
  key,
  txnid,
  amount,
  productinfo,
  firstname,
  email,
  udf1 = '',
  udf2 = '',
  udf3 = '',
  udf4 = '',
  udf5 = '',
  salt
}) => {
  // PayU sequence: key|txnid|amount|productinfo|firstname|email|udf1|udf2|udf3|udf4|udf5||||||SALT
  const hashString = [
    key,
    txnid,
    amount,
    productinfo,
    firstname,
    email,
    udf1,
    udf2,
    udf3,
    udf4,
    udf5,
    '',
    '',
    '',
    '',
    '',
    salt
  ].join('|');

  return crypto.createHash('sha512').update(hashString, 'utf8').digest('hex');
};

export const verifyPayuReverseHash = (payload = {}, overrideSalt = null) => {
  const cfg = getPayuConfig();
  const activeSalt = overrideSalt || cfg.salt;
  const receivedHash = String(payload.hash || '').trim();
  if (!activeSalt || !receivedHash) return false;

  const key = String(payload.key || cfg.key || '').trim();
  const status = String(payload.status || '').trim();
  const txnid = String(payload.txnid || '').trim();
  const amount = String(payload.amount || '').trim();
  const productinfo = String(payload.productinfo || '').trim();
  const firstname = String(payload.firstname || '').trim();
  const email = String(payload.email || '').trim();
  const udf1 = String(payload.udf1 || '').trim();
  const udf2 = String(payload.udf2 || '').trim();
  const udf3 = String(payload.udf3 || '').trim();
  const udf4 = String(payload.udf4 || '').trim();
  const udf5 = String(payload.udf5 || '').trim();
  const additionalCharges = payload.additionalCharges ?? payload.additional_charges ?? '';

  // Base sequence: SALT|status||||||udf5|udf4|udf3|udf2|udf1|email|firstname|productinfo|amount|txnid|key
  const parts = [
    activeSalt,
    status,
    '',
    '',
    '',
    '',
    '',
    udf5,
    udf4,
    udf3,
    udf2,
    udf1,
    email,
    firstname,
    productinfo,
    amount,
    txnid,
    key
  ];

  if (additionalCharges !== undefined && additionalCharges !== null && String(additionalCharges).trim() !== '') {
    parts.unshift(String(additionalCharges).trim());
  }

  const expected = crypto.createHash('sha512').update(parts.join('|'), 'utf8').digest('hex');
  return timingSafeHexCompare(expected, receivedHash);
};

export const verifyPayuWebhookSignature = ({
  body = {},
  rawBody = null,
  headerSignature = null,
  webhookSecret = null
}) => {
  const cfg = getPayuConfig();
  const secret = webhookSecret || cfg.webhookSecret;
  if (!secret) return false;

  // Support PayU header HMAC-SHA256 verification when provided
  if (headerSignature && rawBody !== undefined && rawBody !== null) {
    const bodyBuffer = Buffer.isBuffer(rawBody)
      ? rawBody
      : Buffer.from(typeof rawBody === 'string' ? rawBody : JSON.stringify(rawBody), 'utf8');
    const expectedHmac = crypto.createHmac('sha256', secret).update(bodyBuffer).digest('hex');
    if (timingSafeHexCompare(expectedHmac, headerSignature)) {
      return true;
    }
    const expectedHmacBase64 = crypto.createHmac('sha256', secret).update(bodyBuffer).digest('base64');
    if (String(headerSignature).trim() === expectedHmacBase64) {
      return true;
    }
  }

  // Standard PayU webhook / callback payload reverse SHA-512 verification
  if (body && body.hash) {
    return verifyPayuReverseHash(body, secret);
  }

  return false;
};

export const buildPayuHostedCheckoutRequest = ({
  order,
  txnid,
  surl,
  furl,
  frontendOrigin = ''
}) => {
  const cfg = getPayuConfig();
  if (!cfg.isConfigured) {
    throw new Error('PayU credentials (PAYMENT_KEY_ID / PAYMENT_KEY_SECRET) are not configured.');
  }

  const amountStr = Number(order.total_amount || 0).toFixed(2);
  if (!Number.isFinite(Number(amountStr)) || Number(amountStr) <= 0) {
    throw new Error('Order amount must be positive.');
  }

  const productinfo = sanitizePipe(`ANU HOME FOODS Order ${order.order_id}`).slice(0, 95);
  const firstname = sanitizePipe(order.customer_name || 'Customer').slice(0, 55);
  const email = sanitizePipe(order.customer_email || 'customer@anuhomefoods.com').slice(0, 50);
  const phone = String(order.customer_phone || '').replace(/\D/g, '').slice(-10) || '9999999999';
  const udf1 = sanitizePipe(order.order_id);
  const udf2 = frontendOrigin
    ? Buffer.from(String(frontendOrigin).trim(), 'utf8').toString('base64url')
    : '';

  const hash = generatePayuForwardHash({
    key: cfg.key,
    txnid,
    amount: amountStr,
    productinfo,
    firstname,
    email,
    udf1,
    udf2,
    salt: cfg.salt
  });

  return {
    actionUrl: cfg.checkoutUrl,
    env: cfg.env,
    isTestMode: cfg.isTestMode,
    payuParams: {
      key: cfg.key,
      txnid,
      amount: amountStr,
      productinfo,
      firstname,
      email,
      phone,
      surl,
      furl,
      udf1,
      udf2,
      hash
    }
  };
};

export const verifyPayuTransactionApi = async (txnid) => {
  const cfg = getPayuConfig();
  if (!cfg.isConfigured || !txnid || process.env.PAYU_FORCE_SIMULATION === '1') {
    return null;
  }

  const command = 'verify_payment';
  const hashString = `${cfg.key}|${command}|${txnid}|${cfg.salt}`;
  const hash = crypto.createHash('sha512').update(hashString, 'utf8').digest('hex');

  const formBody = new URLSearchParams({
    key: cfg.key,
    command,
    var1: txnid,
    hash
  });

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const res = await fetch(cfg.postServiceUrl, {
      method: 'POST',
      signal: controller.signal,
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: formBody.toString()
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    const json = await res.json().catch(() => null);
    if (!json || Number(json.status) !== 1 || !json.transaction_details) {
      return null;
    }
    return json.transaction_details[txnid] || null;
  } catch {
    return null;
  }
};
