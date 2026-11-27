const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

// Roles: frontend (registered visitor), backend (paid client), admin (separate login).
const userSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    name: { type: String, trim: true, default: '' },
    role: { type: String, enum: ['frontend', 'backend', 'admin'], default: 'frontend' },
    paid: { type: Boolean, default: false },
    paidAt: Date,
    welcomeEmailSentAt: Date,
    // Marketing/bulk email is opt-in only; the welcome email is sent after payment regardless.
    emailOptIn: { type: Boolean, default: false },
    resetTokenHash: { type: String, select: false },
    resetTokenExpires: { type: Date, select: false },
    unsubscribeToken: { type: String, unique: true, default: () => uuidv4() },
  },
  { timestamps: true }
);

module.exports = mongoose.models.User || mongoose.model('User', userSchema);
