const express = require('express');
const { requireAuth, requireRole } = require('../middleware/auth');
const {
  sendCampaignToOne,
  sendCampaignToAll,
  getCounts,
  setOptIn,
} = require('../services/emailService');
const User = require('../models/User');

const router = express.Router();

const setTokenOptIn = (value) => async (req, res) => {
  const user = await User.findOneAndUpdate(
    { unsubscribeToken: req.params.token },
    { emailOptIn: value },
    { new: true }
  );
  if (!user) return res.status(404).send('This link is not valid.');
  return res.send(
    value
      ? 'You are subscribed to Kno U Kno emails.'
      : 'You have been unsubscribed from Kno U Kno marketing emails.'
  );
};

// Email links from the welcome and campaign emails.
router.get('/unsubscribe/:token', setTokenOptIn(false));
router.get('/subscribe/:token', setTokenOptIn(true));

// Backend clients and admins can change their own opt-in from the dashboard.
router.patch('/preferences', requireAuth, requireRole('backend', 'admin'), async (req, res) => {
  const { emailOptIn } = req.body || {};
  if (typeof emailOptIn !== 'boolean') {
    return res.status(400).json({ error: 'emailOptIn must be true or false' });
  }
  const user = await setOptIn(req.user._id, emailOptIn);
  return res.json({ emailOptIn: user.emailOptIn });
});

// Admin: send a message to one user (mode "one") or all opted-in users (mode "all").
router.post('/admin/send', requireAuth, requireRole('admin'), async (req, res) => {
  const { mode, userId, subject, body } = req.body || {};
  if (typeof subject !== 'string' || typeof body !== 'string' || !subject || !body) {
    return res.status(400).json({ error: 'subject and body are required' });
  }
  if (subject.length > 200 || body.length > 10000) {
    return res.status(400).json({ error: 'subject or body is too long' });
  }

  if (mode === 'one') {
    if (!userId) return res.status(400).json({ error: 'userId is required for mode "one"' });
    return res.json(await sendCampaignToOne(userId, { subject, body }));
  }
  if (mode === 'all') {
    return res.json(await sendCampaignToAll({ subject, body }));
  }
  return res.status(400).json({ error: 'mode must be "one" or "all"' });
});

// Admin: list users so one recipient can be picked for a message.
router.get('/admin/users', requireAuth, requireRole('admin'), async (_req, res) => {
  const users = await User.find({}, 'email name role paid emailOptIn')
    .sort({ createdAt: -1 })
    .limit(500)
    .lean();
  res.json(users.map((u) => ({ id: u._id, email: u.email, name: u.name, role: u.role, paid: u.paid, emailOptIn: u.emailOptIn })));
});

// Admin: user counts (total, paid, opted in).
router.get('/admin/stats', requireAuth, requireRole('admin'), async (_req, res) => {
  res.json(await getCounts());
});

module.exports = router;
