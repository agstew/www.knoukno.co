import 'dotenv/config';
import mongoose from 'mongoose';
import { sendDueRenewalReminders } from '../services/notifications.js';

// Run daily (for example as a Railway cron job): npm run send-reminders
await mongoose.connect(process.env.MONGODB_URI);
const sent = await sendDueRenewalReminders();
console.log(`Sent ${sent} renewal reminder(s)`);
await mongoose.disconnect();
