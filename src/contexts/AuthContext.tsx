'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { config } from '@/lib/config';

interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (token: string, user: User) => void;
  logout: () => void;
  checkAuth: (token: string) => Promise<void>;
  updateProfile: (data: Partial<User> & { password?: string }) => Promise<{success: boolean, error?: string}>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  token: null,
  loading: true,
  login: () => {},
  logout: () => {},
  checkAuth: async (token: string) => {},
  updateProfile: async () => ({ success: false }),
});

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check local storage for token on mount
    const storedToken = localStorage.getItem('streamvault_token');
    if (storedToken) {
      setToken(storedToken);
      checkAuth(storedToken);
    } else {
      setLoading(false);
    }
  }, []);

  const checkAuth = async (currentToken: string) => {
    try {
      const res = await fetch(`${API_URL}/auth/profile`, {
        headers: {
          Authorization: `Bearer ${currentToken}`,
        },
      });
      if (res.ok) {
        const userData = await res.json();
        setUser(userData);
      } else {
        // Token invalid or expired
        logout();
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      logout();
    } finally {
      setLoading(false);
    }
  };

  const login = (newToken: string, newUser: User) => {
    localStorage.setItem('streamvault_token', newToken);
    setToken(newToken);
    setUser(newUser);
  };

  const logout = () => {
    localStorage.removeItem('streamvault_token');
    setToken(null);
    setUser(null);
  };

  const updateProfile = async (data: Partial<User> & { password?: string }) => {
    if (!token) return { success: false, error: 'Not logged in' };
    try {
      const res = await fetch(`${API_URL}/auth/profile`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      });

      if (res.ok) {
        const result = await res.json();
        // Update token and user
        localStorage.setItem('streamvault_token', result.access_token);
        setToken(result.access_token);
        setUser(result.user);
        return { success: true };
      } else {
        const err = await res.json();
        return { success: false, error: err.message || 'Failed to update profile' };
      }
    } catch (error) {
      console.error('Profile update failed:', error);
      return { success: false, error: 'Network error occurred' };
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout, checkAuth, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
