import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useScores } from '../hooks/useScores.js';

const format = (n) => (n === null ? '—' : n.toFixed(2));

export default function Average() {
  const { token } = useAuth();
  const { rows, error } = useScores(token);

  if (!token) return <Navigate to="/login" replace />;
  if (error) return <div className="page form-error">{error}</div>;
  if (!rows) return <div className="page">Loading...</div>;

  return (
    <div className="page">
      <h2>Average</h2>
      <p>Each average is the grade divided by the rate for that answer.</p>

      <table className="data-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Stage</th>
            <th>Grade</th>
            <th>Rate</th>
            <th>Average</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.questionKey}>
              <td>{row.page}</td>
              <td>{row.stage}</td>
              <td>{row.grade ?? '—'}</td>
              <td>{row.rate ?? '—'}</td>
              <td>{format(row.average)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
