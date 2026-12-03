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

const JWT_SECRET = process.env.JWT_SECRET || 'anu_home_foods_super_secret_jwt_key_2026';

// Register New Customer
export const register = async (req, res) => {
  try {
    const { name, fullName, email, password, phone } = req.body;
    const userName = (name || fullName || '').trim();
    const userEmail = (email || '').trim().toLowerCase();
    const userPhone = (phone || '').trim();

    // 1. Input Validation
    if (!userName || !userEmail || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email address, and password are required fields.'
      });
    }

    // Email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(userEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.'
      });
    }

    // Password strength check
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long.'
      });
    }

    // 2. Prevent Duplicate Email
    const existingUser = await findUserByEmail(userEmail);
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email address is already registered.'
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
    const token = jwt.sign(
      { id: safeUser.id, email: safeUser.email, role: safeUser.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    return res.status(201).json({
      success: true,
      message: 'Account created successfully! Welcome to ANU HOME FOODS.',
      user: safeUser,
      token
    });
  } catch (err) {
    console.error('Register Error:', err);
    return res.status(500).json({
      success: false,
      message: 'Internal server error during registration.'
    });
  }
};

// Customer Login
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const userEmail = (email || '').trim().toLowerCase();

    // 1. Input Validation
    if (!userEmail || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email address and password are required.'
      });
    }

    // 2. Find User
    const user = await findUserByEmail(userEmail);

    // Generic safe error message to prevent email enumeration
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    // 3. Account Activation Check
    const isActive = user.is_active !== undefined ? Boolean(Number(user.is_active)) : true;
    if (!isActive) {
      return res.status(403).json({
        success: false,
        message: 'Your account is deactivated. Please contact support to reactivate.'
      });
    }

    // 4. Verify Password Hash
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    // 5. Update Last Login Timestamp
    await updateLastLogin(user.id);
    const updatedUser = await findUserById(user.id);
    const safeUser = sanitizeUser(updatedUser || user);

    // 6. Generate Session JWT Token
    const token = jwt.sign(
      { id: safeUser.id, email: safeUser.email, role: safeUser.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    return res.json({
      success: true,
      message: 'Logged in successfully.',
      user: safeUser,
      token
    });
  } catch (err) {
    console.error('Login Error:', err);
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
    console.error('getCurrentUser Error:', err);
    return res.status(500).json({
      success: false,
      message: 'Server error retrieving current session user.'
    });
  }
};

// Logout User
export const logout = async (req, res) => {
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
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve profile.'
    });
  }
};

// Update Profile (Name & Phone)
export const updateProfile = async (req, res) => {
  try {
    const { name, phone } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Name cannot be empty.'
      });
    }

    const updated = await updateUserProfile(req.user.id, {
      name: name.trim(),
      phone: phone ? phone.trim() : null
    });

    const safeUser = sanitizeUser(updated);

    return res.json({
      success: true,
      message: 'Profile updated successfully.',
      user: safeUser
    });
  } catch (err) {
    console.error('updateProfile Error:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to update profile.'
    });
  }
};

// Deactivate or Reactivate Account
export const toggleAccountStatus = async (req, res) => {
  try {
    const { is_active } = req.body;
    const activeBool = Boolean(is_active);

    const updated = await updateUserStatus(req.user.id, activeBool);
    const safeUser = sanitizeUser(updated);

    return res.json({
      success: true,
      message: activeBool
        ? 'Account reactivated successfully.'
        : 'Account deactivated successfully.',
      user: safeUser
    });
  } catch (err) {
    console.error('toggleAccountStatus Error:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to update account status.'
    });
  }
};
