import express from 'express';
import {
  getProfile,
  updateProfile,
  changePassword,
  getProviderStats,
  toggleFavorite,
  getFavorites
} from '../controllers/userController.js';
import { protect, providerOnly, customerOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);
router.put('/change-password', protect, changePassword);
router.get('/provider-stats', protect, providerOnly, getProviderStats);
router.get('/favorites', protect, customerOnly, getFavorites);
router.post('/favorites/:providerId', protect, customerOnly, toggleFavorite);

export default router;
