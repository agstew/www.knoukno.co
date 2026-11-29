import { describe, test, expect, beforeAll, afterAll, jest } from '@jest/globals';
import { signEmailOptToken, verifyEmailOptToken } from '../src/utils/emailTokens.js';
import { signToken } from '../src/utils/tokens.js';
import { isRenewalDue, RENEWAL_WINDOW_DAYS } from '../src/services/notifications.js';
import { sendEmail } from '../src/services/email.js';

const DAY_MS = 24 * 60 * 60 * 1000;
let savedKey;

beforeAll(() => {
  process.env.JWT_SECRET = 'test-secret';
  savedKey = process.env.RESEND_API_KEY;
  delete process.env.RESEND_API_KEY;
});

afterAll(() => {
  if (savedKey === undefined) delete process.env.RESEND_API_KEY;
  else process.env.RESEND_API_KEY = savedKey;
});

describe('email opt tokens', () => {
  test('round-trips the user and choice', () => {
    const payload = verifyEmailOptToken(signEmailOptToken('user-1', 'out'));
    expect(payload.sub).toBe('user-1');
    expect(payload.choice).toBe('out');
  });

  test('rejects a login token so it cannot be used as an opt link', () => {
    const loginToken = signToken({ uuid: 'user-1', role: 'user', tokenVersion: 0 });
    expect(() => verifyEmailOptToken(loginToken)).toThrow();
  });
});

describe('renewal reminders', () => {
  const now = new Date('2026-01-01T00:00:00Z');
  const endsIn = (days) => new Date(now.getTime() + days * DAY_MS);

  test('due inside the 30-day window', () => {
    expect(isRenewalDue({ subscriptionEndsAt: endsIn(RENEWAL_WINDOW_DAYS - 1) }, now)).toBe(true);
  });

  test('not due when too far out, already sent, or already expired', () => {
    expect(isRenewalDue({ subscriptionEndsAt: endsIn(RENEWAL_WINDOW_DAYS + 5) }, now)).toBe(false);
    expect(
      isRenewalDue({ subscriptionEndsAt: endsIn(5), renewalReminderSentAt: now }, now),
    ).toBe(false);
    expect(isRenewalDue({ subscriptionEndsAt: endsIn(-1) }, now)).toBe(false);
  });
});

describe('renewal reminder recipients', () => {
  test('query only includes users who have not opted out', async () => {
    const { User } = await import('../src/models/User.js');
    const { sendDueRenewalReminders } = await import('../src/services/notifications.js');
    const find = jest.spyOn(User, 'find').mockResolvedValue([]);
    await sendDueRenewalReminders(new Date('2026-01-01T00:00:00Z'));
    expect(find.mock.calls[0][0]).toMatchObject({ emailOptIn: true, renewalReminderSentAt: null });
    find.mockRestore();
  });
});

describe('sendEmail without a Resend key', () => {
  test('skips sending instead of failing', async () => {
    await expect(sendEmail({ to: 'a@example.com', subject: 's', html: 'h', text: 't' })).resolves.toEqual({
      skipped: true,
    });
  });
});
