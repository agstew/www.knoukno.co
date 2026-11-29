import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useScores } from '../hooks/useScores.js';

export default function ScorePage({ field, title, hint }) {
  const { token } = useAuth();
  const { rows, error, save } = useScores(token);
  const [drafts, setDrafts] = useState({});
  const [status, setStatus] = useState('');

  if (!token) return <Navigate to="/login" replace />;
  if (error) return <div className="page form-error">{error}</div>;
  if (!rows) return <div className="page">Loading...</div>;

  function valueOf(row) {
    return drafts[row.questionKey] ?? (row[field] ?? '');
  }

  async function handleSave() {
    const scores = rows
      .filter((r) => r.answer && drafts[r.questionKey] !== undefined && drafts[r.questionKey] !== '')
      .map((r) => ({ questionKey: r.questionKey, [field]: Number(drafts[r.questionKey]) }));
    if (scores.length === 0) {
      setStatus('Nothing to save');
      return;
    }
    setStatus('Saving...');
    try {
      await save(scores);
      setDrafts({});
      setStatus('Saved');
    } catch (err) {
      setStatus(err.message);
    }
  }

  return (
    <div className="page">
      <h2>{title}</h2>
      <p>{hint}</p>

      <table className="data-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Stage</th>
            <th>Answer</th>
            <th>{title}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.questionKey}>
              <td>{row.page}</td>
              <td>{row.stage}</td>
              <td className="score-answer">{row.answer || <em>No answer saved yet</em>}</td>
              <td>
                <select
                  value={valueOf(row)}
                  disabled={!row.answer}
                  aria-label={`${title} for question ${row.page}`}
                  onChange={(e) => {
                    setDrafts((d) => ({ ...d, [row.questionKey]: e.target.value }));
                    setStatus('');
                  }}
                >
                  <option value="">Not set</option>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="score-actions">
        <button type="button" className="btn btn--primary" onClick={handleSave}>
          Save
        </button>
        {status && <span>{status}</span>}
      </div>
    </div>
  );
}
