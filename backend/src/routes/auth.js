const express = require('express');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const User = require('../models/User');
const { requireAuth } = require('../middleware/auth');
const { sendPasswordReset } = require('../services/emailService');

const router = express.Router();
const SALT_ROUNDS = 12;
const TOKEN_TTL = '12h';
const RESET_TTL_MS = 60 * 60 * 1000;

const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

const limiter = (limit) =>
  rateLimit({ windowMs: 15 * 60 * 1000, limit, standardHeaders: true, legacyHeaders: false });

const signToken = (user) =>
  jwt.sign({ sub: user._id.toString(), role: user.role }, process.env.JWT_SECRET, {
    expiresIn: TOKEN_TTL,
  });

const normalizeEmail = (email) => String(email).toLowerCase().trim();

async function findAndVerify(email, password) {
  const user = await User.findOne({ email: normalizeEmail(email) }).select('+passwordHash');
  if (!user) return null;
  const ok = await bcrypt.compare(password, user.passwordHash);
  return ok ? user : null;
}

// Public registration creates a frontend-tier account. Paying upgrades it to backend.
router.post('/register', limiter(20), async (req, res) => {
  const { email, password, name } = req.body || {};
  if (typeof email !== 'string' || typeof password !== 'string' || password.length < 8) {
    return res.status(400).json({ error: 'Email and a password of at least 8 characters are required' });
  }

  try {
    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const user = await User.create({
      email: normalizeEmail(email),
      name: typeof name === 'string' ? name.slice(0, 100) : '',
      passwordHash,
      role: 'frontend',
    });
    return res.status(201).json({ token: signToken(user), role: user.role });
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ error: 'Email already registered' });
    throw err;
  }
});

// Frontend and backend users log in here. Admin accounts are refused.
router.post('/login', limiter(20), async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const user = await findAndVerify(email, password);
  if (!user || user.role === 'admin') {
    return res.status(401).json({ error: 'Invalid email or password' });
  }
  return res.json({ token: signToken(user), role: user.role });
});

// Separate admin login with a stricter rate limit.
router.post('/admin/login', limiter(5), async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const user = await findAndVerify(email, password);
  if (!user || user.role !== 'admin') {
    return res.status(401).json({ error: 'Invalid admin credentials' });
  }
  return res.json({ token: signToken(user), role: user.role });
});

const GENERIC_RESET_RESPONSE = { message: 'If that email is registered, a reset link has been sent.' };

// Always answers the same way so the endpoint cannot be used to discover accounts.
router.post('/forgot-password', limiter(5), async (req, res) => {
  const { email } = req.body || {};
  if (typeof email !== 'string' || !email.trim()) {
    return res.status(400).json({ error: 'Email is required' });
  }

  const user = await User.findOne({ email: normalizeEmail(email) });
  if (user) {
    const token = crypto.randomBytes(32).toString('hex');
    user.resetTokenHash = hashToken(token);
    user.resetTokenExpires = new Date(Date.now() + RESET_TTL_MS);
    await user.save();
    try {
      await sendPasswordReset(user, token);
    } catch (err) {
      console.error('Password reset email failed', err.message);
    }
  }
  return res.json(GENERIC_RESET_RESPONSE);
});

router.post('/reset-password', limiter(10), async (req, res) => {
  const { token, password } = req.body || {};
  if (typeof token !== 'string' || typeof password !== 'string' || password.length < 8) {
    return res.status(400).json({ error: 'A valid token and a password of at least 8 characters are required' });
  }

  const user = await User.findOne({
    resetTokenHash: hashToken(token),
    resetTokenExpires: { $gt: new Date() },
  }).select('+resetTokenHash +resetTokenExpires');
  if (!user) return res.status(400).json({ error: 'This reset link is invalid or has expired' });

  user.passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  user.resetTokenHash = undefined;
  user.resetTokenExpires = undefined;
  await user.save();
  return res.json({ message: 'Password updated. You can now log in.' });
});

router.get('/me', requireAuth, (req, res) => {
  res.json({
    id: req.user._id,
    email: req.user.email,
    role: req.user.role,
    paid: req.user.paid,
    emailOptIn: req.user.emailOptIn,
  });
});

module.exports = router;
