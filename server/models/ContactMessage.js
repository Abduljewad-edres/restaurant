import mongoose from 'mongoose';

const contactMessageSchema = new mongoose.Schema(
  {
    name:    { type: String, required: true, trim: true },
    email:   { type: String, required: true, trim: true },
    subject: { type: String, default: 'No Subject', trim: true },
    message: { type: String, required: true },
    isRead:  { type: Boolean, default: false },
    isReplied: { type: Boolean, default: false },
    reply:   { type: String, default: '' },
    repliedAt: { type: Date },
    repliedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    // If the user was logged in
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

contactMessageSchema.index({ isRead: 1, createdAt: -1 });

export default mongoose.model('ContactMessage', contactMessageSchema);
