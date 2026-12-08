'use client';
import { createContext, useContext, useState, useEffect, useCallback } from 'react';
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/account/profile', { signal: controller.signal }).then(async response => response.ok ? response.json() : null).then(setUser).catch(() => {}).finally(() => setLoading(false));
    return () => controller.abort();
  }, []);
  useEffect(() => {
    const expireSession = () => setUser(null);
    window.addEventListener('feasto:session-expired', expireSession);
    return () => window.removeEventListener('feasto:session-expired', expireSession);
  }, []);
  const login = useCallback(async data => { setUser(data?.user || data); }, []);
  const logout = useCallback(async () => {
    const response = await fetch('/api/account/logout', { method: 'POST' });
    if (!response.ok) { window.alert('Could not sign out. Please retry.'); return; }
    setUser(null);
    localStorage.removeItem('user');
    window.dispatchEvent(new CustomEvent('savedRecipesCleared'));
  }, []);
  return <AuthContext.Provider value={{ user, loading, login, logout, setUser, isAuthenticated: !!user }}>{children}</AuthContext.Provider>;
}
export function useAuth() { return useContext(AuthContext); }
