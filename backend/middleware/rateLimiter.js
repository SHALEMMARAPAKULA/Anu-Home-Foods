// Simple In-Memory Rate Limiter for Sensitive Auth Routes
const rateLimitMap = new Map();

export const authRateLimiter = (req, res, next) => {
  if (process.env.DISABLE_RATE_LIMIT === 'true') {
    return next();
  }

  const forwarded = req.headers['x-forwarded-for'];
  const forwardedIp = typeof forwarded === 'string' ? forwarded.split(',')[0].trim() : null;
  const ip = req.ip || forwardedIp || req.socket?.remoteAddress || '127.0.0.1';
  const now = Date.now();
  const windowMs = 15 * 60 * 1000; // 15 minutes window
  const maxAttempts = 20; // Max 20 attempts per 15 minutes

  // Periodic cleanup to prevent unbounded growth
  if (rateLimitMap.size > 500) {
    for (const [key, list] of rateLimitMap.entries()) {
      const fresh = list.filter(t => now - t < windowMs);
      if (fresh.length === 0) rateLimitMap.delete(key);
      else rateLimitMap.set(key, fresh);
    }
  }

  const timestamps = (rateLimitMap.get(ip) || []).filter(t => now - t < windowMs);
  timestamps.push(now);
  rateLimitMap.set(ip, timestamps);

  if (timestamps.length > maxAttempts) {
    return res.status(429).json({
      success: false,
      message: 'Too many authentication attempts. Please try again after 15 minutes.'
    });
  }

  next();
};

const apiRateLimitMap = new Map();

export const apiRateLimiter = (req, res, next) => {
  if (process.env.DISABLE_RATE_LIMIT === 'true') {
    return next();
  }
  if (req.originalUrl && req.originalUrl.startsWith('/api/payments/webhook')) {
    return next();
  }

  const forwarded = req.headers['x-forwarded-for'];
  const forwardedIp = typeof forwarded === 'string' ? forwarded.split(',')[0].trim() : null;
  const ip = req.ip || forwardedIp || req.socket?.remoteAddress || '127.0.0.1';
  const now = Date.now();
  const windowMs = 15 * 60 * 1000;
  const maxRequests = 300;

  if (apiRateLimitMap.size > 1000) {
    for (const [key, list] of apiRateLimitMap.entries()) {
      const fresh = list.filter(t => now - t < windowMs);
      if (fresh.length === 0) apiRateLimitMap.delete(key);
      else apiRateLimitMap.set(key, fresh);
    }
  }

  const timestamps = (apiRateLimitMap.get(ip) || []).filter(t => now - t < windowMs);
  timestamps.push(now);
  apiRateLimitMap.set(ip, timestamps);

  if (timestamps.length > maxRequests) {
    return res.status(429).json({
      success: false,
      message: 'Rate limit exceeded. Please slow down and try again shortly.'
    });
  }

  next();
};
