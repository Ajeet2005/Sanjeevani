/*
 * AuthContext.jsx — Lightweight client-side session state for Sanjeevani
 * Defaults to logged-out (null) until the user signs in via /login.
 * Persists mock customer session in localStorage until backend auth API is connected.
 */
import { useState, useCallback } from 'react';
import { AuthContext } from './authStore.js';

const AUTH_STORAGE_KEY = 'sanjeevani_auth_user';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem(AUTH_STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const login = useCallback((userData) => {
    const nextUser = {
      name: userData?.name || userData?.identifier?.split('@')[0] || 'Customer',
      identifier: userData?.identifier || '',
      role: 'customer',
    };
    setUser(nextUser);
    try {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextUser));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    try {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: Boolean(user), login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
