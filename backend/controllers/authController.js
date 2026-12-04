import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import {
  findUserByEmail,
  findUserById,
  createUserInDb,
  updateLastLogin,
  updateUserProfile,
  updateUserStatus,
  sanitizeUser
} from '../config/db.js';
import {
  getJwtSecret,
  extractAuthToken,
  revokeToken
} from '../middleware/authMiddleware.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[0-9+\-\s()]{7,20}$/;
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

const getCookieOptions = () => {
  const isProd = process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    maxAge: SESSION_TTL_MS,
    path: '/'
  };
};

const signAuthToken = (safeUser) => {
  return jwt.sign(
    {
      id: safeUser.id,
      email: safeUser.email,
      role: safeUser.role,
      jti: crypto.randomUUID()
    },
    getJwtSecret(),
    { expiresIn: '7d' }
  );
};

// Register New Customer
export const register = async (req, res) => {
  try {
    const { name, fullName, email, password, phone } = req.body || {};
    const rawName = name ?? fullName;

    if (typeof rawName !== 'string' || typeof email !== 'string' || typeof password !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Name, email address, and password are required fields.'
      });
    }

    const userName = rawName.trim();
    const userEmail = email.trim().toLowerCase();
    const userPhone = typeof phone === 'string' ? phone.trim() : '';

    // 1. Input Validation
    if (userName.length < 2 || userName.length > 100) {
      return res.status(400).json({
        success: false,
        message: 'Name must be between 2 and 100 characters.'
      });
    }

    if (!EMAIL_REGEX.test(userEmail) || userEmail.length > 100) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.'
      });
    }

    if (password.length < 6 || password.length > 128) {
      return res.status(400).json({
        success: false,
        message: 'Password must be between 6 and 128 characters long.'
      });
    }

    if (userPhone && !PHONE_REGEX.test(userPhone)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid phone number.'
      });
    }

    // 2. Prevent Duplicate Email
    const existingUser = await findUserByEmail(userEmail);
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'Unable to register with this email address. If you already have an account, please sign in.'
      });
    }

    // 3. Securely Hash Password
    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);

    // 4. Create User Record
    const newUser = await createUserInDb({
      name: userName,
      email: userEmail,
      password_hash,
      phone: userPhone || null,
      role: 'CUSTOMER'
    });

    const safeUser = sanitizeUser(newUser);

    // 5. Generate Authentication Session Token
    const token = signAuthToken(safeUser);
    res.cookie('anu_foods_token', token, getCookieOptions());

    return res.status(201).json({
      success: true,
      message: 'Account created successfully! Welcome to ANU HOME FOODS.',
      user: safeUser,
      token
    });
  } catch (err) {
    if (err && err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        success: false,
        message: 'Unable to register with this email address. If you already have an account, please sign in.'
      });
    }
    console.error('Register Error:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Internal server error during registration.'
    });
  }
};

// Customer Login
export const login = async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (typeof email !== 'string' || typeof password !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Email address and password are required.'
      });
    }

    const userEmail = email.trim().toLowerCase();

    // 1. Input Validation
    if (!userEmail || !password || !EMAIL_REGEX.test(userEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address and password.'
      });
    }

    // 2. Find User
    const user = await findUserByEmail(userEmail);

    // Generic safe error message to prevent email enumeration
    if (!user || !user.password_hash) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    // 3. Verify Password Hash BEFORE checking account activation status
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    // 4. Account Activation Check
    const isActive = user.is_active !== undefined ? Boolean(Number(user.is_active)) : true;
    if (!isActive) {
      return res.status(403).json({
        success: false,
        message: 'Your account is deactivated. Please contact support to reactivate.'
      });
    }

    // 5. Update Last Login Timestamp
    await updateLastLogin(user.id);
    const updatedUser = await findUserById(user.id);
    const safeUser = sanitizeUser(updatedUser || user);

    // 6. Generate Session JWT Token
    const token = signAuthToken(safeUser);
    res.cookie('anu_foods_token', token, getCookieOptions());

    return res.json({
      success: true,
      message: 'Logged in successfully.',
      user: safeUser,
      token
    });
  } catch (err) {
    console.error('Login Error:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Internal server error during login.'
    });
  }
};

// Get Current Authenticated User Session (/api/auth/me)
export const getCurrentUser = async (req, res) => {
  try {
    return res.json({
      success: true,
      user: req.user
    });
  } catch (err) {
    console.error('getCurrentUser Error:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Server error retrieving current session user.'
    });
  }
};

// Logout User (revoke token & clear cookie)
export const logout = async (req, res) => {
  const token = extractAuthToken(req);
  if (token) {
    revokeToken(token);
  }
  const cookieOpts = getCookieOptions();
  res.clearCookie('anu_foods_token', {
    httpOnly: cookieOpts.httpOnly,
    secure: cookieOpts.secure,
    sameSite: cookieOpts.sameSite,
    path: cookieOpts.path
  });

  return res.json({
    success: true,
    message: 'Logged out successfully.'
  });
};

// Get User Profile
export const getProfile = async (req, res) => {
  try {
    return res.json({
      success: true,
      user: req.user
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve profile.'
    });
  }
};

// Update Profile (Name & Phone)
export const updateProfile = async (req, res) => {
  try {
    const { name, phone } = req.body || {};
    if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 100) {
      return res.status(400).json({
        success: false,
        message: 'Name must be between 2 and 100 characters.'
      });
    }

    const cleanPhone = typeof phone === 'string' ? phone.trim() : '';
    if (cleanPhone && !PHONE_REGEX.test(cleanPhone)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid phone number.'
      });
    }

    const updated = await updateUserProfile(req.user.id, {
      name: name.trim(),
      phone: cleanPhone || null
    });

    const safeUser = sanitizeUser(updated);

    return res.json({
      success: true,
      message: 'Profile updated successfully.',
      user: safeUser
    });
  } catch (err) {
    console.error('updateProfile Error:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to update profile.'
    });
  }
};

// Deactivate or Reactivate Account
export const toggleAccountStatus = async (req, res) => {
  try {
    const { is_active } = req.body || {};
    if (typeof is_active !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'is_active must be a boolean value.'
      });
    }

    const updated = await updateUserStatus(req.user.id, is_active);
    const safeUser = sanitizeUser(updated);

    if (!is_active && req.authToken) {
      revokeToken(req.authToken);
      const cookieOpts = getCookieOptions();
      res.clearCookie('anu_foods_token', {
        httpOnly: cookieOpts.httpOnly,
        secure: cookieOpts.secure,
        sameSite: cookieOpts.sameSite,
        path: cookieOpts.path
      });
    }

    return res.json({
      success: true,
      message: is_active
        ? 'Account reactivated successfully.'
        : 'Account deactivated successfully.',
      user: safeUser
    });
  } catch (err) {
    console.error('toggleAccountStatus Error:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to update account status.'
    });
  }
};
