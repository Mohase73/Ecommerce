import { createContext, useCallback, useContext, useEffect, useState, ReactNode } from 'react';
import { apiRequest, TOKEN_KEY } from '../api/client';

interface Me { email: string; neworders: number; unread: number }

interface AdminValue {
  token: string | null;
  me: Me | null;
  refresh: () => void;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AdminContext = createContext<AdminValue | null>(null);

export function AdminProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY));
  const [me, setMe] = useState<Me | null>(null);

  const refresh = useCallback(() => {
    if (!localStorage.getItem(TOKEN_KEY)) return;
    apiRequest<Me>('Admin|me').then(setMe).catch(() => null);
  }, []);

  useEffect(() => { if (token) refresh(); }, [token, refresh]);

  const login = async (email: string, password: string) => {
    const res = await apiRequest<{ token: string }>('Admin|login', { email, password });
    localStorage.setItem(TOKEN_KEY, res.token);
    setToken(res.token);
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setMe(null);
  };

  return <AdminContext.Provider value={{ token, me, refresh, login, logout }}>{children}</AdminContext.Provider>;
}

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error('useAdmin must be used inside AdminProvider');
  return ctx;
}
