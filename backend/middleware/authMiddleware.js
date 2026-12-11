import jwt from 'jsonwebtoken';
import { findUserById, sanitizeUser } from '../config/db.js';

const DEFAULT_DEV_SECRET = 'anu_home_foods_dev_only_jwt_secret_change_in_prod';
let warnedMissingSecret = false;

// In-memory revoked token store (keyed by token -> expiry timestamp ms)
const revokedTokens = new Map();

const pruneRevokedTokens = () => {
  const now = Date.now();
  for (const [tok, expMs] of revokedTokens.entries()) {
    if (expMs <= now) {
      revokedTokens.delete(tok);
    }
  }
};

export const getJwtSecret = () => {
  if (process.env.JWT_SECRET && String(process.env.JWT_SECRET).trim().length > 0) {
    return String(process.env.JWT_SECRET).trim();
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error('CRITICAL SECURITY CONFIG ERROR: JWT_SECRET environment variable must be configured in production.');
  }
  if (process.env.VERCEL && !warnedMissingSecret) {
    warnedMissingSecret = true;
    console.warn('⚠️ JWT_SECRET is not set in environment variables.');
  }
  return DEFAULT_DEV_SECRET;
};

export const revokeToken = (token) => {
  if (!token) return;
  pruneRevokedTokens();
  try {
    const decoded = jwt.decode(token);
    const expMs = decoded?.exp ? decoded.exp * 1000 : Date.now() + 7 * 24 * 60 * 60 * 1000;
    revokedTokens.set(token, expMs);
  } catch {
    revokedTokens.set(token, Date.now() + 7 * 24 * 60 * 60 * 1000);
  }
};

export const isTokenRevoked = (token) => {
  if (!token) return false;
  pruneRevokedTokens();
  return revokedTokens.has(token);
};

const parseCookieToken = (cookieHeader) => {
  if (!cookieHeader || typeof cookieHeader !== 'string') return null;
  const pairs = cookieHeader.split(';');
  for (const pair of pairs) {
    const idx = pair.indexOf('=');
    if (idx === -1) continue;
    const key = pair.slice(0, idx).trim();
    if (key === 'anu_foods_token') {
      return decodeURIComponent(pair.slice(idx + 1).trim());
    }
  }
  return null;
};

export const extractAuthToken = (req) => {
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    return req.headers.authorization.slice(7).trim();
  }
  if (req.headers['x-auth-token'] && typeof req.headers['x-auth-token'] === 'string') {
    return req.headers['x-auth-token'].trim();
  }
  return parseCookieToken(req.headers.cookie);
};

export const authenticateUser = async (req, res, next) => {
  try {
    const token = extractAuthToken(req);

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. No session token provided.'
      });
    }

    if (isTokenRevoked(token)) {
      return res.status(401).json({
        success: false,
        message: 'Session has been logged out. Please sign in again.'
      });
    }

    let decoded;
    try {
      decoded = jwt.verify(token, getJwtSecret());
    } catch {
      return res.status(401).json({
        success: false,
        message: 'Session expired or invalid token. Please sign in again.'
      });
    }

    const user = await findUserById(decoded.id);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User account no longer exists.'
      });
    }

    const isActive = user.is_active !== undefined ? Boolean(Number(user.is_active)) : true;
    if (!isActive) {
      return res.status(403).json({
        success: false,
        message: 'Your account has been deactivated. Please contact customer support.'
      });
    }

    req.user = sanitizeUser(user);
    req.authToken = token;
    next();
  } catch (err) {
    console.error('Authentication middleware error:', err);
    return res.status(500).json({
      success: false,
      message: 'Authentication server error.'
    });
  }
};

export const optionalAuthenticateUser = async (req, res, next) => {
  try {
    const token = extractAuthToken(req);
    if (!token || isTokenRevoked(token)) {
      req.user = null;
      return next();
    }

    let decoded;
    try {
      decoded = jwt.verify(token, getJwtSecret());
    } catch {
      req.user = null;
      return next();
    }

    const user = await findUserById(decoded.id);
    const isActive = user && (user.is_active !== undefined ? Boolean(Number(user.is_active)) : true);
    req.user = isActive ? sanitizeUser(user) : null;
    if (req.user) {
      req.authToken = token;
    }
    return next();
  } catch {
    req.user = null;
    return next();
  }
};
