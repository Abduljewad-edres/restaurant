import express from 'express';
import {
  getCategories, createCategory, updateCategory, deleteCategory,
  getMenuItems, getMenuItem, createMenuItem, updateMenuItem, deleteMenuItem,
} from '../controllers/menuController.js';
import { protect, authorize } from '../middleware/auth.js';
import upload from '../utils/uploadMiddleware.js';

const router = express.Router();

// multer field config: mainImage (1) + galleryImages (up to 5)
const menuUpload = upload.fields([
  { name: 'mainImage',    maxCount: 1 },
  { name: 'galleryImages', maxCount: 5 },
]);

// Categories — public read
router.get('/categories', getCategories);
router.post('/categories',     protect, authorize('admin', 'manager'), createCategory);
router.put('/categories/:id',  protect, authorize('admin', 'manager'), updateCategory);
router.delete('/categories/:id', protect, authorize('admin'), deleteCategory);

// Menu Items — public read
router.get('/items',       getMenuItems);
router.get('/items/:id',   getMenuItem);
router.post('/items',      protect, authorize('admin', 'manager'), menuUpload, createMenuItem);
router.put('/items/:id',   protect, authorize('admin', 'manager'), menuUpload, updateMenuItem);
router.delete('/items/:id', protect, authorize('admin'), deleteMenuItem);

export default router;
