import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../utils/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('ck_user')); } catch { return null; }
  });
  const [loading, setLoading] = useState(true);

  // Verify token on mount
  useEffect(() => {
    const token = localStorage.getItem('ck_token');
    if (!token) { setLoading(false); return; }

    api.get('/auth/me')
      .then(({ data }) => { setUser(data.user); persistUser(data.user); })
      .catch(() => { clearAuth(); })
      .finally(() => setLoading(false));
  }, []);

  const persistUser = (u) => localStorage.setItem('ck_user', JSON.stringify(u));

  const clearAuth = () => {
    localStorage.removeItem('ck_token');
    localStorage.removeItem('ck_user');
    setUser(null);
  };

  const register = useCallback(async (formData) => {
    const { data } = await api.post('/auth/register', formData);
    localStorage.setItem('ck_token', data.token);
    persistUser(data.user);
    setUser(data.user);
    return data;
  }, []);

  const login = useCallback(async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('ck_token', data.token);
    persistUser(data.user);
    setUser(data.user);
    return data;
  }, []);

  const logout = useCallback(() => { clearAuth(); }, []);

  const updateUser = useCallback((updated) => {
    setUser(updated);
    persistUser(updated);
  }, []);

  const isAdmin = user?.role === 'admin';
  const isAuthenticated = !!user;

  return (
    <AuthContext.Provider value={{ user, loading, isAuthenticated, isAdmin, register, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
