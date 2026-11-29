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
  },
  { timestamps: true },
);

export const User = mongoose.model('User', userSchema);
