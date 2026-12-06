import Expense from '../models/Expense.js';

export const getExpenses = async (req, res, next) => {
  try {
    const { category, startDate, endDate, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (category) filter.category = category;
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }

    const skip = (Number(page) - 1) * Number(limit);
    const [expenses, total] = await Promise.all([
      Expense.find(filter)
        .populate('recordedBy', 'name')
        .sort({ date: -1 })
        .skip(skip).limit(Number(limit)),
      Expense.countDocuments(filter),
    ]);

    // Calculate total amount
    const totalAmount = await Expense.aggregate([
      { $match: filter },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);

    res.json({ success: true, data: expenses, total, totalAmount: totalAmount[0]?.total || 0 });
  } catch (error) { next(error); }
};

export const createExpense = async (req, res, next) => {
  try {
    const data = { ...req.body, recordedBy: req.user._id };
    if (req.file) data.document = `/uploads/${req.file.filename}`;
    const expense = await Expense.create(data);
    res.status(201).json({ success: true, data: expense });
  } catch (error) { next(error); }
};

export const updateExpense = async (req, res, next) => {
  try {
    const expense = await Expense.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!expense) return res.status(404).json({ success: false, message: 'Expense not found' });
    res.json({ success: true, data: expense });
  } catch (error) { next(error); }
};

export const deleteExpense = async (req, res, next) => {
  try {
    const expense = await Expense.findByIdAndDelete(req.params.id);
    if (!expense) return res.status(404).json({ success: false, message: 'Expense not found' });
    res.json({ success: true, message: 'Expense deleted' });
  } catch (error) { next(error); }
};
