# ANU HOME FOODS — Payment Gateway Documentation (PayU India)

This document explains how the **PayU Hosted Checkout** online payment system and **Cash on Delivery (COD)** settlement work in ANU HOME FOODS.

---

## 1. Provider Setup (PayU India)

ANU HOME FOODS uses **PayU Hosted Checkout** (`UPI`, `Debit/Credit Cards`, `NetBanking`, `EMI`, and `Wallets`) in `INR`, alongside **Cash on Delivery (`COD`)**.

- **Checkout Redirect (Frontend):** `frontend/src/utils/payuCheckout.js` submits a dynamic `<form method="POST">` with backend-signed parameters to PayU Checkout (`https://secure.payu.in/_payment` in Live mode or `https://test.payu.in/_payment` in Test mode).
- **Gateway Hashing, Callbacks & Verification (Backend):** Implemented in `backend/services/payuService.js` and `backend/controllers/paymentController.js` using Node.js `node:crypto` (`SHA-512` forward/reverse hash + `crypto.timingSafeEqual`) and PayU's `verify_payment` postservice API.

---

## 2. Environment Variables (Backend Only)

Configure these environment variables inside `backend/.env` (or your hosting provider's backend settings such as Railway or Vercel Backend):

```env
PAYMENT_PROVIDER=PAYU
PAYMENT_ENV=live
PAYMENT_KEY_ID=your_payu_merchant_key
PAYMENT_KEY_SECRET=your_payu_merchant_salt
PAYMENT_WEBHOOK_SECRET=your_payu_merchant_salt
FRONTEND_URL=https://your-frontend.vercel.app
BACKEND_URL=https://your-backend-domain
```

> **CRITICAL SECURITY RULE:**  
> NEVER expose `PAYMENT_KEY_SECRET` (your PayU Merchant Salt) or `PAYMENT_WEBHOOK_SECRET` in `frontend/`, React source code, or any `VITE_*` environment variable.  
> Always keep `.env` in `.gitignore` and never commit real credentials to GitHub.

---

## 3. Payment & Order Flows

### A. Cash on Delivery (`COD`)
1. Customer selects **Cash on Delivery** at Checkout (`POST /api/orders`).
2. Order is created with `payment_method = 'COD'`, `payment_status = 'PENDING'`, and an initial `payments` row (`gateway = 'COD'`, `status = 'PENDING'`).
3. Admin accepts, prepares, dispatches, and delivers the order.
4. Once cash is collected, Admin marks COD collected on `/admin/orders` (`Delivered` / `COD Collected`) or `/admin/payments` (`Mark COD Collected` → `POST /api/admin/payments/:orderId/cod-collected`), updating both `orders.payment_status` and `payments.status` to `SUCCESS`.

### B. Online Payment (PayU Hosted Checkout)
1. Customer places an order with `payment_method = 'ONLINE'` (`POST /api/orders`), creating the order transactionally with server-calculated `total_amount` and `payment_status = 'PROCESSING'`.
2. Frontend calls `POST /api/payments/create-order` with `{ orderId, frontendOrigin }`.
3. Backend verifies ownership, reads `order.total_amount` from the database, generates a unique `txnid` (≤ 25 chars), computes the PayU **SHA-512 Forward Hash** (`key|txnid|amount|productinfo|firstname|email|udf1|udf2|udf3|udf4|udf5||||||SALT`), records `payments` as `PROCESSING`, and returns the signed form parameters and PayU `actionUrl`.
4. React submits a hidden POST form to PayU Hosted Checkout (`https://secure.payu.in/_payment` in live mode).
5. Customer completes payment on PayU (`UPI`, `Card`, `NetBanking`, `Wallet`).
6. PayU POSTs the transaction result to `surl` (`POST /api/payments/payu/success`) or `furl` (`POST /api/payments/payu/failure`):
   - Backend verifies **PayU SHA-512 Reverse Hash** (`SALT|status||||||udf5|udf4|udf3|udf2|udf1|email|firstname|productinfo|amount|txnid|key`, with optional `additionalCharges|`), validates order ID (`udf1`), amount, currency (`INR`), duplicate `mihpayid`, and calls PayU's `verify_payment` API (`https://info.payu.in/merchant/postservice.php?form=2`) before updating `payments` and `orders` to `SUCCESS`.
   - Backend redirects (`302`) the customer back to `/orders?payment=success&orderId=...` (or `?payment=failed&...`).
7. **Retry Flow:** If payment fails, the customer can click **Retry Payment** on `/orders` without creating duplicate orders; a new `txnid` is generated for the existing order.

---

## 4. Webhook Configuration (`POST /api/payments/webhook`)

Webhooks guarantee asynchronous server-to-server reconciliation even if the customer closes their browser before `surl`/`furl` completes.

1. In PayU Dashboard (**API Keys & Webhooks → Webhooks**), register your HTTPS webhook endpoint:
   ```
   https://<your-backend-domain>/api/payments/webhook
   ```
2. Enable payment success, failure, and refund events.
3. Express parses both JSON and `application/x-www-form-urlencoded` payloads, verifies PayU reverse hash or `X-PayU-Signature` HMAC-SHA256 against `PAYMENT_WEBHOOK_SECRET`, validates amount & currency (`INR`), and enforces idempotency (`last_webhook_event_id` + in-memory dedupe) so duplicate webhook deliveries never double-update orders.

---

## 5. Local & Live Testing

- **Test / UAT Mode:** Set `PAYMENT_ENV=test` with PayU test key & salt (`https://test.payu.in/_payment`).
- **Live Mode Dry Run:** With `PAYMENT_ENV=live` and live Key/Salt:
  1. Ensure your backend (`BACKEND_URL`) is reachable by PayU if testing `surl`/`furl` from PayU servers (for localhost testing, expose port `5000` with ngrok/cloudflared and set `BACKEND_URL=https://<your-tunnel>.ngrok-free.app`, or deploy backend to Railway).
  2. Complete a small real UPI/Card transaction (e.g., ₹10–₹50) and verify the transaction in PayU Live Dashboard (`Payments`), MySQL `payments`/`orders`, `/orders`, and `/admin/payments`.

---

## 6. Production Requirements

Before accepting real customer traffic:
1. Confirm **Live Mode** is active in PayU Dashboard (`Account Details` KYC + bank settlement approved) and your frontend Vercel URL is approved under Website/App details.
2. Host backend on HTTPS (e.g. Railway) with `PAYMENT_ENV=live`, `PAYMENT_KEY_ID`, `PAYMENT_KEY_SECRET`, `PAYMENT_WEBHOOK_SECRET`, `FRONTEND_URL`, and `BACKEND_URL` configured.
3. Ensure `FRONTEND_URL` matches your Vercel production domain so `surl`/`furl` redirects land cleanly on `https://<your-app>.vercel.app/orders`.
4. Register `https://<your-backend-domain>/api/payments/webhook` in PayU Live Dashboard → Webhooks.

---

## 7. Security Checklist

- **Server-Calculated Amounts:** Final totals are computed from DB product/delivery prices and formatted server-side before hashing (`total_amount.toFixed(2)`).
- **Zero Sensitive Instrument Storage:** ANU HOME FOODS never handles or stores card numbers, CVV, UPI PIN, OTP, or bank passwords; PayU Hosted Checkout collects payment details directly.
- **Tamper & Replay Protection:** Timing-safe SHA-512 hash verification, server-to-server `verify_payment` cross-check, `ALREADY_PAID` (`409`) protection, duplicate `mihpayid` (`409`) rejection, open-redirect origin allowlisting on `udf2`, and idempotent webhooks.
- **Admin Isolation:** `/api/admin/payments` omits `gateway_signature` and never exposes Salt or secret keys.
