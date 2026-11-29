import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

function EmailTools({ token }) {
  const [subject, setSubject] = useState('');
  const [text, setText] = useState('');
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function run(action) {
    setBusy(true);
    setError('');
    setStatus('');
    try {
      const result = await action();
      setStatus(`Sent: ${result.sent}, failed: ${result.failed}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  function sendOptInRequests() {
    if (!window.confirm('Email every user asking them to opt in or out?')) return;
    run(() => api('/admin/emails/opt-in-request', { method: 'POST', token }));
  }

  function sendBroadcast(e) {
    e.preventDefault();
    if (!window.confirm('Send this message to all opted-in users?')) return;
    run(() =>
      api('/admin/emails/broadcast', { method: 'POST', token, body: { subject, text } }).then((result) => {
        setSubject('');
        setText('');
        return result;
      }),
    );
  }

  return (
    <section className="admin-email">
      <h2>Email</h2>
      <button type="button" onClick={sendOptInRequests} disabled={busy}>
        Send opt-in request to all users
      </button>

      <form className="auth-form" onSubmit={sendBroadcast}>
        <label>
          Subject
          <input value={subject} onChange={(e) => setSubject(e.target.value)} maxLength={200} required />
        </label>
        <label>
          Message
          <textarea value={text} onChange={(e) => setText(e.target.value)} maxLength={5000} rows={6} required />
        </label>
        <button type="submit" disabled={busy}>
          Send to opted-in users
        </button>
      </form>

      {status && <p role="status">{status}</p>}
      {error && <p className="form-error" role="alert">{error}</p>}
    </section>
  );
}

export default function Admin() {
  const { token } = useAuth();
  const [users, setUsers] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/admin/users', { token })
      .then((data) => setUsers(data.users))
      .catch((err) => setError(err.message));
  }, [token]);

  return (
    <section className="page">
      <h1>Admin</h1>
      {error && <p className="form-error" role="alert">{error}</p>}
      <EmailTools token={token} />
      <table className="data-table">
        <thead>
          <tr>
            <th>Email</th>
            <th>Role</th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id}>
              <td>{u.email}</td>
              <td>{u.role}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
