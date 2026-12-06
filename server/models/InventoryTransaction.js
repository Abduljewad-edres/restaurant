import mongoose from 'mongoose';

const inventoryTransactionSchema = new mongoose.Schema(
  {
    ingredient: { type: mongoose.Schema.Types.ObjectId, ref: 'Ingredient', required: true },
    type: {
      type: String,
      enum: ['purchase', 'consumption', 'waste', 'adjustment', 'return'],
      required: true,
    },
    quantity: { type: Number, required: true }, // positive = add, negative = deduct
    quantityBefore: { type: Number, required: true },
    quantityAfter: { type: Number, required: true },
    unitCost: { type: Number, default: 0 },
    totalCost: { type: Number, default: 0 },
    reference: { type: String, default: '' }, // order number, purchase ref, etc.
    order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
    notes: { type: String, default: '' },
    recordedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

export default mongoose.model('InventoryTransaction', inventoryTransactionSchema);
