import mongoose from 'mongoose';

const ingredientSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    category: { type: String, default: 'General' },
    unit: { type: String, required: true }, // kg, g, L, ml, pcs
    currentQuantity: { type: Number, default: 0, min: 0 },
    minimumLevel: { type: Number, default: 10 },
    purchasePrice: { type: Number, default: 0 },
    supplier: { type: String, default: '' },
    isActive: { type: Boolean, default: true },
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

ingredientSchema.virtual('isLowStock').get(function () {
  return this.currentQuantity <= this.minimumLevel;
});

export default mongoose.model('Ingredient', ingredientSchema);
