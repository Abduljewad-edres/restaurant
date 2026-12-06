import express from 'express';
import {
  getAvailableTables,
  getReservations,
  getMyReservations,
  createReservation,
  updateReservationStatus,
  cancelReservation,
} from '../controllers/reservationController.js';
import { protect, staffOnly } from '../middleware/auth.js';
import upload from '../utils/uploadMiddleware.js';

const router = express.Router();

// Public — available tables for a date/time
router.get('/available-tables', getAvailableTables);

// Authenticated
router.get('/my',      protect, getMyReservations);
router.get('/',        protect, staffOnly, getReservations);
router.post('/',       protect, upload.single('receiptImage'), createReservation);
router.put('/:id/status',  protect, staffOnly, updateReservationStatus);
router.patch('/:id/cancel', protect, cancelReservation);

export default router;
