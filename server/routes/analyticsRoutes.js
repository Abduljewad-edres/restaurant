import express from 'express';
import {
  getDashboardStats, getSalesReport, getOrderReport,
  getRestaurantSettings, updateRestaurantSettings,
} from '../controllers/analyticsController.js';
import { protect, authorize } from '../middleware/auth.js';
import upload from '../utils/uploadMiddleware.js';

const router = express.Router();

router.get('/dashboard', protect, authorize('admin', 'manager'), getDashboardStats);
router.get('/sales', protect, authorize('admin', 'manager'), getSalesReport);
router.get('/orders', protect, authorize('admin', 'manager'), getOrderReport);

// Restaurant Settings
router.get('/settings', getRestaurantSettings); // Public
router.put('/settings', protect, authorize('admin'), upload.fields([{ name: 'logo', maxCount: 1 }, { name: 'coverImage', maxCount: 1 }]), updateRestaurantSettings);

export default router;
