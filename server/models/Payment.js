import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema(
  {
    // No unique:true here — just a plain string field
    transactionRef: {
      type:    String,
      default: '',
      index:   false,   // explicitly no index
    },
    order: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'Order',
      required: true,
    },
    amount: { type: Number, required: true },
    paymentMethod: {
      type: String,
      enum: [
        'cash', 'bank_transfer', 'mobile_money',
        'telebirr', 'cbe_birr', 'card',
        'pay_on_delivery', 'online', 'other',
      ],
      required: true,
    },
    status: {
      type:    String,
      enum:    ['pending', 'paid', 'failed', 'refunded', 'partially_paid'],
      default: 'pending',
    },
    note:          { type: String, default: '' },
    processedBy:   { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    receiptNumber: { type: String, default: '' },
  },
  {
    timestamps:  true,
    // Tell Mongoose NOT to auto-sync indexes on this model
    // so it won't re-create any old index definitions from memory
    autoIndex: false,
  }
);

// Generate a unique reference — timestamp in base36 + random chars
function makeRef(prefix) {
  const ts  = Date.now().toString(36).toUpperCase();
  const r1  = Math.random().toString(36).substring(2, 7).toUpperCase();
  const r2  = Math.random().toString(36).substring(2, 7).toUpperCase();
  return `${prefix}-${ts}-${r1}${r2}`;
}

// Pre-save: always assign refs — purely in-memory, no DB lookup needed
paymentSchema.pre('save', function (next) {
  if (!this.transactionRef || this.transactionRef.trim() === '') {
    this.transactionRef = makeRef('TXN');
  }
  if (this.status === 'paid' && (!this.receiptNumber || this.receiptNumber.trim() === '')) {
    this.receiptNumber = makeRef('RCP');
  }
  next();
});

export default mongoose.model('Payment', paymentSchema);
