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
      if (storedToken) {
        try {
          const res = await axiosClient.get('/auth/me');
          if (res.data.success) {
            setAdmin(res.data.admin);
          }
        } catch (err) {
          localStorage.removeItem('token');
          setAdmin(null);
          setToken(null);
        }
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
