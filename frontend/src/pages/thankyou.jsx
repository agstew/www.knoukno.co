import { Link, useSearchParams } from 'react-router-dom';

export default function ThankYou() {
  const [params] = useSearchParams();
  const plan = params.get('plan');

  return (
    <section className="page">
      <h1>Thank you</h1>
      <p>
        {plan ? 'Your subscription is active.' : 'Your payment is complete.'} A welcome email is on its way.
      </p>
      <p>
        <Link to="/questions/1">Start your questions</Link>
      </p>
    </section>
  );
}
