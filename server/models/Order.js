import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema({
  menuItem: { type: mongoose.Schema.Types.ObjectId, ref: 'MenuItem' },
  name:     { type: String, required: true },   // snapshot at order time
  price:    { type: Number, required: true },   // snapshot at order time
  quantity: { type: Number, required: true, min: 1 },
  specialInstructions: { type: String, default: '' },
  status: {
    type: String,
    enum: ['pending', 'preparing', 'ready', 'served'],
    default: 'pending',
  },
});

const orderSchema = new mongoose.Schema(
  {
    orderNumber:  { type: String, unique: true },
    customer:     { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    customerName: { type: String, default: '' },
    customerPhone:{ type: String, default: '' },
    table:        { type: mongoose.Schema.Types.ObjectId, ref: 'Table' },
    tableNumber:  { type: String, default: '' },
    // Room / accommodation field (for hotel-style restaurants)
    roomNumber:   { type: String, default: '' },
    reservation:  { type: mongoose.Schema.Types.ObjectId, ref: 'Reservation' },

    orderType: {
      type: String,
      enum: ['dine_in', 'takeaway', 'delivery', 'room_service', 'online'],
      required: true,
    },

    // Payment info submitted at order time
    paymentMethod: {
      type: String,
      enum: ['cash', 'bank_transfer', 'mobile_money', 'telebirr', 'cbe_birr', 'card', 'online', 'pay_on_delivery', 'other'],
      default: 'cash',
    },

    items:         [orderItemSchema],
    subtotal:      { type: Number, required: true, default: 0 },
    taxAmount:     { type: Number, default: 0 },
    serviceCharge: { type: Number, default: 0 },
    discountAmount:{ type: Number, default: 0 },
    deliveryCharge:{ type: Number, default: 0 },
    totalAmount:   { type: Number, required: true, default: 0 },

    status: {
      type: String,
      enum: ['pending','accepted','preparing','ready','out_for_delivery','completed','cancelled'],
      default: 'pending',
    },
    paymentStatus: {
      type: String,
      enum: ['unpaid','pending','paid','failed','partially_paid','refunded'],
      default: 'unpaid',
    },

    notes:        { type: String, default: '' },
    cancelReason: { type: String, default: '' },
    createdBy:    { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    handledBy:    { type: mongoose.Schema.Types.ObjectId, ref: 'User' },

    // Full address for delivery / room service
    deliveryAddress: { type: String, default: '' },

    estimatedTime: { type: Number, default: 30 },   // minutes
    completedAt:   { type: Date },
    // Customer-uploaded payment receipt image
    receiptImage:  { type: String, default: '' },
  },
  { timestamps: true }
);

orderSchema.pre('save', async function (next) {
  if (!this.orderNumber) {
    const count = await mongoose.model('Order').countDocuments();
    this.orderNumber = `ORD-${String(count + 1).padStart(6, '0')}`;
  }
  next();
});

orderSchema.index({ status: 1, createdAt: -1 });
orderSchema.index({ customer: 1 });
orderSchema.index({ orderNumber: 1 });

export default mongoose.model('Order', orderSchema);
