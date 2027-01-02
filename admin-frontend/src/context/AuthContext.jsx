import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authService } from '../services/authService';
import { getAuthToken, setAuthToken, USE_MOCK_API } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore session cleanly via token (never store passwords or permanent DB in localStorage)
  useEffect(() => {
    let active = true;
    const init = async () => {
      const token = getAuthToken();
      if (!token) {
        if (active) setLoading(false);
        return;
      }
      if (USE_MOCK_API) {
        // Restore lightweight preview identity only when mock mode is enabled
        try {
          const raw = sessionStorage.getItem('hm_mock_user') || localStorage.getItem('hm_mock_user');
          if (raw && active) setUser(JSON.parse(raw));
        } catch {
          // ignore
        }
        if (active) setLoading(false);
        return;
      }
      try {
        const profile = await authService.me();
        if (active) setUser(profile);
      } catch {
        setAuthToken('');
        if (active) setUser(null);
      } finally {
        if (active) setLoading(false);
      }
    };
    init();

    const onUnauthorized = () => {
      setUser(null);
      localStorage.removeItem('hm_mock_user');
      sessionStorage.removeItem('hm_mock_user');
    };
    window.addEventListener('hm:unauthorized', onUnauthorized);
    return () => {
      active = false;
      window.removeEventListener('hm:unauthorized', onUnauthorized);
    };
  }, []);

  const login = useCallback(async (credentials, remember = true) => {
    const res = await authService.login(credentials, remember);
    setUser(res.user);
    if (USE_MOCK_API) {
      const store = remember ? localStorage : sessionStorage;
      store.setItem('hm_mock_user', JSON.stringify(res.user));
    }
    return res.user;
  }, []);

  const logout = useCallback(async () => {
    await authService.logout();
    localStorage.removeItem('hm_mock_user');
    sessionStorage.removeItem('hm_mock_user');
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, isAuthenticated: !!user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
