import Order from '../models/Order.js';
import Payment from '../models/Payment.js';
import Expense from '../models/Expense.js';
import Reservation from '../models/Reservation.js';
import Ingredient from '../models/Ingredient.js';
import User from '../models/User.js';

export const getDashboardStats = async (req, res, next) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
    const monthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0, 23, 59, 59);

    const [
      totalOrders, todayOrders, pendingOrders, completedOrders,
      totalReservations, todayReservations,
      todaySales, monthlySales,
      availableTables, lowStockCount,
      recentOrders, recentPayments,
    ] = await Promise.all([
      Order.countDocuments(),
      Order.countDocuments({ createdAt: { $gte: today, $lt: tomorrow } }),
      Order.countDocuments({ status: { $in: ['pending', 'accepted', 'preparing'] } }),
      Order.countDocuments({ status: 'completed' }),
      Reservation.countDocuments(),
      Reservation.countDocuments({ reservationDate: { $gte: today, $lt: tomorrow } }),
      Payment.aggregate([
        { $match: { status: 'paid', createdAt: { $gte: today, $lt: tomorrow } } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      Payment.aggregate([
        { $match: { status: 'paid', createdAt: { $gte: monthStart, $lte: monthEnd } } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      (await import('../models/Table.js')).default.countDocuments({ status: 'available', isActive: true }),
      Ingredient.countDocuments({ isActive: true }).then(async () => {
        const all = await Ingredient.find({ isActive: true });
        return all.filter((i) => i.currentQuantity <= i.minimumLevel).length;
      }),
      Order.find().sort({ createdAt: -1 }).limit(5).populate('customer', 'name'),
      Payment.find({ status: 'paid' }).sort({ createdAt: -1 }).limit(5)
        .populate('order', 'orderNumber').populate('processedBy', 'name'),
    ]);

    res.json({
      success: true,
      data: {
        totalOrders,
        todayOrders,
        pendingOrders,
        completedOrders,
        totalReservations,
        todayReservations,
        todaySales: todaySales[0]?.total || 0,
        monthlySales: monthlySales[0]?.total || 0,
        availableTables,
        lowStockCount,
        recentOrders,
        recentPayments,
      },
    });
  } catch (error) { next(error); }
};

export const getSalesReport = async (req, res, next) => {
  try {
    const { period = 'daily', startDate, endDate } = req.query;

    const start = startDate ? new Date(startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const end = endDate ? new Date(endDate) : new Date();
    end.setHours(23, 59, 59, 999);

    let groupBy;
    if (period === 'daily') groupBy = { year: { $year: '$createdAt' }, month: { $month: '$createdAt' }, day: { $dayOfMonth: '$createdAt' } };
    else if (period === 'weekly') groupBy = { year: { $year: '$createdAt' }, week: { $week: '$createdAt' } };
    else groupBy = { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } };

    const salesData = await Payment.aggregate([
      { $match: { status: 'paid', createdAt: { $gte: start, $lte: end } } },
      { $group: { _id: groupBy, revenue: { $sum: '$amount' }, count: { $sum: 1 } } },
      { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } },
    ]);

    const expenseData = await Expense.aggregate([
      { $match: { date: { $gte: start, $lte: end } } },
      { $group: { _id: groupBy, total: { $sum: '$amount' } } },
    ]);

    const totalRevenue = salesData.reduce((s, d) => s + d.revenue, 0);
    const totalExpenses = expenseData.reduce((s, d) => s + d.total, 0);

    res.json({
      success: true,
      data: {
        salesData,
        expenseData,
        totalRevenue,
        totalExpenses,
        estimatedProfit: totalRevenue - totalExpenses,
        period,
        startDate: start,
        endDate: end,
      },
    });
  } catch (error) { next(error); }
};

export const getOrderReport = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    const start = startDate ? new Date(startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const end = endDate ? new Date(endDate) : new Date();

    const [byStatus, byType, topItems] = await Promise.all([
      Order.aggregate([
        { $match: { createdAt: { $gte: start, $lte: end } } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Order.aggregate([
        { $match: { createdAt: { $gte: start, $lte: end } } },
        { $group: { _id: '$orderType', count: { $sum: 1 }, revenue: { $sum: '$totalAmount' } } },
      ]),
      Order.aggregate([
        { $match: { status: 'completed', createdAt: { $gte: start, $lte: end } } },
        { $unwind: '$items' },
        { $group: { _id: '$items.name', count: { $sum: '$items.quantity' }, revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } } } },
        { $sort: { count: -1 } },
        { $limit: 10 },
      ]),
    ]);

    res.json({ success: true, data: { byStatus, byType, topItems } });
  } catch (error) { next(error); }
};

export const getRestaurantSettings = async (req, res, next) => {
  try {
    const { default: RestaurantSettings } = await import('../models/RestaurantSettings.js');
    let settings = await RestaurantSettings.findOne();
    if (!settings) {
      settings = await RestaurantSettings.create({ name: 'My Restaurant' });
    }
    res.json({ success: true, data: settings });
  } catch (error) { next(error); }
};

export const updateRestaurantSettings = async (req, res, next) => {
  try {
    const { default: RestaurantSettings } = await import('../models/RestaurantSettings.js');
    let settings = await RestaurantSettings.findOne();
    if (settings) {
      settings = await RestaurantSettings.findByIdAndUpdate(settings._id, req.body, { new: true, runValidators: true });
    } else {
      settings = await RestaurantSettings.create(req.body);
    }
    res.json({ success: true, data: settings });
  } catch (error) { next(error); }
};
