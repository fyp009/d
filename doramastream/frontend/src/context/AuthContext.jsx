import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authApi } from '../api/index.js';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

const stored = () => {
  try { return JSON.parse(localStorage.getItem('user')); } catch { return null; }
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(stored);

  const save = useCallback((res) => {
    localStorage.setItem('token', res.token);
    localStorage.setItem('user', JSON.stringify(res.user));
    setUser(res.user);
    return res.user;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  }, []);

  useEffect(() => {
    window.addEventListener('auth:logout', logout);
    return () => window.removeEventListener('auth:logout', logout);
  }, [logout]);

  const value = useMemo(() => ({
    user,
    isAdmin: user?.role === 'ADMIN',
    login: async (username, password) => save(await authApi.login(username, password)),
    register: async (username, email, password) => save(await authApi.register(username, email, password)),
    logout,
  }), [user, save, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
