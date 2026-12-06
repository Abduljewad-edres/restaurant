import Payment from '../models/Payment.js';
import Order from '../models/Order.js';
import AuditLog from '../models/AuditLog.js';

// @desc  Get all payments with filters + server-side stats
// @route GET /api/payments
export const getPayments = async (req, res, next) => {
  try {
    const { status, method, page = 1, limit = 20, startDate, endDate, date } = req.query;
    const filter = {};

    if (status) filter.status = status;
    if (method) filter.paymentMethod = method;

    // Date filtering
    if (date) {
      const start = new Date(date);
      start.setHours(0, 0, 0, 0);
      const end = new Date(date);
      end.setHours(23, 59, 59, 999);
      filter.createdAt = { $gte: start, $lte: end };
    } else if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        filter.createdAt.$lte = end;
      }
    }

    const skip = (Number(page) - 1) * Number(limit);

    // Run all queries in parallel
    const [payments, total, stats, pendingCount] = await Promise.all([
      Payment.find(filter)
        .populate('order', 'orderNumber totalAmount orderType customerName roomNumber deliveryAddress')
        .populate('processedBy', 'name')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),

      Payment.countDocuments(filter),

      // Aggregate real totals across ALL payments matching the filter
      Payment.aggregate([
        { $match: filter },
        {
          $group: {
            _id: null,
            totalCollected: { $sum: { $cond: [{ $eq: ['$status', 'paid'] }, '$amount', 0] } },
            totalRefunded:  { $sum: { $cond: [{ $eq: ['$status', 'refunded'] }, '$amount', 0] } },
            paidCount:      { $sum: { $cond: [{ $eq: ['$status', 'paid'] }, 1, 0] } },
            pendingCount:   { $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] } },
            failedCount:    { $sum: { $cond: [{ $eq: ['$status', 'failed'] }, 1, 0] } },
          },
        },
      ]),

      // Count orders that still need payment
      Order.countDocuments({ paymentStatus: { $in: ['unpaid', 'pending'] } }),
    ]);

    const s = stats[0] || { totalCollected: 0, totalRefunded: 0, paidCount: 0, pendingCount: 0, failedCount: 0 };

    res.json({
      success: true,
      data: payments,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      stats: {
        totalCollected: s.totalCollected,
        totalRefunded:  s.totalRefunded,
        paidCount:      s.paidCount,
        pendingCount:   s.pendingCount,
        failedCount:    s.failedCount,
        ordersNeedPayment: pendingCount,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc  Get payment method breakdown (for charts)
// @route GET /api/payments/methods
export const getPaymentMethodStats = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    const match = { status: 'paid' };

    if (startDate || endDate) {
      match.createdAt = {};
      if (startDate) match.createdAt.$gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        match.createdAt.$lte = end;
      }
    }

    const breakdown = await Payment.aggregate([
      { $match: match },
      {
        $group: {
          _id:   '$paymentMethod',
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      { $sort: { total: -1 } },
    ]);

    // Daily totals for the last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const daily = await Payment.aggregate([
      { $match: { status: 'paid', createdAt: { $gte: thirtyDaysAgo } } },
      {
        $group: {
          _id: {
            year:  { $year: '$createdAt' },
            month: { $month: '$createdAt' },
            day:   { $dayOfMonth: '$createdAt' },
          },
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } },
    ]);

    res.json({ success: true, data: { breakdown, daily } });
  } catch (error) {
    next(error);
  }
};

// @desc  Process a payment
// @route POST /api/payments
export const processPayment = async (req, res, next) => {
  try {
    const { orderId, paymentMethod, note } = req.body;

    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    if (order.paymentStatus === 'paid') {
      return res.status(400).json({ success: false, message: 'Order is already paid' });
    }

    // Create payment with retry in case of any duplicate key collision
    let payment;
    let attempts = 0;
    while (attempts < 3) {
      try {
        payment = await Payment.create({
          order:         orderId,
          amount:        order.totalAmount,
          paymentMethod: paymentMethod || order.paymentMethod || 'cash',
          status:        'paid',
          note,
          processedBy:   req.user._id,
        });
        break; // success
      } catch (createErr) {
        if (createErr.code === 11000 && attempts < 2) {
          attempts++;
          // Small delay before retry
          await new Promise((r) => setTimeout(r, 50));
          continue;
        }
        throw createErr; // rethrow on 3rd failure
      }
    }

    // receiptNumber is generated automatically by the pre-save hook

    // Mark order as paid
    await Order.findByIdAndUpdate(orderId, {
      paymentStatus: 'paid',
      handledBy:     req.user._id,
    });

    await AuditLog.create({
      user:        req.user._id,
      userName:    req.user.name,
      action:      'PAYMENT_PROCESSED',
      module:      'Payment',
      description: `ETB ${order.totalAmount} processed for order #${order.orderNumber}`,
    });

    // Notify via socket
    req.io?.emit('paymentProcessed', {
      orderId:     order._id,
      orderNumber: order.orderNumber,
      amount:      order.totalAmount,
    });

    const populated = await payment.populate([
      { path: 'order',        select: 'orderNumber totalAmount items customerName' },
      { path: 'processedBy',  select: 'name' },
    ]);

    res.status(201).json({ success: true, data: populated });
  } catch (error) {
    next(error);
  }
};

// @desc  Get receipt
// @route GET /api/payments/:id/receipt
export const getReceipt = async (req, res, next) => {
  try {
    const payment = await Payment.findById(req.params.id)
      .populate({
        path:     'order',
        populate: { path: 'table', select: 'tableNumber' },
      })
      .populate('processedBy', 'name');

    if (!payment) return res.status(404).json({ success: false, message: 'Payment not found' });
    res.json({ success: true, data: payment });
  } catch (error) {
    next(error);
  }
};

// @desc  Get unpaid/pending orders (for the payment modal)
// @route GET /api/payments/unpaid-orders
export const getUnpaidOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({
      paymentStatus: { $in: ['unpaid', 'pending'] },
      status:        { $nin: ['cancelled'] },
    })
      .select('orderNumber totalAmount customerName orderType paymentMethod createdAt')
      .sort({ createdAt: -1 })
      .limit(100);

    res.json({ success: true, data: orders });
  } catch (error) {
    next(error);
  }
};
