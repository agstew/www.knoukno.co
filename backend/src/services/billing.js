import { User } from '../models/User.js';
import { PAID_PLANS } from '../config/plans.js';
import { paypalPlanId } from './paypal.js';
import { sendWelcome } from './notifications.js';

export function planKeyForPayPalPlan(planId) {
  return Object.keys(PAID_PLANS).find((key) => paypalPlanId(key) && paypalPlanId(key) === planId);
}

// Welcome email goes out only on the first paid activation, not on repeat webhooks.
export async function activatePlan(user, planKey, subscriptionId) {
  const isFirstPaidPlan = user.plan === 'free';
  user.plan = planKey;
  user.paypalSubscriptionId = subscriptionId;
  await user.save();
  if (isFirstPaidPlan) await sendWelcome(user);
  return user;
}

export async function deactivatePlanBySubscription(subscriptionId) {
  await User.updateMany(
    { paypalSubscriptionId: subscriptionId },
    { plan: 'free', paypalSubscriptionId: null },
  );
}
