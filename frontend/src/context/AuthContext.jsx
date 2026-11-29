import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { api } from '../api.js';

const AuthContext = createContext(null);
const STORAGE_KEY = 'knoukno.session';

function readSession() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readSession);

  const saveSession = useCallback((data) => {
    const next = { token: data.token, user: data.user };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setSession(next);
  }, []);

  const register = useCallback(
    async (email, password) => saveSession(await api('/auth/register', { method: 'POST', body: { email, password } })),
    [saveSession],
  );

  const login = useCallback(
    async (email, password) => saveSession(await api('/auth/login', { method: 'POST', body: { email, password } })),
    [saveSession],
  );

  const logout = useCallback(async () => {
    try {
      if (session?.token) await api('/auth/logout', { method: 'POST', token: session.token });
    } catch {
      // Clear local session even if the server session is already gone.
    }
    localStorage.removeItem(STORAGE_KEY);
    setSession(null);
  }, [session]);

  const value = useMemo(
    () => ({ user: session?.user ?? null, token: session?.token ?? null, register, login, logout }),
    [session, register, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
