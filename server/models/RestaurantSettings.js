import mongoose from 'mongoose';

const restaurantSettingsSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, default: 'My Restaurant' },
    logo: { type: String, default: '' },
    coverImage: { type: String, default: '' },
    description: { type: String, default: '' },
    email: { type: String, default: '' },
    phone: { type: String, default: '' },
    address: { type: String, default: '' },
    city: { type: String, default: '' },
    country: { type: String, default: 'Ethiopia' },
    currency: { type: String, default: 'ETB' },
    openingHours: {
      monday: { open: { type: String, default: '08:00' }, close: { type: String, default: '22:00' }, isOpen: { type: Boolean, default: true } },
      tuesday: { open: { type: String, default: '08:00' }, close: { type: String, default: '22:00' }, isOpen: { type: Boolean, default: true } },
      wednesday: { open: { type: String, default: '08:00' }, close: { type: String, default: '22:00' }, isOpen: { type: Boolean, default: true } },
      thursday: { open: { type: String, default: '08:00' }, close: { type: String, default: '22:00' }, isOpen: { type: Boolean, default: true } },
      friday: { open: { type: String, default: '08:00' }, close: { type: String, default: '22:00' }, isOpen: { type: Boolean, default: true } },
      saturday: { open: { type: String, default: '09:00' }, close: { type: String, default: '23:00' }, isOpen: { type: Boolean, default: true } },
      sunday: { open: { type: String, default: '09:00' }, close: { type: String, default: '21:00' }, isOpen: { type: Boolean, default: true } },
    },
    socialMedia: {
      facebook:  { type: String, default: '' },
      instagram: { type: String, default: '' },
      twitter:   { type: String, default: '' },
      whatsapp:  { type: String, default: '' },
      tiktok:    { type: String, default: '' },
      youtube:   { type: String, default: '' },
      telegram:  { type: String, default: '' },
    },
    taxRate: { type: Number, default: 0 },
    serviceCharge: { type: Number, default: 0 },
    deliveryEnabled: { type: Boolean, default: false },
    deliveryCharge: { type: Number, default: 0 },
    reservationEnabled: { type: Boolean, default: true },
    policies: { type: String, default: '' },
    paymentMethods: {
      cash: { type: Boolean, default: true },
      bankTransfer: { type: Boolean, default: false },
      mobileMoney: { type: Boolean, default: false },
    },
  },
  { timestamps: true }
);

export default mongoose.model('RestaurantSettings', restaurantSettingsSchema);
