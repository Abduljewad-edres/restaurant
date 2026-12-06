import express from 'express';
import {
  getOrders, getMyOrders, getOrder, createOrder,
  updateOrderStatus, getKitchenOrders,
  trackOrder, uploadReceipt,
} from '../controllers/orderController.js';
import { protect, authorize, staffOnly } from '../middleware/auth.js';
import upload from '../utils/uploadMiddleware.js';

const router = express.Router();

// ── Public (no auth) ──────────────────────────────────────────
// MUST be before /:id so Express doesn't treat "track" as an id
router.get('/track/:orderNumber', trackOrder);

// ── Authenticated ─────────────────────────────────────────────
router.get('/',          protect, staffOnly, getOrders);
router.get('/my',        protect, getMyOrders);
router.get('/kitchen',   protect, authorize('admin', 'manager', 'chef'), getKitchenOrders);
router.get('/:id',       protect, getOrder);
router.post('/',         protect, createOrder);
router.patch('/:id/status',  protect, staffOnly, updateOrderStatus);
router.patch('/:id/receipt', protect, upload.single('receipt'), uploadReceipt);

export default router;
