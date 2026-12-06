import express from 'express';
import {
  getEmployees, getEmployee, createEmployee, updateEmployee, resetEmployeePassword,
} from '../controllers/employeeController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/', protect, authorize('admin', 'manager'), getEmployees);
router.get('/:id', protect, authorize('admin', 'manager'), getEmployee);
router.post('/', protect, authorize('admin'), createEmployee);
router.put('/:id', protect, authorize('admin', 'manager'), updateEmployee);
router.patch('/:id/reset-password', protect, authorize('admin'), resetEmployeePassword);

export default router;
