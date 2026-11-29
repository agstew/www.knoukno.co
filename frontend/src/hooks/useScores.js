import { useCallback, useEffect, useState } from 'react';
import { api } from '../api.js';

export function useScores(token) {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');

  const reload = useCallback(
    () =>
      api('/scores', { token })
        .then((data) => setRows(data.rows))
        .catch((err) => setError(err.message)),
    [token],
  );

  useEffect(() => {
    reload();
  }, [reload]);

  async function save(scores) {
    await api('/scores', { method: 'PUT', token, body: { scores } });
    await reload();
  }

  return { rows, error, save };
}
