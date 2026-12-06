import express from 'express';
import {
  getIngredients, createIngredient, updateIngredient, deleteIngredient,
  recordTransaction, getTransactions,
} from '../controllers/inventoryController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

const inventoryRoles = ['admin', 'manager', 'inventory_manager'];

router.get('/ingredients', protect, authorize(...inventoryRoles), getIngredients);
router.post('/ingredients', protect, authorize(...inventoryRoles), createIngredient);
router.put('/ingredients/:id', protect, authorize(...inventoryRoles), updateIngredient);
router.delete('/ingredients/:id', protect, authorize('admin', 'manager'), deleteIngredient);

router.get('/transactions', protect, authorize(...inventoryRoles), getTransactions);
router.post('/transactions', protect, authorize(...inventoryRoles), recordTransaction);

export default router;
