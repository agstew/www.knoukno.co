import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

// PayPal sends the browser here after approval with ?subscription_id=...
export default function BillingReturn() {
  const { token } = useAuth();
  const [params] = useSearchParams();
  const subscriptionId = params.get('subscription_id');
  const [status, setStatus] = useState('working');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!subscriptionId) {
      setStatus('error');
      setError('PayPal did not return a subscription.');
      return;
    }
    api('/billing/confirm', { method: 'POST', body: { subscriptionId }, token })
      .then(() => setStatus('done'))
      .catch((err) => {
        setError(err.message);
        setStatus('error');
      });
  }, [subscriptionId, token]);

  return (
    <section className="page">
      <h1>Your plan</h1>
      {status === 'working' && <p>Confirming your subscription…</p>}
      {status === 'done' && (
        <p>
          Thank you. Your plan is active. <Link to="/questions/1">Start your questions</Link>
        </p>
      )}
      {status === 'error' && (
        <p className="form-error">
          {error} <Link to="/price">Back to pricing</Link>
        </p>
      )}
    </section>
  );
}
