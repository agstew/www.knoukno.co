import { User } from '../models/User.js';
import { verifyToken } from '../utils/tokens.js';

export async function requireAuth(req, res, next) {
  const header = req.get('authorization') || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Authentication required' });

  let payload;
  try {
    payload = verifyToken(token);
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }

  const user = await User.findOne({ uuid: payload.sub });
  if (!user || user.tokenVersion !== payload.v) {
    return res.status(401).json({ error: 'Session has ended' });
  }

  req.user = user;
  return next();
}

export function requireAdmin(req, res, next) {
  if (req.user?.role !== 'admin') return res.status(403).json({ error: 'Admin only' });
  return next();
}
