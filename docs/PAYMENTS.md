# ANU HOME FOODS — Payment Gateway Documentation (Razorpay)

This document explains how the **Razorpay** online payment system and **Cash on Delivery (COD)** settlement work in ANU HOME FOODS.

---

## 1. Provider Setup (Razorpay)

ANU HOME FOODS uses **Razorpay Standard Checkout** for online payments (`UPI`, `Debit/Credit Cards`, `NetBanking`, and `Wallets`) in `INR`, alongside **Cash on Delivery (`COD`)**.

- **Checkout Script (Frontend):** Loaded cleanly via `https://checkout.razorpay.com/v1/checkout.js` (`frontend/index.html` and `frontend/src/utils/razorpayCheckout.js`).
- **Gateway Orders & Verification (Backend):** Implemented via Razorpay's REST API (`https://api.razorpay.com/v1/orders` & `/v1/payments/:id`) and Node.js `crypto` HMAC-SHA256 signature verification in `backend/services/razorpayService.js`.

---

## 2. Environment Variables (Backend Only)

Configure these environment variables inside `backend/.env` (or your hosting provider's backend environment settings such as Railway or Vercel Backend Project Settings):

```env
PAYMENT_KEY_ID=rzp_test_your_key_id
PAYMENT_KEY_SECRET=your_razorpay_key_secret
PAYMENT_WEBHOOK_SECRET=your_razorpay_webhook_secret
```

> **CRITICAL SECURITY RULE:**  
> NEVER place `PAYMENT_KEY_SECRET` or `PAYMENT_WEBHOOK_SECRET` in `frontend/`, React source code, or any `VITE_*` environment variable. Only the public `keyId` returned dynamically by `POST /api/payments/create-order` is passed to Razorpay Checkout in the browser.

Also ensure `.env` remains listed in `.gitignore` and is never committed to GitHub. Keep `backend/.env.example` updated with placeholder values only.

---

## 3. Payment & Order Flows

### A. Cash on Delivery (`COD`)
1. Customer selects **Cash on Delivery** at Checkout (`POST /api/orders`).
2. Order is created with `payment_method = 'COD'` and `payment_status = 'PENDING'`, and a `payments` row is created with `gateway = 'COD'` and `status = 'PENDING'`.
3. Admin accepts, prepares, dispatches, and delivers the order.
4. Once cash is collected, Admin marks COD collected on `/admin/orders` (`Delivered` or `COD Collected`) or `/admin/payments` (`Mark COD Collected` → `POST /api/admin/payments/:orderId/cod-collected`), setting both `orders.payment_status` and `payments.status` to `SUCCESS`.

### B. Online Payment (Razorpay)
1. Customer places an order with `payment_method = 'ONLINE'` (`POST /api/orders`), creating the order transactionally with server-calculated `total_amount` and `payment_status = 'PROCESSING'`.
2. Frontend calls `POST /api/payments/create-order` with `{ orderId }`.
3. Backend verifies ownership, reads `order.total_amount` from the database (converted to paise), creates a Razorpay Order, and stores a `payments` record (`PROCESSING`).
4. Frontend opens the Razorpay Checkout popup using `keyId` and `gatewayOrderId`.
5. On completion:
   - Frontend receives `razorpay_order_id`, `razorpay_payment_id`, and `razorpay_signature`.
   - Frontend submits these to `POST /api/payments/verify`.
   - Backend validates order ownership, `INR` currency, amount match, duplicate payment ID protection, already-paid protection, timing-safe HMAC-SHA256 signature verification, and (when reachable) Razorpay `GET /v1/payments/:id` status confirmation before setting `payment_status = 'SUCCESS'`.
6. **Retry Flow:** If payment fails or the customer dismisses the popup (`POST /api/payments/failure` marks `payment_status = 'FAILED'`), the customer can click **Retry Online Payment** directly on the Checkout failure screen or on `/orders` without creating duplicate orders.

---

## 4. Webhook Configuration (`POST /api/payments/webhook`)

Webhooks guarantee payment reconciliation even if a customer's browser closes or loses network connection before `/api/payments/verify` runs.

1. In Razorpay Dashboard, navigate to **Account & Settings → Webhooks → + Add New Webhook**.
2. Set **Webhook URL** to your deployed HTTPS backend endpoint:
   ```
   https://<your-backend-domain>/api/payments/webhook
   ```
3. Set **Secret** to the exact same string configured in `PAYMENT_WEBHOOK_SECRET` in your backend environment.
4. Subscribe to events:
   - `payment.captured`
   - `order.paid`
   - `payment.failed`
   - `refund.processed`
5. Backend (`backend/server.js`) captures raw request bytes (`req.rawBody`) specifically for `/api/payments/webhook`, verifies `X-Razorpay-Signature` with `crypto.timingSafeEqual`, validates amount & currency (`INR`), and enforces idempotency using `x-razorpay-event-id` / `last_webhook_event_id` so duplicate deliveries do not create duplicate state updates.

---

## 5. Local Testing (Razorpay Test Mode)

When `PAYMENT_KEY_ID` starts with `rzp_test_`:
- Start backend (`npm --prefix backend run dev`) and frontend (`npm --prefix frontend run dev`).
- Use Razorpay Test Mode payment instruments inside the Checkout popup:
  - **NetBanking / Wallet (Fastest in Test Mode):** Select **Netbanking** or **Wallet** in the popup, pick any bank/wallet, and click **Success** or **Failure** on Razorpay's test confirmation page.
  - **Test Card:** Select **Cards**, enter `4111 1111 1111 1111`, any future expiry (e.g. `12/29`), and any 3-digit CVV (e.g. `123`).
  - **Note on UPI QR Codes in Test Mode:** Manual UPI ID (Collect) entry is phased out under NPCI rules so Razorpay shows a UPI QR on desktop, and Test Mode does **not** settle real UPI bank QR scans (scanning a Test QR with a phone UPI app shows `"Unable to scan QR"`). Real UPI QR works in Live Mode (`rzp_live_...`). Use **Netbanking**, **Wallet**, or **Cards** when testing locally.
- For webhook testing on `localhost:5000`, expose your local port using a secure tunnel (e.g., ngrok) and set the tunnel `/api/payments/webhook` URL temporarily in Razorpay Test Dashboard.

---

## 6. Production Requirements

Before switching to Live Mode:
1. Complete **Razorpay KYC Verification** and ensure Live Mode (`rzp_live_...`) is activated in Razorpay Dashboard.
2. Add your production frontend domain under Razorpay **Account & Settings → Website & App Details** if website verification is required.
3. Replace Test keys on your production backend host (Railway / Vercel backend) with Live keys:
   - `PAYMENT_KEY_ID=rzp_live_...`
   - `PAYMENT_KEY_SECRET=<live secret>`
   - `PAYMENT_WEBHOOK_SECRET=<live webhook secret>`
4. Configure the **Live Mode** Webhook URL (`https://<production-api>/api/payments/webhook`) separately from Test Mode in Razorpay Dashboard.
5. Verify HTTPS is enforced end-to-end on both frontend and backend.

---

## 7. Security Checklist

- **Never trust frontend amounts or user IDs:** Final order totals (`subtotal`, delivery fee, discount, `total_amount`) are computed on the backend from database prices before creating a Razorpay Order.
- **Zero sensitive card/UPI storage:** ANU HOME FOODS never collects, logs, or stores card numbers, CVV, UPI PINs, OTPs, or bank passwords. Only safe Razorpay references (`gateway_order_id`, `gateway_payment_id`) and verification booleans (`signature_verified`) are stored in MySQL `payments`.
- **Signature & Replay Protection:** Timing-safe HMAC-SHA256 verification on both checkout callback and webhooks, `ALREADY_PAID` (`409`) protection, duplicate `gateway_payment_id` (`409`) checks, and webhook `x-razorpay-event-id` idempotency.
- **Admin View Protection:** `/api/admin/payments` never returns raw `gateway_signature` or secret credentials.
