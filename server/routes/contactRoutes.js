import express from 'express';
import {
  submitMessage, getMessages, getMessage,
  markRead, replyMessage, deleteMessage, markAllRead,
} from '../controllers/contactController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Public — anyone can submit
router.post('/', submitMessage);

// Admin / Manager only
router.get('/',                   protect, authorize('admin', 'manager'), getMessages);
router.patch('/mark-all-read',    protect, authorize('admin', 'manager'), markAllRead);
router.get('/:id',                protect, authorize('admin', 'manager'), getMessage);
router.patch('/:id/read',         protect, authorize('admin', 'manager'), markRead);
router.patch('/:id/reply',        protect, authorize('admin', 'manager'), replyMessage);
router.delete('/:id',             protect, authorize('admin', 'manager'), deleteMessage);

export default router;
