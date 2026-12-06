import mongoose from 'mongoose';

function makeRef() {
  const ts  = Date.now().toString(36).toUpperCase();
  const rnd = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `RES-${ts}-${rnd}`;
}

const reservationSchema = new mongoose.Schema(
  {
    reservationNumber: { type: String, default: '' },
    customer:          { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    customerName:      { type: String, required: true },
    customerPhone:     { type: String, required: true },
    customerEmail:     { type: String, default: '' },
    table:             { type: mongoose.Schema.Types.ObjectId, ref: 'Table' },
    tableNumber:       { type: String, default: '' },
    tablePrice:        { type: Number, default: 0 },     // snapshot of table price at booking time
    guestCount:        { type: Number, required: true, min: 1 },
    reservationDate:   { type: Date,   required: true },
    reservationTime:   { type: String, required: true },
    duration:          { type: Number, default: 90 },
    status: {
      type: String,
      enum: ['pending','confirmed','checked_in','completed','cancelled','rejected','no_show'],
      default: 'pending',
    },
    specialRequests:   { type: String, default: '' },
    notes:             { type: String, default: '' },
    handledBy:         { type: mongoose.Schema.Types.ObjectId, ref: 'User' },

    // Payment
    paymentMethod: {
      type: String,
      enum: ['cash','bank_transfer','telebirr','cbe_birr','mobile_money','card','other','none'],
      default: 'none',
    },
    paymentStatus: {
      type: String,
      enum: ['unpaid','pending','paid'],
      default: 'unpaid',
    },
    receiptImage: { type: String, default: '' },
  },
  { timestamps: true }
);

// Always generate a unique reservation number
reservationSchema.pre('save', function (next) {
  if (!this.reservationNumber || this.reservationNumber.trim() === '') {
    this.reservationNumber = makeRef();
  }
  if (this.paymentMethod !== 'none' && this.paymentMethod !== 'cash' && this.receiptImage) {
    this.paymentStatus = 'pending'; // uploaded — waiting admin verify
  }
  next();
});

reservationSchema.index({ reservationDate: 1, status: 1 });
reservationSchema.index({ customer: 1 });

export default mongoose.model('Reservation', reservationSchema);
