require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');

// Creates or updates the admin account from ADMIN_EMAIL and ADMIN_PASSWORD.
async function run() {
  const { ADMIN_EMAIL, ADMIN_PASSWORD, MONGODB_URI } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 8) {
    throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD (at least 8 characters) in .env');
  }

  await mongoose.connect(MONGODB_URI);
  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);
  await User.updateOne(
    { email: ADMIN_EMAIL.toLowerCase().trim() },
    { $set: { role: 'admin', passwordHash } },
    { upsert: true }
  );
  console.log(`Admin account ready: ${ADMIN_EMAIL}`);
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
