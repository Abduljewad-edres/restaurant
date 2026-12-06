import User from '../models/User.js';
import AuditLog from '../models/AuditLog.js';

export const getEmployees = async (req, res, next) => {
  try {
    const filter = { role: { $ne: 'customer' } };
    if (req.query.role) filter.role = req.query.role;
    if (req.query.active) filter.isActive = req.query.active === 'true';

    const employees = await User.find(filter).sort({ name: 1 });
    res.json({ success: true, data: employees });
  } catch (error) { next(error); }
};

export const getEmployee = async (req, res, next) => {
  try {
    const employee = await User.findById(req.params.id);
    if (!employee || employee.role === 'customer') {
      return res.status(404).json({ success: false, message: 'Employee not found' });
    }
    res.json({ success: true, data: employee });
  } catch (error) { next(error); }
};

export const createEmployee = async (req, res, next) => {
  try {
    const { name, email, password, phone, role } = req.body;

    if (role === 'customer') {
      return res.status(400).json({ success: false, message: 'Invalid role for employee' });
    }

    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ success: false, message: 'Email already in use' });

    const employee = await User.create({ name, email, password, phone, role });

    await AuditLog.create({
      user: req.user._id,
      userName: req.user.name,
      action: 'EMPLOYEE_CREATED',
      module: 'Employee',
      description: `Employee ${name} (${role}) created`,
    });

    res.status(201).json({ success: true, data: employee });
  } catch (error) { next(error); }
};

export const updateEmployee = async (req, res, next) => {
  try {
    const { name, phone, role, isActive } = req.body;
    const employee = await User.findByIdAndUpdate(
      req.params.id,
      { name, phone, role, isActive },
      { new: true, runValidators: true }
    );
    if (!employee) return res.status(404).json({ success: false, message: 'Employee not found' });

    await AuditLog.create({
      user: req.user._id,
      userName: req.user.name,
      action: 'EMPLOYEE_UPDATED',
      module: 'Employee',
      description: `Employee ${employee.name} updated`,
    });

    res.json({ success: true, data: employee });
  } catch (error) { next(error); }
};

export const resetEmployeePassword = async (req, res, next) => {
  try {
    const { newPassword } = req.body;
    const employee = await User.findById(req.params.id);
    if (!employee) return res.status(404).json({ success: false, message: 'Employee not found' });

    employee.password = newPassword;
    await employee.save();

    await AuditLog.create({
      user: req.user._id,
      userName: req.user.name,
      action: 'PASSWORD_RESET',
      module: 'Employee',
      description: `Password reset for employee ${employee.name}`,
    });

    res.json({ success: true, message: 'Password reset successfully' });
  } catch (error) { next(error); }
};
