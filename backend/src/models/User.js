import mongoose from 'mongoose';
import { PLAN_LIMITS } from '../config/plans.js';

const userSchema = new mongoose.Schema(
  {
    uuid: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    plan: { type: String, enum: Object.keys(PLAN_LIMITS), default: 'free' },
    // Incremented on logout so previously issued JWTs stop working.
    tokenVersion: { type: Number, default: 0 },
    // Controls admin broadcasts and opt-in requests. Account emails are always sent.
    emailOptIn: { type: Boolean, default: true },
    subscriptionEndsAt: { type: Date, default: null },
    renewalReminderSentAt: { type: Date, default: null },
    // Set while a PayPal recurring subscription is active. PayPal bills it, so
    // subscriptionEndsAt stays null and no renewal reminder is sent.
    paypalSubscriptionId: { type: String, default: null },
  },
  { timestamps: true },
);

export const User = mongoose.model('User', userSchema);
