import { Router } from 'express';
import { User } from '../models/User.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import { publicUser } from '../utils/tokens.js';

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

export default router;
