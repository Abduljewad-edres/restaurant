import express from 'express';
import {
  getPayments, getPaymentMethodStats,
  processPayment, getReceipt, getUnpaidOrders,
} from '../controllers/paymentController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

const roles = ['admin', 'manager', 'cashier'];

router.get('/',               protect, authorize(...roles), getPayments);
router.get('/methods',        protect, authorize(...roles), getPaymentMethodStats);
router.get('/unpaid-orders',  protect, authorize(...roles), getUnpaidOrders);
router.post('/',              protect, authorize(...roles), processPayment);
router.get('/:id/receipt',    protect, getReceipt);

export default router;
