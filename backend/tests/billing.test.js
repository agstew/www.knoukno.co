import { describe, test, expect, beforeEach, afterEach, jest } from '@jest/globals';
import { createSubscription, verifyWebhookSignature } from '../src/services/paypal.js';
import { planKeyForPayPalPlan, deactivatePlanBySubscription } from '../src/services/billing.js';
import { User } from '../src/models/User.js';

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

let verificationStatus = 'SUCCESS';
let fetchMock;

beforeEach(() => {
  process.env.PAYPAL_CLIENT_ID = 'client';
  process.env.PAYPAL_CLIENT_SECRET = 'secret';
  process.env.PAYPAL_WEBHOOK_ID = 'webhook-id';
  process.env.PAYPAL_PLAN_PRO = 'P-PRO';
  fetchMock = jest.spyOn(globalThis, 'fetch').mockImplementation(async (url) => {
    if (url.endsWith('/v1/oauth2/token')) return json({ access_token: 'token', expires_in: 3600 });
    if (url.endsWith('/verify-webhook-signature')) return json({ verification_status: verificationStatus });
    return json({ id: 'I-1', links: [{ rel: 'approve', href: 'https://paypal.test/approve' }] });
  });
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('PayPal subscriptions', () => {
  test('creates the subscription on the plan and ties it to the user uuid', async () => {
    await createSubscription({
      planId: 'P-PRO',
      userUuid: 'user-uuid',
      returnUrl: 'http://app/return',
      cancelUrl: 'http://app/price',
    });

    const [, init] = fetchMock.mock.calls.find(([url]) => url.endsWith('/v1/billing/subscriptions'));
    const body = JSON.parse(init.body);
    expect(body.plan_id).toBe('P-PRO');
    expect(body.custom_id).toBe('user-uuid');
    expect(body.application_context.return_url).toBe('http://app/return');
  });

  test('maps a PayPal plan id back to our plan key', () => {
    expect(planKeyForPayPalPlan('P-PRO')).toBe('pro');
    expect(planKeyForPayPalPlan('P-UNKNOWN')).toBeUndefined();
  });
});

describe('PayPal webhooks', () => {
  test('accepts an event PayPal verifies', async () => {
    verificationStatus = 'SUCCESS';
    expect(await verifyWebhookSignature({ headers: {}, body: { event_type: 'X' } })).toBe(true);
  });

  test('rejects an event with a bad signature', async () => {
    verificationStatus = 'FAILURE';
    expect(await verifyWebhookSignature({ headers: {}, body: { event_type: 'X' } })).toBe(false);
  });
});

describe('subscription end', () => {
  test('cancelled subscriptions downgrade the matching users to free', async () => {
    const updateSpy = jest.spyOn(User, 'updateMany').mockResolvedValue({});

    await deactivatePlanBySubscription('I-1');

    expect(updateSpy).toHaveBeenCalledWith(
      { paypalSubscriptionId: 'I-1' },
      { plan: 'free', paypalSubscriptionId: null },
    );
  });
});
