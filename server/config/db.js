import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);

    // ── Fix: drop all old unique indexes from the payments collection ──
    // These were created by old schema definitions and cause "duplicate key" errors.
    // We drop them here on every startup; Mongoose will recreate only what the
    // current schema defines (which has NO unique indexes on transactionRef).
    try {
      const col = conn.connection.db.collection('payments');

      // List all indexes and drop the problematic ones
      const indexes = await col.indexes();
      for (const idx of indexes) {
        const name = idx.name;
        // Drop any unique index that is NOT the default _id index
        if (name !== '_id_' && idx.unique === true) {
          await col.dropIndex(name);
          console.log(`✅ Dropped old unique index: ${name}`);
        }
      }
    } catch (err) {
      console.warn('Index cleanup skipped:', err.message);
    }

  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    process.exit(1);
  }
};

export default connectDB;
