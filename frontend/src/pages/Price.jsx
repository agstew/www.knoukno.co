import { Link } from 'react-router-dom';
import { useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

const PLANS = [
  {
    key: null,
    name: 'Free',
    price: 'Free for 3 days',
    counts: { questions: 5, examples: 5, answers: 5 },
    saveToDb: false,
  },
  {
    key: 'member',
    name: 'Member',
    price: '$39.00 / month',
    counts: { questions: 50, examples: 50, answers: 50, grades: 50, rated: 50, averages: 50 },
    saveToDb: true,
  },
  {
    key: 'member-bonus',
    name: 'Member-Bonus',
    price: '$199.00 / month',
    counts: { questions: 150, examples: 150, answers: 150, grades: 150, rated: 150, averages: 150 },
    saveToDb: true,
  },
  {
    key: 'pro',
    name: 'Pro',
    price: '$75.99 / month',
    counts: { questions: 75, examples: 75, answers: 75, grades: 75, rated: 75, averages: 75 },
    saveToDb: true,
  },
  {
    key: 'pro-bonus',
    name: 'Pro-Bonus',
    price: '$299.00 / month',
    counts: { questions: 175, examples: 175, answers: 175, grades: 175, rated: 175, averages: 175 },
    saveToDb: true,
  },
];

const LABELS = {
  questions: 'Questions',
  examples: 'Examples',
  answers: 'Answers',
  grades: 'Grades',
  rated: 'Rated',
  averages: 'Averages',
};

export default function Price() {
  const { user, token } = useAuth();
  const [error, setError] = useState('');
  const [pendingPlan, setPendingPlan] = useState(null);

  async function choosePlan(planKey) {
    setError('');
    setPendingPlan(planKey);
    try {
      const { approvalUrl } = await api('/billing/checkout', { method: 'POST', body: { plan: planKey }, token });
      window.location.assign(approvalUrl);
    } catch (err) {
      setError(err.message);
      setPendingPlan(null);
    }
  }

  return (
    <section className="page">
      <h1>Pricing</h1>
      {error && <p className="form-error">{error}</p>}
      <div className="plans">
        {PLANS.map((plan) => (
          <article className="plan" key={plan.name}>
            <h2>{plan.name}</h2>
            <p className="plan__price">{plan.price}</p>
            <ul>
              {Object.entries(plan.counts).map(([key, n]) => (
                <li key={key}>
                  {n} {LABELS[key]}
                </li>
              ))}
              <li>Save{plan.saveToDb ? ' to MongoDB' : ''}</li>
              <li>Print</li>
            </ul>
            {plan.key === null ? null : !user ? (
              <Link className="btn btn--gold" to="/register">
                Register to choose
              </Link>
            ) : (
              <button
                type="button"
                className="btn btn--gold"
                disabled={pendingPlan !== null}
                onClick={() => choosePlan(plan.key)}
              >
                {pendingPlan === plan.key ? 'Opening PayPal…' : 'Choose plan'}
              </button>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
