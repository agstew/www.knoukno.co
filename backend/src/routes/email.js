import { Router } from 'express';
import { User } from '../models/User.js';
import { verifyEmailOptToken } from '../utils/emailTokens.js';

const router = Router();

const page = (message) =>
  `<!doctype html><html><body style="font-family:Arial,sans-serif;text-align:center;margin-top:4rem">
  <h1 style="color:#1e90ff">Kno U Kno</h1><p>${message}</p></body></html>`;

// Public: reached from the link in an email, so no login is required.
router.get('/opt', async (req, res) => {
  let payload;
  try {
    payload = verifyEmailOptToken(String(req.query.token || ''));
  } catch {
    return res.status(400).type('html').send(page('This link is invalid or has expired.'));
  }

  const emailOptIn = payload.choice === 'in';
  const user = await User.findOneAndUpdate({ uuid: payload.sub }, { emailOptIn });
  if (!user) return res.status(404).type('html').send(page('Account not found.'));

  return res
    .type('html')
    .send(
      page(
        emailOptIn
          ? 'You are subscribed to Kno U Kno emails.'
          : 'You have unsubscribed from Kno U Kno emails.',
      ),
    );
});

export default router;
