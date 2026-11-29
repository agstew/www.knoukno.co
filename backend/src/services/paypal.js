const BASES = {
  sandbox: 'https://api-m.sandbox.paypal.com',
  live: 'https://api-m.paypal.com',
};

export const paypalBase = () => BASES[process.env.PAYPAL_ENV === 'live' ? 'live' : 'sandbox'];

export const paypalPlanEnvName = (planKey) => `PAYPAL_PLAN_${planKey.toUpperCase().replace(/-/g, '_')}`;

export const paypalPlanId = (planKey) => process.env[paypalPlanEnvName(planKey)] || '';

export function isPayPalConfigured() {
  return Boolean(process.env.PAYPAL_CLIENT_ID && process.env.PAYPAL_CLIENT_SECRET);
}

async function paypalRequest(path, { method = 'GET', body, headers = {} } = {}) {
  const requestHeaders = { 'Content-Type': 'application/json', Authorization: `Bearer ${await accessToken()}`, ...headers };

  const res = await fetch(`${paypalBase()}${path}`, {
    method,
    headers: requestHeaders,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const detail = data.message || data.error_description || res.statusText;
    throw new Error(`PayPal ${method} ${path} failed (${res.status}): ${detail}`);
  }
  return data;
}

let cachedToken = null;

async function accessToken() {
  if (cachedToken && cachedToken.expiresAt > Date.now() + 60_000) return cachedToken.value;

  const credentials = Buffer.from(
    `${process.env.PAYPAL_CLIENT_ID}:${process.env.PAYPAL_CLIENT_SECRET}`,
  ).toString('base64');
  const res = await fetch(`${paypalBase()}/v1/oauth2/token`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${credentials}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials',
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.access_token) {
    throw new Error('PayPal authentication failed; check PAYPAL_CLIENT_ID and PAYPAL_CLIENT_SECRET');
  }

  cachedToken = { value: data.access_token, expiresAt: Date.now() + data.expires_in * 1000 };
  return cachedToken.value;
}

export function createSubscription({ planId, userUuid, returnUrl, cancelUrl }) {
  return paypalRequest('/v1/billing/subscriptions', {
    method: 'POST',
    headers: { 'PayPal-Request-Id': `${userUuid}-${planId}-${Date.now()}` },
    body: {
      plan_id: planId,
      custom_id: userUuid,
      application_context: {
        brand_name: 'Kno U Kno',
        user_action: 'SUBSCRIBE_NOW',
        return_url: returnUrl,
        cancel_url: cancelUrl,
      },
    },
  });
}

export const getSubscription = (id) => paypalRequest(`/v1/billing/subscriptions/${encodeURIComponent(id)}`);

export function cancelSubscription(id, reason) {
  return paypalRequest(`/v1/billing/subscriptions/${encodeURIComponent(id)}/cancel`, {
    method: 'POST',
    body: { reason },
  });
}

export async function verifyWebhookSignature(req) {
  const headers = req.headers;
  const data = await paypalRequest('/v1/notifications/verify-webhook-signature', {
    method: 'POST',
    body: {
      auth_algo: headers['paypal-auth-algo'],
      cert_url: headers['paypal-cert-url'],
      transmission_id: headers['paypal-transmission-id'],
      transmission_sig: headers['paypal-transmission-sig'],
      transmission_time: headers['paypal-transmission-time'],
      webhook_id: process.env.PAYPAL_WEBHOOK_ID,
      webhook_event: req.body,
    },
  });
  return data.verification_status === 'SUCCESS';
}

export const createProduct = (body) => paypalRequest('/v1/catalogs/products', { method: 'POST', body });

export const createBillingPlan = (body) => paypalRequest('/v1/billing/plans', { method: 'POST', body });
