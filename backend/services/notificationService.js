// =======================================================
// ANU HOME FOODS - Extensible Order Notification Service
// Supports In-App + Email channel architecture and pluggable
// future adapters (WhatsApp, SMS, Push notifications).
// =======================================================

export const ORDER_NOTIFICATION_TEMPLATES = {
  PENDING_APPROVAL: {
    type: 'ORDER_PENDING_APPROVAL',
    title: 'Order Received',
    message: 'Your order has been received.'
  },
  ACCEPTED: {
    type: 'ORDER_ACCEPTED',
    title: 'Order Accepted',
    message: 'Your order has been accepted.'
  },
  PREPARING: {
    type: 'ORDER_PREPARING',
    title: 'Order Preparing',
    message: 'Your order is being prepared.'
  },
  OUT_FOR_DELIVERY: {
    type: 'ORDER_OUT_FOR_DELIVERY',
    title: 'Out for Delivery',
    message: 'Your order is out for delivery.'
  },
  DELIVERED: {
    type: 'ORDER_DELIVERED',
    title: 'Order Delivered',
    message: 'Your order has been delivered.'
  },
  CANCELLED: {
    type: 'ORDER_CANCELLED',
    title: 'Order Cancelled',
    message: 'Your order has been cancelled.'
  }
};

export const buildOrderStatusNotification = ({ userId, orderId, orderStatus }) => {
  const template = ORDER_NOTIFICATION_TEMPLATES[orderStatus];
  if (!template || !userId || !orderId) return null;

  return {
    user_id: Number(userId),
    order_id: orderId,
    type: template.type,
    title: `${template.title} (#${orderId})`,
    message: template.message,
    event_key: `ORDER:${orderId}:${orderStatus}`
  };
};

// Optional test/integration log for external channel delivery assertions
export const EMAIL_DISPATCH_LOG = [];

// Extensible channel registry (Email active/logged; WhatsApp, SMS, Push ready for future keys)
const channelHandlers = {
  email: async ({ toEmail, customerName, orderId, title, message }) => {
    if (!toEmail) return { skipped: true, reason: 'missing_email' };

    const emailPayload = {
      channel: 'email',
      to: toEmail,
      subject: `[ANU HOME FOODS] ${title}`,
      body: `Namaste ${customerName || 'Customer'},\n\n${message}\nOrder ID: ${orderId}\n\nThank you for choosing ANU HOME FOODS!`,
      sentAt: new Date().toISOString()
    };

    // If an external Email webhook/API endpoint (e.g. Resend/SMTP relay) is configured, invoke it;
    // otherwise record structured dispatch entry without blocking the HTTP request.
    if (process.env.EMAIL_WEBHOOK_URL) {
      try {
        await fetch(process.env.EMAIL_WEBHOOK_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(process.env.EMAIL_WEBHOOK_TOKEN ? { Authorization: `Bearer ${process.env.EMAIL_WEBHOOK_TOKEN}` } : {})
          },
          body: JSON.stringify(emailPayload)
        });
      } catch (err) {
        console.warn('Email webhook dispatch warning:', err.message);
      }
    }

    EMAIL_DISPATCH_LOG.push(emailPayload);
    return { sent: true, channel: 'email', to: toEmail };
  },

  whatsapp: async () => ({ skipped: true, reason: 'channel_not_enabled' }),
  sms: async () => ({ skipped: true, reason: 'channel_not_enabled' }),
  push: async () => ({ skipped: true, reason: 'channel_not_enabled' })
};

/**
 * Registers or overrides a future notification channel adapter (whatsapp, sms, push, email).
 */
export const registerNotificationChannel = (channelName, handlerFn) => {
  if (channelName && typeof handlerFn === 'function') {
    channelHandlers[channelName] = handlerFn;
  }
};

/**
 * Dispatches notification across configured external channels ONLY when
 * an idempotent in-app notification was newly created (never on duplicates).
 */
export const dispatchExternalNotificationChannels = async (context) => {
  const results = {};
  for (const [channelName, handler] of Object.entries(channelHandlers)) {
    try {
      results[channelName] = await handler(context);
    } catch (err) {
      results[channelName] = { error: err.message };
    }
  }
  return results;
};
