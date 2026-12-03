import express from 'express';
import {
  register,
  login,
  logout,
  getCurrentUser,
  getProfile,
  updateProfile,
  toggleAccountStatus
} from '../controllers/authController.js';
import { authenticateUser } from '../middleware/authMiddleware.js';
import { authRateLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

router.post('/register', authRateLimiter, register);
router.post('/login', authRateLimiter, login);
router.post('/logout', logout);
router.get('/me', authenticateUser, getCurrentUser);
router.get('/profile', authenticateUser, getProfile);
router.put('/profile', authenticateUser, updateProfile);
router.put('/status', authenticateUser, toggleAccountStatus);

export default router;
