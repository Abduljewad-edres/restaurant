import Reservation from '../models/Reservation.js';
import Table from '../models/Table.js';
import Notification from '../models/Notification.js';

// ─── Public: get available tables for a date/time/guestCount ──
export const getAvailableTables = async (req, res, next) => {
  try {
    const { date, time, guestCount = 1 } = req.query;

    if (!date || !time) {
      return res.status(400).json({ success: false, message: 'date and time are required' });
    }

    // Find tables already reserved at this date+time
    const dateStart = new Date(date); dateStart.setHours(0, 0, 0, 0);
    const dateEnd   = new Date(date); dateEnd.setHours(23, 59, 59, 999);

    const conflicting = await Reservation.find({
      reservationDate: { $gte: dateStart, $lte: dateEnd },
      reservationTime: time,
      status: { $in: ['pending', 'confirmed', 'checked_in'] },
    }).select('table');

    const takenIds = conflicting.map((r) => r.table).filter(Boolean);

    // Return all active tables — mark each as available or not
    const tables = await Table.find({ isActive: true })
      .sort({ capacity: 1 })
      .select('tableNumber capacity location price status notes');

    const result = tables.map((t) => ({
      _id:         t._id,
      tableNumber: t.tableNumber,
      capacity:    t.capacity,
      location:    t.location,
      price:       t.price || 0,
      notes:       t.notes,
      isAvailable: (
        !takenIds.some((id) => String(id) === String(t._id)) &&
        t.status !== 'unavailable' &&
        t.status !== 'occupied' &&
        t.capacity >= Number(guestCount)
      ),
    }));

    res.json({ success: true, data: result });
  } catch (error) { next(error); }
};

// ─── Admin: list all reservations ─────────────────────────────
export const getReservations = async (req, res, next) => {
  try {
    const { status, date, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (date) {
      const start = new Date(date); start.setHours(0, 0, 0, 0);
      const end   = new Date(date); end.setHours(23, 59, 59, 999);
      filter.reservationDate = { $gte: start, $lte: end };
    }

    const skip = (Number(page) - 1) * Number(limit);
    const [reservations, total] = await Promise.all([
      Reservation.find(filter)
        .populate('table',    'tableNumber capacity price')
        .populate('customer', 'name email')
        .sort({ reservationDate: 1 })
        .skip(skip).limit(Number(limit)),
      Reservation.countDocuments(filter),
    ]);

    res.json({ success: true, data: reservations, total });
  } catch (error) { next(error); }
};

// ─── Customer: my reservations ────────────────────────────────
export const getMyReservations = async (req, res, next) => {
  try {
    const reservations = await Reservation.find({ customer: req.user._id })
      .populate('table', 'tableNumber capacity location price')
      .sort({ reservationDate: -1 });
    res.json({ success: true, data: reservations });
  } catch (error) { next(error); }
};

// ─── Create reservation (with table choice + payment) ─────────
export const createReservation = async (req, res, next) => {
  try {
    const {
      reservationDate, reservationTime, guestCount,
      customerName, customerPhone, customerEmail,
      specialRequests, tableId, paymentMethod,
    } = req.body;

    // Validate chosen table is not already reserved at this slot
    if (tableId) {
      const dateStart = new Date(reservationDate); dateStart.setHours(0, 0, 0, 0);
      const dateEnd   = new Date(reservationDate); dateEnd.setHours(23, 59, 59, 999);

      const conflict = await Reservation.findOne({
        table:           tableId,
        reservationDate: { $gte: dateStart, $lte: dateEnd },
        reservationTime,
        status:          { $in: ['pending', 'confirmed', 'checked_in'] },
      });

      if (conflict) {
        return res.status(400).json({
          success: false,
          message: 'This table is already reserved for that date and time. Please choose another.',
        });
      }
    }

    // If no table chosen, auto-assign the smallest available
    let assignedTable = tableId || null;
    let tablePrice    = 0;

    if (assignedTable) {
      const tbl = await Table.findById(assignedTable);
      tablePrice = tbl?.price || 0;
    } else {
      const dateStart = new Date(reservationDate); dateStart.setHours(0, 0, 0, 0);
      const dateEnd   = new Date(reservationDate); dateEnd.setHours(23, 59, 59, 999);
      const taken = await Reservation.find({
        reservationDate: { $gte: dateStart, $lte: dateEnd },
        reservationTime,
        status: { $in: ['pending', 'confirmed', 'checked_in'] },
      }).select('table');
      const takenIds = taken.map((r) => r.table).filter(Boolean);

      const tbl = await Table.findOne({
        _id:      { $nin: takenIds },
        capacity: { $gte: Number(guestCount) },
        isActive: true,
        status:   { $in: ['available', 'reserved'] },
      }).sort({ capacity: 1 });

      assignedTable = tbl?._id || null;
      tablePrice    = tbl?.price || 0;
    }

    // Handle receipt upload
    const receiptImage = req.file ? `/uploads/${req.file.filename}` : '';

    const reservation = await Reservation.create({
      customer:        req.user?.role === 'customer' ? req.user._id : undefined,
      customerName,
      customerPhone,
      customerEmail,
      guestCount:      Number(guestCount),
      reservationDate,
      reservationTime,
      specialRequests,
      table:           assignedTable || undefined,
      tablePrice,
      paymentMethod:   paymentMethod || 'none',
      paymentStatus:   receiptImage ? 'pending' : 'unpaid',
      receiptImage,
    });

    // Notify admin
    await Notification.create({
      role:        'admin',
      type:        'new_reservation',
      title:       'New Reservation',
      message:     `${customerName} reserved a table for ${guestCount} guests on ${new Date(reservationDate).toLocaleDateString()} at ${reservationTime}`,
      reference:   reservation.reservationNumber,
      referenceId: reservation._id,
    });

    req.io?.emit('newReservation', reservation);

    // Populate for response
    const populated = await reservation.populate('table', 'tableNumber capacity location price');
    res.status(201).json({ success: true, data: populated });
  } catch (error) { next(error); }
};

// ─── Admin: update status ──────────────────────────────────────
export const updateReservationStatus = async (req, res, next) => {
  try {
    const { status, tableId, notes } = req.body;
    const updateData = { status, notes, handledBy: req.user._id };
    if (tableId) updateData.table = tableId;

    if (status === 'confirmed' && tableId) {
      const reservation = await Reservation.findById(req.params.id);
      const conflict = await Reservation.findOne({
        _id:             { $ne: req.params.id },
        table:           tableId,
        reservationDate: reservation.reservationDate,
        reservationTime: reservation.reservationTime,
        status:          { $in: ['confirmed', 'checked_in'] },
      });
      if (conflict) {
        return res.status(400).json({ success: false, message: 'Table already confirmed for this time slot' });
      }
    }

    const reservation = await Reservation.findByIdAndUpdate(req.params.id, updateData, { new: true })
      .populate('table',    'tableNumber price')
      .populate('customer', 'name email');

    if (!reservation) return res.status(404).json({ success: false, message: 'Reservation not found' });

    if (tableId && status === 'confirmed') {
      await Table.findByIdAndUpdate(tableId, { status: 'reserved' });
    }

    req.io?.emit('reservationUpdated', reservation);
    res.json({ success: true, data: reservation });
  } catch (error) { next(error); }
};

// ─── Customer: cancel ─────────────────────────────────────────
export const cancelReservation = async (req, res, next) => {
  try {
    const reservation = await Reservation.findById(req.params.id);
    if (!reservation) return res.status(404).json({ success: false, message: 'Reservation not found' });

    if (req.user.role === 'customer' && String(reservation.customer) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    reservation.status = 'cancelled';
    await reservation.save();

    if (reservation.table) {
      await Table.findByIdAndUpdate(reservation.table, { status: 'available' });
    }

    res.json({ success: true, data: reservation });
  } catch (error) { next(error); }
};
