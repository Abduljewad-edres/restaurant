import mongoose from 'mongoose';

const tableSchema = new mongoose.Schema(
  {
    tableNumber: { type: String, required: true, unique: true, trim: true },
    capacity:    { type: Number, required: true, min: 1 },
    status: {
      type: String,
      enum: ['available', 'reserved', 'occupied', 'cleaning', 'unavailable'],
      default: 'available',
    },
    location:  { type: String, default: '' },   // Indoor | Outdoor | VIP
    price:     { type: Number, default: 0 },     // reservation fee in ETB
    notes:     { type: String, default: '' },
    isActive:  { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('Table', tableSchema);
