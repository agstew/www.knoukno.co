import { Router } from 'express';
import { User } from '../models/User.js';
import { requireAuth } from '../middleware/auth.js';
import { PAID_PLANS } from '../config/plans.js';
import {
  createSubscription,
  getSubscription,
  cancelSubscription,
  isPayPalConfigured,
  paypalPlanId,
  verifyWebhookSignature,
} from '../services/paypal.js';
import { activatePlan, deactivatePlanBySubscription, planKeyForPayPalPlan } from '../services/billing.js';

const router = Router();

const appUrl = () => (process.env.APP_URL || 'http://localhost:5173').replace(/\/$/, '');

router.post('/checkout', requireAuth, async (req, res) => {
  const planKey = req.body?.plan;
  if (!PAID_PLANS[planKey]) return res.status(400).json({ error: 'Unknown plan' });
  if (!isPayPalConfigured() || !paypalPlanId(planKey)) {
    return res.status(503).json({ error: 'Payments are not configured yet' });
  }
  if (req.user.paypalSubscriptionId) {
    return res.status(409).json({ error: 'Cancel your current plan before choosing another' });
  }

  const subscription = await createSubscription({
    planId: paypalPlanId(planKey),
    userUuid: req.user.uuid,
    returnUrl: `${appUrl()}/billing/return?plan=${planKey}`,
    cancelUrl: `${appUrl()}/price`,
  });
  const approve = subscription.links?.find((link) => link.rel === 'approve');
  if (!approve) return res.status(502).json({ error: 'PayPal did not return an approval link' });

  res.json({ subscriptionId: subscription.id, approvalUrl: approve.href });
});

// Called by the browser after PayPal approval. The webhook also activates plans, so this is idempotent.
router.post('/confirm', requireAuth, async (req, res) => {
  const subscriptionId = typeof req.body?.subscriptionId === 'string' ? req.body.subscriptionId : '';
  if (!subscriptionId) return res.status(400).json({ error: 'subscriptionId is required' });

  const subscription = await getSubscription(subscriptionId);
  const planKey = planKeyForPayPalPlan(subscription.plan_id);
  if (subscription.custom_id !== req.user.uuid || !planKey) {
    return res.status(403).json({ error: 'This subscription does not belong to your account' });
  }
  if (subscription.status !== 'ACTIVE') {
    return res.status(409).json({ error: `Subscription is ${subscription.status}, not active yet` });
  }

  await activatePlan(req.user, planKey, subscription.id);
  res.json({ plan: planKey });
});

router.post('/cancel', requireAuth, async (req, res) => {
  if (!req.user.paypalSubscriptionId) return res.status(400).json({ error: 'No active paid plan' });

  await cancelSubscription(req.user.paypalSubscriptionId, 'Cancelled by customer');
  await deactivatePlanBySubscription(req.user.paypalSubscriptionId);
  res.json({ plan: 'free' });
});

// Public: PayPal calls this. Every request is verified with PayPal before it changes anything.
router.post('/webhook', async (req, res) => {
  if (!(await verifyWebhookSignature(req))) return res.status(400).json({ error: 'Invalid signature' });

  const event = req.body;
  const resource = event.resource || {};
  switch (event.event_type) {
    case 'BILLING.SUBSCRIPTION.ACTIVATED': {
      const planKey = planKeyForPayPalPlan(resource.plan_id);
      const user = await User.findOne({ uuid: resource.custom_id });
      if (user && planKey) await activatePlan(user, planKey, resource.id);
      break;
    }
    case 'BILLING.SUBSCRIPTION.CANCELLED':
    case 'BILLING.SUBSCRIPTION.SUSPENDED':
    case 'BILLING.SUBSCRIPTION.EXPIRED':
      await deactivatePlanBySubscription(resource.id);
      break;
    default:
      break;
  }
  res.json({ received: true });
});

export default router;
