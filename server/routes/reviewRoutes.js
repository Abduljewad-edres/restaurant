import express from 'express';
import { getReviews, createReview, moderateReview } from '../controllers/reviewController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/', getReviews); // Public
router.post('/', protect, authorize('customer'), createReview);
router.patch('/:id/moderate', protect, authorize('admin', 'manager'), moderateReview);

export default router;
