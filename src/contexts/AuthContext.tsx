'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import Cookies from 'js-cookie';
import { User, LoginData, RegisterData } from '@/types';
// import { authAPI } from '@/lib/api';

interface APIError {
  response?: {
    data?: {
      message?: string;
    };
  };
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (data: LoginData) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => void;
  updateUser: (userData: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  // MOCK AUTH API for offline/local development
  const mockUser = {
    id: 'u1',
    username: 'mockuser',
    email: 'mockuser@example.com',
    firstName: 'Mock',
    lastName: 'User',
    fullName: 'Mock User',
    bio: '',
    profileImage: '',
    favoriteRecipes: [],
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const mockAuthAPI = {
    login: async (data: LoginData) => {
      // Always "succeed" and return mock user
      return { user: mockUser, token: 'mock-token' };
    },
    register: async (data: RegisterData) => {
      return { user: mockUser, token: 'mock-token' };
    },
    getProfile: async () => {
      return { user: mockUser };
    },
    updateProfile: async (data: Partial<User>) => {
      return { user: { ...mockUser, ...data } };
    },
  };

  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const isAuthenticated = !!user;

  // Check if user is authenticated on app load
  useEffect(() => {
    const checkAuth = async () => {
      const token = Cookies.get('token');
      if (token) {
        try {
          const { user } = await mockAuthAPI.getProfile();
          setUser(user);
        } catch {
          Cookies.remove('token');
          setUser(null);
        }
      }
      setIsLoading(false);
    };
    checkAuth();
  }, []);

  const login = async (data: LoginData) => {
    setIsLoading(true);
    try {
      const { user, token } = await mockAuthAPI.login(data);
      Cookies.set('token', token);
      setUser(user);
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (data: RegisterData) => {
    setIsLoading(true);
    try {
      const { user, token } = await mockAuthAPI.register(data);
      Cookies.set('token', token);
      setUser(user);
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    Cookies.remove('token');
    setUser(null);
  };

  const updateUser = (userData: Partial<User>) => {
    if (user) {
      setUser({ ...user, ...userData });
    }
  };

  const value: AuthContextType = {
    user,
    isLoading,
    isAuthenticated,
    login,
    register,
    logout,
    updateUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};