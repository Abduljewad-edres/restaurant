import express from 'express';
import { getExpenses, createExpense, updateExpense, deleteExpense } from '../controllers/expenseController.js';
import { protect, authorize } from '../middleware/auth.js';
import upload from '../utils/uploadMiddleware.js';

const router = express.Router();

router.get('/', protect, authorize('admin', 'manager'), getExpenses);
router.post('/', protect, authorize('admin', 'manager'), upload.single('document'), createExpense);
router.put('/:id', protect, authorize('admin', 'manager'), updateExpense);
router.delete('/:id', protect, authorize('admin'), deleteExpense);

export default router;
