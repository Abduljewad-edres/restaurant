import Order from '../models/Order.js';
import MenuItem from '../models/MenuItem.js';
import Table from '../models/Table.js';
import Notification from '../models/Notification.js';
import RestaurantSettings from '../models/RestaurantSettings.js';

const calcOrderTotals = async (items) => {
  const settings = await RestaurantSettings.findOne();
  const taxRate = settings?.taxRate || 0;
  const serviceChargeRate = settings?.serviceCharge || 0;

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const taxAmount = (subtotal * taxRate) / 100;
  const serviceCharge = (subtotal * serviceChargeRate) / 100;
  const totalAmount = subtotal + taxAmount + serviceCharge;

  return { subtotal, taxAmount, serviceCharge, totalAmount };
};

export const getOrders = async (req, res, next) => {
  try {
    const { status, orderType, page = 1, limit = 20, date } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (orderType) filter.orderType = orderType;
    if (date) {
      const start = new Date(date);
      const end = new Date(date);
      end.setDate(end.getDate() + 1);
      filter.createdAt = { $gte: start, $lt: end };
    }

    const skip = (Number(page) - 1) * Number(limit);
    const [orders, total] = await Promise.all([
      Order.find(filter)
        .populate('table', 'tableNumber')
        .populate('customer', 'name phone')
        .populate('createdBy', 'name')
        .sort({ createdAt: -1 })
        .skip(skip).limit(Number(limit)),
      Order.countDocuments(filter),
    ]);

    res.json({ success: true, data: orders, total });
  } catch (error) { next(error); }
};

export const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ customer: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50);
    res.json({ success: true, data: orders });
  } catch (error) { next(error); }
};

export const getOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('table', 'tableNumber capacity')
      .populate('customer', 'name email phone')
      .populate('createdBy', 'name role');
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    res.json({ success: true, data: order });
  } catch (error) { next(error); }
};

export const createOrder = async (req, res, next) => {
  try {
    const {
      items, orderType, tableId, tableNumber, roomNumber,
      customerName, customerPhone, notes, deliveryAddress, paymentMethod,
    } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Order must have at least one item' });
    }

    // Validate and snapshot menu items (BR-07)
    const enrichedItems = await Promise.all(
      items.map(async (item) => {
        const menuItem = await MenuItem.findById(item.menuItemId || item.menuItem);
        if (!menuItem) throw new Error(`Menu item not found: ${item.menuItemId}`);
        if (!menuItem.isAvailable) throw new Error(`${menuItem.name} is not currently available`);
        return {
          menuItem: menuItem._id,
          name: menuItem.name,
          price: menuItem.price,
          quantity: item.quantity,
          specialInstructions: item.specialInstructions || '',
        };
      })
    );

    const { subtotal, taxAmount, serviceCharge, totalAmount } = await calcOrderTotals(enrichedItems);

    // Check table availability for dine-in (BR-12)
    if (orderType === 'dine_in' && tableId) {
      const activeOrder = await Order.findOne({
        table: tableId,
        status: { $in: ['pending', 'accepted', 'preparing', 'ready'] },
      });
      if (activeOrder) {
        return res.status(400).json({ success: false, message: 'Table already has an active order' });
      }
    }

    const order = await Order.create({
      customer: req.user?.role === 'customer' ? req.user._id : undefined,
      customerName: customerName || req.user?.name || '',
      customerPhone: customerPhone || req.user?.phone || '',
      table: tableId || undefined,
      tableNumber,
      roomNumber,
      orderType,
      paymentMethod: paymentMethod || 'cash',
      items: enrichedItems,
      subtotal,
      taxAmount,
      serviceCharge,
      totalAmount,
      notes,
      deliveryAddress,
      createdBy: req.user._id,
    });

    // Update table status
    if (tableId && orderType === 'dine_in') {
      await Table.findByIdAndUpdate(tableId, { status: 'occupied' });
    }

    // Notify kitchen
    await Notification.create({
      role: 'chef',
      type: 'new_order',
      title: 'New Order',
      message: `New ${orderType} order #${order.orderNumber} has arrived`,
      reference: order.orderNumber,
      referenceId: order._id,
    });

    req.io?.emit('newOrder', order);

    res.status(201).json({ success: true, data: order });
  } catch (error) { next(error); }
};

export const updateOrderStatus = async (req, res, next) => {
  try {
    const { status, cancelReason } = req.body;
    const order = await Order.findById(req.params.id).populate('table');
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    order.status = status;
    if (cancelReason) order.cancelReason = cancelReason;
    if (status === 'completed') {
      order.completedAt = new Date();
      if (order.table) {
        await Table.findByIdAndUpdate(order.table._id, { status: 'cleaning' });
      }
    }

    await order.save();

    // Emit real-time update
    req.io?.emit('orderStatusUpdated', { orderId: order._id, status, orderNumber: order.orderNumber });

    // Notify waiter when order is ready
    if (status === 'ready') {
      await Notification.create({
        role: 'waiter',
        type: 'order_ready',
        title: 'Order Ready',
        message: `Order #${order.orderNumber} is ready to be served`,
        reference: order.orderNumber,
        referenceId: order._id,
      });
      req.io?.emit('orderReady', { orderId: order._id, orderNumber: order.orderNumber, tableNumber: order.tableNumber });
    }

    res.json({ success: true, data: order });
  } catch (error) { next(error); }
};

export const getKitchenOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({
      status: { $in: ['accepted', 'preparing'] },
    })
      .populate('table', 'tableNumber')
      .sort({ createdAt: 1 });
    res.json({ success: true, data: orders });
  } catch (error) { next(error); }
};

// ─── Public: Track order by order number (no auth required) ──
// @route GET /api/orders/track/:orderNumber
export const trackOrder = async (req, res, next) => {
  try {
    const { orderNumber } = req.params;
    if (!orderNumber) {
      return res.status(400).json({ success: false, message: 'Order number is required' });
    }

    // Case-insensitive search, also try with ORD- prefix if not provided
    const search = orderNumber.toUpperCase().startsWith('ORD-')
      ? orderNumber.toUpperCase()
      : `ORD-${orderNumber.toUpperCase()}`;

    const order = await Order.findOne({
      orderNumber: { $regex: new RegExp(`^${search}$`, 'i') },
    }).populate('table', 'tableNumber');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'No order found with that number. Please check and try again.',
      });
    }

    // Return safe subset — no need to expose internal IDs or customer PII fully
    res.json({
      success: true,
      data: {
        _id:           order._id,
        orderNumber:   order.orderNumber,
        status:        order.status,
        paymentStatus: order.paymentStatus,
        paymentMethod: order.paymentMethod,
        orderType:     order.orderType,
        tableNumber:   order.tableNumber || order.table?.tableNumber,
        roomNumber:    order.roomNumber,
        deliveryAddress: order.deliveryAddress,
        customerName:  order.customerName,
        items:         order.items,
        subtotal:      order.subtotal,
        taxAmount:     order.taxAmount,
        serviceCharge: order.serviceCharge,
        totalAmount:   order.totalAmount,
        notes:         order.notes,
        estimatedTime: order.estimatedTime,
        receiptImage:  order.receiptImage,
        createdAt:     order.createdAt,
        completedAt:   order.completedAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ─── Upload payment receipt for an order ─────────────────────
// @route PATCH /api/orders/:id/receipt
export const uploadReceipt = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No receipt image uploaded' });
    }
    const receiptPath = `/uploads/${req.file.filename}`;
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { receiptImage: receiptPath, paymentStatus: 'pending' },
      { new: true }
    );
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }
    // Notify admin/cashier
    req.io?.emit('receiptUploaded', {
      orderId:     order._id,
      orderNumber: order.orderNumber,
      receiptImage: receiptPath,
    });
    res.json({ success: true, data: { receiptImage: receiptPath, paymentStatus: order.paymentStatus } });
  } catch (error) {
    next(error);
  }
};
