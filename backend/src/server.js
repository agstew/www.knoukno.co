require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const mongoose = require('mongoose');
const authRoutes = require('./routes/auth');
const emailRoutes = require('./routes/email');

const app = express();

app.use(helmet());
app.use(cors({ origin: (process.env.CORS_ORIGIN || 'https://www.knoukno.co').split(',') }));
app.use(express.json({ limit: '100kb' }));
app.use('/api/auth', authRoutes);
app.use(
  '/api/email',
  rateLimit({ windowMs: 15 * 60 * 1000, limit: 100, standardHeaders: true, legacyHeaders: false }),
  emailRoutes
);

module.exports = app;

if (require.main === module) {
  const port = process.env.PORT || 4000;
  mongoose
    .connect(process.env.MONGODB_URI)
    .then(() => app.listen(port, () => console.log(`Kno U Kno API on port ${port}`)))
    .catch((err) => {
      console.error('Failed to connect to MongoDB', err);
      process.exit(1);
    });
}
