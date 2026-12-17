import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { User, UserRole } from '../types';
import { api } from '../services/api';
import { useNotifications } from './NotificationContext';

interface AuthContextValue {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string, role?: UserRole) => Promise<User>;
  register: (payload: Partial<User> & Record<string, any>) => Promise<User>;
  logout: () => void;
  updateUser: (updated: User) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const STORAGE_USER_KEY = 'medicare_ai_user';
const STORAGE_TOKEN_KEY = 'medicare_ai_token';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { notify } = useNotifications();
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    try {
      const savedUser = localStorage.getItem(STORAGE_USER_KEY);
      const savedToken = localStorage.getItem(STORAGE_TOKEN_KEY);
      if (savedUser && savedToken) {
        setUser(JSON.parse(savedUser));
        setToken(savedToken);
      }
    } catch {
      localStorage.removeItem(STORAGE_USER_KEY);
      localStorage.removeItem(STORAGE_TOKEN_KEY);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const persistSession = useCallback((nextUser: User, nextToken: string) => {
    setUser(nextUser);
    setToken(nextToken);
    localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(nextUser));
    localStorage.setItem(STORAGE_TOKEN_KEY, nextToken);
  }, []);

  const login = useCallback(
    async (email: string, password: string, role?: UserRole) => {
      const res = await api.login({ email, password, role });
      persistSession(res.user, res.token);
      notify({
        title: 'Signed In',
        message: `Authenticated as ${res.user.name} (${res.user.role}).`,
        type: 'success',
      });
      return res.user;
    },
    [persistSession, notify]
  );

  const register = useCallback(
    async (payload: Partial<User> & Record<string, any>) => {
      const res = await api.register(payload);
      persistSession(res.user, res.token);
      notify({
        title: 'Account Registered',
        message: `Welcome ${res.user.name}! Your ${res.user.role} account is active.`,
        type: 'success',
      });
      return res.user;
    },
    [persistSession, notify]
  );

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    localStorage.removeItem(STORAGE_USER_KEY);
    localStorage.removeItem(STORAGE_TOKEN_KEY);
  }, []);

  const updateUser = useCallback((updated: User) => {
    setUser(updated);
    localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(updated));
  }, []);

  return (
    <AuthContext.Provider value={{ user, token, isLoading, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
