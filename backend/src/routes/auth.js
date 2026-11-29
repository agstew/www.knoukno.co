import { Router } from 'express';
import bcrypt from 'bcryptjs';
import rateLimit from 'express-rate-limit';
import { v4 as uuidv4 } from 'uuid';
import { User } from '../models/User.js';
import { requireAuth } from '../middleware/auth.js';
import { publicUser, signToken } from '../utils/tokens.js';

const router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Too many attempts, try again later' },
});

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const BCRYPT_MAX_BYTES = 72;

function parseCredentials(body) {
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body?.password === 'string' ? body.password : '';
  if (!EMAIL_RE.test(email)) return { error: 'A valid email is required' };
  if (password.length < 8 || Buffer.byteLength(password) > BCRYPT_MAX_BYTES) {
    return { error: 'Password must be 8 to 72 bytes' };
  }
  return { email, password };
}

router.post('/register', authLimiter, async (req, res, next) => {
  const input = parseCredentials(req.body);
  if (input.error) return res.status(400).json({ error: input.error });

  try {
    const passwordHash = await bcrypt.hash(input.password, 12);
    const user = await User.create({ uuid: uuidv4(), email: input.email, passwordHash });
    return res.status(201).json({ token: signToken(user), user: publicUser(user) });
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ error: 'Email already registered' });
    return next(err);
  }
});

router.post('/login', authLimiter, async (req, res, next) => {
  const input = parseCredentials(req.body);
  if (input.error) return res.status(400).json({ error: input.error });

  try {
    const user = await User.findOne({ email: input.email }).select('+passwordHash');
    const ok = user && (await bcrypt.compare(input.password, user.passwordHash));
    if (!ok) return res.status(401).json({ error: 'Invalid email or password' });
    return res.json({ token: signToken(user), user: publicUser(user) });
  } catch (err) {
    return next(err);
  }
});

router.post('/logout', requireAuth, async (req, res, next) => {
  try {
    await User.updateOne({ _id: req.user._id }, { $inc: { tokenVersion: 1 } });
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
});

router.get('/me', requireAuth, (req, res) => {
  res.json({ user: publicUser(req.user) });
});

export default router;
