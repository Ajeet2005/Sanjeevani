/*
 * AuthContext.jsx — Lightweight client-side session state + in-page Auth Modal
 * Defaults to logged-out (null) until the user signs in via /login or LoginModal.
 * Supports pending post-login callback (e.g. completing Add to Cart after modal sign-in).
 */
import { useState, useCallback, useRef } from 'react';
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

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState('login');
  const pendingActionRef = useRef(null);

  const openAuthModal = useCallback((mode = 'login', onSuccess = null) => {
    pendingActionRef.current = typeof onSuccess === 'function' ? onSuccess : null;
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModalOpen(false);
    pendingActionRef.current = null;
  }, []);

  const login = useCallback((userData) => {
    const role = ['vendor', 'admin'].includes(userData?.role) ? userData.role : 'customer';
    const nextUser = {
      name: userData?.name || 'Ajeet Thapa',
      identifier: userData?.identifier || 'ajeet.thapa@email.com',
      role,
    };
    setUser(nextUser);
    try {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextUser));
    } catch {
      // Ignore storage errors
    }

    setAuthModalOpen(false);
    const pending = pendingActionRef.current;
    pendingActionRef.current = null;
    if (typeof pending === 'function') {
      pending();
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
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        login,
        logout,
        authModalOpen,
        authModalMode,
        setAuthModalMode,
        openAuthModal,
        closeAuthModal,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
