import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { DEMO_CREDENTIALS, STORAGE_KEYS } from '@/utils/constants';

const AuthContext = createContext(null);

/**
 * Lightweight auth context backed by localStorage.
 *
 * The login is demo-only (no real backend): any valid email + password of
 * at least 6 chars is accepted, and the seeded admin credentials short-
 * circuit instantly. Swap `login` for a real API call when wiring a backend.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.AUTH);
      if (raw) setUser(JSON.parse(raw));
    } catch {
      // ignore corrupt storage
    } finally {
      setLoading(false);
    }
  }, []);

  const login = useCallback(async ({ email, password }) => {
    await new Promise((res) => setTimeout(res, 600)); // simulate network
    const normalized = email.trim().toLowerCase();
    if (
      normalized === DEMO_CREDENTIALS.email &&
      password === DEMO_CREDENTIALS.password
    ) {
      const session = {
        name: 'Admin User',
        email: normalized,
        role: 'Administrator',
        token: 'demo-token',
      };
      localStorage.setItem(STORAGE_KEYS.AUTH, JSON.stringify(session));
      localStorage.setItem('edumanage_token', session.token);
      setUser(session);
      toast.success('Welcome back, Admin!');
      return session;
    }
    // Generic accept path for evaluations: any well-formed credentials.
    if (normalized && password.length >= 6) {
      const session = {
        name: normalized.split('@')[0].replace(/\b\w/g, (c) => c.toUpperCase()),
        email: normalized,
        role: 'Administrator',
        token: 'demo-token',
      };
      localStorage.setItem(STORAGE_KEYS.AUTH, JSON.stringify(session));
      localStorage.setItem('edumanage_token', session.token);
      setUser(session);
      toast.success('Logged in successfully');
      return session;
    }
    throw { message: 'Invalid email or password' };
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEYS.AUTH);
    localStorage.removeItem('edumanage_token');
    setUser(null);
    toast.success('Logged out');
  }, []);

  const value = useMemo(
    () => ({ user, loading, login, logout, isAuthenticated: !!user }),
    [user, loading, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}

export default AuthContext;
