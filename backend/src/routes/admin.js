import { Router } from 'express';
import { User } from '../models/User.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import { publicUser } from '../utils/tokens.js';
import { sendOptInRequests, broadcast } from '../services/notifications.js';

const router = Router();

router.use(requireAuth, requireAdmin);

router.get('/users', async (req, res, next) => {
  try {
    const users = await User.find().sort({ createdAt: -1 }).limit(100);
    res.json({ users: users.map(publicUser) });
  } catch (err) {
    next(err);
  }
});

router.post('/emails/opt-in-request', async (req, res) => {
  res.json(await sendOptInRequests());
});

router.post('/emails/broadcast', async (req, res) => {
  const subject = typeof req.body?.subject === 'string' ? req.body.subject.trim() : '';
  const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
  if (!subject || subject.length > 200) return res.status(400).json({ error: 'Subject is required (max 200 characters)' });
  if (!text || text.length > 5000) return res.status(400).json({ error: 'Message is required (max 5000 characters)' });

  res.json(await broadcast({ subject, text }));
});

export default router;
