/**
 * Seed script — creates initial admin user, categories, and restaurant settings.
 * Run once: node utils/seed.js
 */
import 'dotenv/config';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Category from '../models/Category.js';
import RestaurantSettings from '../models/RestaurantSettings.js';
import Table from '../models/Table.js';

await mongoose.connect(process.env.MONGO_URI);
console.log('Connected to MongoDB');

// Admin
const existing = await User.findOne({ email: 'admin@restaurant.com' });
if (!existing) {
  await User.create({
    name: 'Restaurant Admin',
    email: 'admin@restaurant.com',
    password: 'admin123',
    role: 'admin',
    phone: '+251911000000',
  });
  console.log('✅ Admin created: admin@restaurant.com / admin123');
} else {
  console.log('ℹ️  Admin already exists');
}

// Categories
const cats = ['Breakfast', 'Lunch', 'Dinner', 'Traditional Ethiopian Food', 'Fast Food', 'Beverages', 'Desserts'];
for (const name of cats) {
  const exists = await Category.findOne({ name });
  if (!exists) await Category.create({ name });
}
console.log(`✅ ${cats.length} categories ensured`);

// Restaurant Settings
const settings = await RestaurantSettings.findOne();
if (!settings) {
  await RestaurantSettings.create({
    name: 'RestaurantPro',
    email: 'info@restaurantpro.et',
    phone: '+251911234567',
    address: 'Bole Road, Addis Ababa',
    city: 'Addis Ababa',
    country: 'Ethiopia',
    currency: 'ETB',
    description: 'Authentic Ethiopian cuisine with a modern twist.',
    taxRate: 15,
    serviceCharge: 5,
    reservationEnabled: true,
  });
  console.log('✅ Restaurant settings created');
}

// Sample Tables
const tableCount = await Table.countDocuments();
if (tableCount === 0) {
  const tables = [];
  for (let i = 1; i <= 10; i++) {
    tables.push({ tableNumber: `T-${String(i).padStart(2, '0')}`, capacity: i <= 6 ? 4 : i <= 9 ? 6 : 10, location: i <= 5 ? 'Indoor' : 'Outdoor' });
  }
  await Table.insertMany(tables);
  console.log('✅ 10 sample tables created');
}

console.log('\n🎉 Seed complete! Start the server with: npm run dev');
await mongoose.disconnect();
