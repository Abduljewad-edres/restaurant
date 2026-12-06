import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
  {
    recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    role: { type: String }, // broadcast to a role (e.g., 'chef', 'cashier')
    type: {
      type: String,
      enum: [
        'new_order', 'order_accepted', 'order_preparing', 'order_ready',
        'order_completed', 'order_cancelled',
        'new_reservation', 'reservation_confirmed', 'reservation_cancelled',
        'payment_received', 'low_stock', 'announcement',
      ],
      required: true,
    },
    title: { type: String, required: true },
    message: { type: String, required: true },
    isRead: { type: Boolean, default: false },
    reference: { type: String, default: '' }, // order/reservation number
    referenceId: { type: mongoose.Schema.Types.ObjectId },
  },
  { timestamps: true }
);

notificationSchema.index({ recipient: 1, isRead: 1 });

export default mongoose.model('Notification', notificationSchema);
