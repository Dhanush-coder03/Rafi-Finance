import React, { createContext, useContext, useState, useEffect } from 'react';
import { axiosClient } from '../api/axiosClient';

export interface AdminUser {
  id: string;
  username: string;
  name: string;
  email?: string;
  role: string;
  lastLogin?: string;
}

interface AuthContextType {
  admin: AdminUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  updateAdmin: (updated: Partial<AdminUser>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const checkAuth = async () => {
      const storedToken = localStorage.getItem('token');
      if (!storedToken) {
        setIsLoading(false);
        return;
      }

      // Only an explicit 401 (invalid/expired token) logs the user out.
      // Network errors / server waking up (Render cold start) are retried.
      const maxAttempts = 8;
      for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        try {
          const res = await axiosClient.get('/auth/me', {
            headers: { 'X-Silent-Error': '1' },
            timeout: 20000,
          });
          if (res.data.success) {
            setAdmin(res.data.admin);
            setIsLoading(false);
            return;
          }
        } catch (err: any) {
          if (err.response?.status === 401) {
            localStorage.removeItem('token');
            setAdmin(null);
            setToken(null);
            setIsLoading(false);
            return;
          }
        }
        if (attempt < maxAttempts) {
          await new Promise((r) => setTimeout(r, Math.min(2000 * attempt, 8000)));
        }
      }

      // Server still unreachable: keep the session using the token's own payload
      // so the user stays logged in; data loads once the server responds.
      try {
        const payload = JSON.parse(atob(storedToken.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
        setAdmin({
          id: payload.id,
          username: payload.username,
          name: payload.name || 'Administrator',
          role: payload.role || 'superadmin',
        });
      } catch {
        // malformed token
        localStorage.removeItem('token');
        setToken(null);
      }
      setIsLoading(false);
    };

    checkAuth();
  }, []);

  const login = async (username: string, password: string) => {
    const res = await axiosClient.post('/auth/login', { username, password });
    if (res.data.success) {
      const newToken = res.data.token;
      const adminUser = res.data.admin;
      localStorage.setItem('token', newToken);
      setToken(newToken);
      setAdmin(adminUser);
    } else {
      throw new Error(res.data.message || 'Login failed');
    }
  };

  const logout = async () => {
    try {
      await axiosClient.post('/auth/logout');
    } catch {
      // ignore network errors; local session is cleared below
    }
    localStorage.removeItem('token');
    setToken(null);
    setAdmin(null);
    window.location.href = '/login';
  };

  const updateAdmin = (updated: Partial<AdminUser>) => {
    if (admin) {
      setAdmin({ ...admin, ...updated });
    }
  };

  return (
    <AuthContext.Provider
      value={{
        admin,
        token,
        isAuthenticated: !!token && !!admin,
        isLoading,
        login,
        logout,
        updateAdmin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
