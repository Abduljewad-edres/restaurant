import mongoose from 'mongoose';

const menuItemSchema = new mongoose.Schema(
  {
    name:             { type: String, required: true, trim: true },
    description:      { type: String, default: '' },
    category:         { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    price:            { type: Number, required: true, min: 0 },
    // Primary image (first/main photo)
    image:            { type: String, default: '' },
    // Additional gallery images
    images:           [{ type: String }],
    isAvailable:      { type: Boolean, default: true },
    isPopular:        { type: Boolean, default: false },
    isFeatured:       { type: Boolean, default: false },
    preparationTime:  { type: Number, default: 15 },
    ingredients:      [{ type: String }],
    preparationNotes: { type: String, default: '' },
    tags:             [{ type: String }],
    sortOrder:        { type: Number, default: 0 },
  },
  { timestamps: true }
);

menuItemSchema.index({ name: 'text', description: 'text' });
menuItemSchema.index({ category: 1 });
menuItemSchema.index({ isAvailable: 1 });

export default mongoose.model('MenuItem', menuItemSchema);
