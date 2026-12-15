import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { vdmsApi } from '../services/api';

const AuthContext = createContext(null);
const ACCESS_TOKEN_KEY = 'accessToken';
const REFRESH_TOKEN_KEY = 'refreshToken';
const USER_DATA_KEY = 'userData';

export function readAuthSession() {
  if (typeof window === 'undefined') return null;
  try {
    const user = JSON.parse(window.localStorage.getItem(USER_DATA_KEY) || 'null');
    const accessToken = window.localStorage.getItem(ACCESS_TOKEN_KEY);
    const refreshToken = window.localStorage.getItem(REFRESH_TOKEN_KEY);
    return accessToken && refreshToken && user ? { accessToken, refreshToken, user } : null;
  } catch {
    return null;
  }
}

export function saveAuthSession(session) {
  if (typeof window === 'undefined') return;
  if (session) {
    window.localStorage.setItem(ACCESS_TOKEN_KEY, session.accessToken);
    window.localStorage.setItem(REFRESH_TOKEN_KEY, session.refreshToken);
    window.localStorage.setItem(USER_DATA_KEY, JSON.stringify({ ...session.user, token: session.accessToken }));
  } else {
    window.localStorage.removeItem(ACCESS_TOKEN_KEY);
    window.localStorage.removeItem(REFRESH_TOKEN_KEY);
    window.localStorage.removeItem(USER_DATA_KEY);
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const onExpired = () => {
      saveAuthSession(null);
      setSession(null);
    };
    window.addEventListener('vdms:auth-expired', onExpired);
    const existing = readAuthSession();
    if (!existing?.refreshToken) {
      setReady(true);
      return () => window.removeEventListener('vdms:auth-expired', onExpired);
    }
    vdmsApi.refreshToken(existing.refreshToken)
      .then((accessToken) => {
        const next = { ...existing, accessToken };
        saveAuthSession(next);
        setSession(next);
      })
      .catch(() => saveAuthSession(null))
      .finally(() => setReady(true));
    return () => window.removeEventListener('vdms:auth-expired', onExpired);
  }, []);

  const value = useMemo(() => ({
    session,
    user: session?.user || null,
    ready,
    async login(name, password) {
      const next = await vdmsApi.login(name, password);
      saveAuthSession(next);
      setSession(next);
      return next;
    },
    logout() {
      saveAuthSession(null);
      setSession(null);
    },
  }), [session, ready]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside AuthProvider');
  return value;
}
