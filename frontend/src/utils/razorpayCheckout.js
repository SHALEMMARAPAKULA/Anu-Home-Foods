import api from '../services/api';

// Dynamically ensure Razorpay's official Checkout.js script is loaded in browser
export const loadRazorpayCheckoutScript = () => {
  return new Promise((resolve) => {
    if (typeof window !== 'undefined' && typeof window.Razorpay === 'function') {
      resolve(true);
      return;
    }

    const existingScript = document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]');
    if (existingScript) {
      existingScript.addEventListener('load', () => resolve(typeof window.Razorpay === 'function'), { once: true });
      existingScript.addEventListener('error', () => resolve(false), { once: true });
      setTimeout(() => resolve(typeof window.Razorpay === 'function'), 4000);
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(typeof window.Razorpay === 'function');
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

/**
 * Initiates a server-side Razorpay order and opens the Razorpay Checkout popup.
 * Never trusts frontend amounts or secret keys; verifies signature strictly on backend.
 */
export const launchRazorpayForOrder = async ({
  orderId,
  prefill = {},
  token = null,
  onStatusChange = () => {}
}) => {
  onStatusChange({ stage: 'CREATING_GATEWAY_ORDER' });
  const initRes = await api.createPaymentOrder(orderId, token);
  if (!initRes || !initRes.success) {
    return {
      success: false,
      message: initRes?.message || 'Could not initiate Razorpay order.'
    };
  }

  if (initRes.sandboxSimulated) {
    return {
      success: false,
      sandboxOffline: true,
      gatewayData: initRes,
      message: 'Razorpay Checkout API could not be reached from the backend in this offline environment.'
    };
  }

  const sdkReady = await loadRazorpayCheckoutScript();
  if (!sdkReady || typeof window.Razorpay !== 'function') {
    await api.recordPaymentFailure(
      {
        orderId,
        razorpay_order_id: initRes.gatewayOrderId,
        reason: 'Razorpay Checkout SDK failed to load in browser'
      },
      token
    );
    return {
      success: false,
      message: 'Could not load Razorpay Checkout popup. Please check your internet connection and retry.'
    };
  }

  return await new Promise((resolve) => {
    let settled = false;
    const rzp = new window.Razorpay({
      key: initRes.keyId,
      amount: initRes.amount,
      currency: initRes.currency || 'INR',
      name: 'ANU HOME FOODS',
      description: `Homemade Pickles Order ${orderId}`,
      order_id: initRes.gatewayOrderId,
      prefill: {
        name: prefill.name || '',
        email: prefill.email || '',
        contact: prefill.phone || ''
      },
      theme: {
        color: '#B81820'
      },
      handler: async (response) => {
        if (settled) return;
        settled = true;
        onStatusChange({ stage: 'VERIFYING_PAYMENT' });

        const verifyRes = await api.verifyPayment(
          {
            orderId,
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature
          },
          token
        );

        if (verifyRes && verifyRes.success) {
          resolve({
            success: true,
            order: verifyRes.data?.order || null,
            payment: verifyRes.data?.payment || null
          });
        } else {
          resolve({
            success: false,
            message: verifyRes?.message || 'Payment verification failed on server.'
          });
        }
      },
      modal: {
        ondismiss: async () => {
          if (settled) return;
          settled = true;
          await api.recordPaymentFailure(
            {
              orderId,
              razorpay_order_id: initRes.gatewayOrderId,
              reason: 'Payment cancelled by customer in Razorpay modal'
            },
            token
          );
          resolve({
            success: false,
            cancelled: true,
            message: 'Payment was cancelled before completion. You can retry anytime.'
          });
        }
      }
    });

    rzp.on('payment.failed', async (response) => {
      if (settled) return;
      settled = true;
      const errMeta = response?.error || {};
      const reason = errMeta.description || errMeta.reason || 'Online payment failed at gateway';
      await api.recordPaymentFailure(
        {
          orderId,
          razorpay_order_id: errMeta.metadata?.order_id || initRes.gatewayOrderId,
          razorpay_payment_id: errMeta.metadata?.payment_id || null,
          reason
        },
        token
      );
      resolve({
        success: false,
        message: `Payment failed: ${reason}`
      });
    });

    rzp.open();
  });
};
