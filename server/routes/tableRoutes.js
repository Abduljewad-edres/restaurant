import express from 'express';
import { getTables, getTable, createTable, updateTable, deleteTable, updateTableStatus } from '../controllers/tableController.js';
import { protect, authorize, staffOnly } from '../middleware/auth.js';

const router = express.Router();

router.get('/', protect, staffOnly, getTables);
router.get('/:id', protect, staffOnly, getTable);
router.post('/', protect, authorize('admin', 'manager'), createTable);
router.put('/:id', protect, authorize('admin', 'manager'), updateTable);
router.patch('/:id/status', protect, staffOnly, updateTableStatus);
router.delete('/:id', protect, authorize('admin'), deleteTable);

export default router;
