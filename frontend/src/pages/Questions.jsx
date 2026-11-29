import { useEffect, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function Questions() {
  const { token } = useAuth();
  const { page: pageParam } = useParams();
  const page = Number(pageParam);

  const [view, setView] = useState(null);
  const [draft, setDraft] = useState('');
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    setView(null);
    setError('');
    setStatus('');
    api(`/questions/page/${page}`, { token })
      .then((data) => {
        if (cancelled) return;
        setView(data);
        setDraft(data.answer);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      });
    return () => {
      cancelled = true;
    };
  }, [page, token]);

  if (!token) return <Navigate to="/login" replace />;

  async function save() {
    setStatus('Saving...');
    setError('');
    try {
      await api('/questions/answers', {
        method: 'PUT',
        token,
        body: { answers: [{ questionKey: view.question.key, text: draft }] },
      });
      setStatus('Saved');
    } catch (err) {
      setError(err.message);
      setStatus('');
    }
  }

  if (error && !view) {
    return (
      <div className="page">
        <p className="form-error">{error}</p>
        <p>
          <Link to="/price">See plans</Link>
        </p>
      </div>
    );
  }

  if (!view) return <div className="page">Loading...</div>;

  return (
    <div className="page questions">
      {view.intro && <div className="questions__intro">{view.intro}</div>}

      <p className="questions__meta">
        {view.stage} · Question {view.page} of {view.totalPages}
      </p>

      <h2 className="questions__question">{view.question.text}</h2>
      <p className="questions__example">
        <strong>Example:</strong> {view.question.example}
      </p>

      <label className="questions__answer">
        Your answer
        <textarea
          rows={8}
          maxLength={2000}
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value);
            setStatus('');
          }}
        />
      </label>
      <p className="questions__count">{draft.length} / 2000</p>

      <div className="questions__actions">
        <button type="button" className="btn btn--primary" onClick={save} disabled={!draft.trim()}>
          Save
        </button>
        <button type="button" className="btn btn--outline" onClick={() => window.print()}>
          Print
        </button>
        {status && <span>{status}</span>}
      </div>
      {error && <p className="form-error">{error}</p>}

      <nav className="questions__pager">
        {page > 1 ? (
          <Link to={`/questions/${page - 1}`}>Previous</Link>
        ) : (
          <span />
        )}
        {page < view.totalPages ? (
          <Link to={`/questions/${page + 1}`}>Next</Link>
        ) : (
          <Link to="/price">Upgrade for more questions</Link>
        )}
      </nav>

      <div className="print-only">
        {view.intro && <p>{view.intro}</p>}
        <h3>{view.question.text}</h3>
        <p>{draft}</p>
      </div>
    </div>
  );
}
