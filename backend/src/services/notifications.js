import { User } from '../models/User.js';
import { sendEmail } from './email.js';
import { signEmailOptToken } from '../utils/emailTokens.js';
import { welcomeEmail, optInRequestEmail, renewalReminderEmail, broadcastEmail } from '../emails/templates.js';

const DAY_MS = 24 * 60 * 60 * 1000;
export const RENEWAL_WINDOW_DAYS = 30;

const appUrl = () => (process.env.APP_URL || 'http://localhost:5173').replace(/\/$/, '');
const apiUrl = () => (process.env.API_URL || 'http://localhost:4000').replace(/\/$/, '');
const optLink = (user, choice) =>
  `${apiUrl()}/api/email/opt?token=${encodeURIComponent(signEmailOptToken(user.uuid, choice))}`;

export function isRenewalDue(user, now = new Date()) {
  if (!user.subscriptionEndsAt || user.renewalReminderSentAt) return false;
  const msLeft = user.subscriptionEndsAt - now;
  return msLeft > 0 && msLeft <= RENEWAL_WINDOW_DAYS * DAY_MS;
}

// Called after a successful payment (wired up with PayPal later).
export function sendWelcome(user) {
  return sendEmail({ to: user.email, ...welcomeEmail({ appUrl: appUrl() }) });
}

export async function sendRenewalReminder(user) {
  await sendEmail({
    to: user.email,
    ...renewalReminderEmail({ endsAt: user.subscriptionEndsAt, appUrl: appUrl() }),
  });
  user.renewalReminderSentAt = new Date();
  await user.save();
}

export async function sendDueRenewalReminders(now = new Date()) {
  const users = await User.find({
    subscriptionEndsAt: { $gt: now, $lte: new Date(now.getTime() + RENEWAL_WINDOW_DAYS * DAY_MS) },
    renewalReminderSentAt: null,
    emailOptIn: true,
  });
  let sent = 0;
  for (const user of users) {
    await sendRenewalReminder(user);
    sent += 1;
  }
  return sent;
}

// Opt-in requests go to everyone, including opted-out users, so they can opt back in.
export function sendOptInRequests() {
  return sendToEach(
    () => User.find(),
    (user) =>
      optInRequestEmail({ inUrl: optLink(user, 'in'), outUrl: optLink(user, 'out') }),
  );
}

// Broadcasts only reach users who have not opted out.
export function broadcast({ subject, text }) {
  return sendToEach(
    () => User.find({ emailOptIn: true }),
    () => broadcastEmail({ subject, text }),
  );
}

async function sendToEach(findUsers, buildEmail) {
  const users = await findUsers();
  let sent = 0;
  let failed = 0;
  for (const user of users) {
    try {
      await sendEmail({ to: user.email, ...buildEmail(user) });
      sent += 1;
    } catch (err) {
      failed += 1;
      console.error(`[email] failed for ${user.email}:`, err.message);
    }
  }
  return { sent, failed };
}
