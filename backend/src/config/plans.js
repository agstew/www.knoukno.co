// Paid plans are billed monthly through PayPal subscriptions. The keys are stored on User.plan.
export const PAID_PLANS = {
  member: { name: 'Member', price: '39.00', questions: 50 },
  'member-bonus': { name: 'Member-Bonus', price: '199.00', questions: 150 },
  pro: { name: 'Pro', price: '75.99', questions: 75 },
  'pro-bonus': { name: 'Pro-Bonus', price: '299.00', questions: 175 },
};

// Number of questions a plan can open and answer.
export const PLAN_LIMITS = {
  free: 5,
  ...Object.fromEntries(Object.entries(PAID_PLANS).map(([key, plan]) => [key, plan.questions])),
};

export function limitFor(plan) {
  return PLAN_LIMITS[plan] ?? PLAN_LIMITS.free;
}
