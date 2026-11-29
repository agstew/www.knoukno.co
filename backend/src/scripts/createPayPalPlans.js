import 'dotenv/config';
import { PAID_PLANS } from '../config/plans.js';
import { createProduct, createBillingPlan, paypalPlanEnvName } from '../services/paypal.js';

// Run once per PayPal environment (sandbox or live). Copy the printed IDs into .env.
const product = await createProduct({
  name: 'Kno U Kno',
  type: 'SERVICE',
  category: 'EDUCATIONAL_AND_TEXTBOOKS',
  description: 'Business education subscriptions',
});

for (const [key, plan] of Object.entries(PAID_PLANS)) {
  const created = await createBillingPlan({
    product_id: product.id,
    name: `Kno U Kno ${plan.name}`,
    description: `${plan.name} monthly subscription`,
    status: 'ACTIVE',
    billing_cycles: [
      {
        frequency: { interval_unit: 'MONTH', interval_count: 1 },
        tenure_type: 'REGULAR',
        sequence: 1,
        total_cycles: 0,
        pricing_scheme: { fixed_price: { value: plan.price, currency_code: 'USD' } },
      },
    ],
    payment_preferences: {
      auto_bill_outstanding: true,
      setup_fee_failure_action: 'CANCEL',
      payment_failure_threshold: 3,
    },
  });
  console.log(`${paypalPlanEnvName(key)}=${created.id}`);
}
