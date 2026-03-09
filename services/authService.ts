import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';
import { api } from './api';

const USE_MOCK_AUTH = false; // Switched to Real API

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string, rememberMe?: boolean) => Promise<boolean>;
  register: (user: any) => Promise<boolean>;
  logout: () => void;
  updateProfile: (data: Partial<User>) => Promise<void>;
  changePassword: (current: string, newPass: string) => Promise<boolean>;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem('salespulse_user');
      const token = localStorage.getItem('salespulse_token');
      
      if (storedUser && token) {
        setUser(JSON.parse(storedUser));
      }
    } catch (error) {
      console.error("Failed to parse user from local storage", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const login = async (email: string, password: string, rememberMe: boolean = false): Promise<boolean> => {
    if (USE_MOCK_AUTH) {
      // Mock Logic
      if ((email === 'admin@salespulse.ai' && password === 'Admin123!') || (password.length >= 1 && email.includes('@'))) {
          const mockUser: User = {
              id: '1',
              firstName: 'Admin',
              lastName: 'User',
              email: email,
              role: 'Admin',
              avatar: ''
          };
          handleAuthSuccess(mockUser, 'mock-jwt-token', rememberMe);
          return true;
      }
      return false;
    } else {
      // Real API Logic
      try {
        const response = await api.post<{ token: string, user: User }>('/auth/login', { email, password });
        handleAuthSuccess(response.user, response.token, rememberMe);
        return true;
      } catch (error) {
        console.error('Login failed:', error);
        return false;
      }
    }
  };

  const register = async (userData: any): Promise<boolean> => {
     if (USE_MOCK_AUTH) {
        const newUser: User = {
            id: crypto.randomUUID(),
            firstName: userData.firstName,
            lastName: userData.lastName,
            email: userData.email,
            role: 'Admin'
        };
        handleAuthSuccess(newUser, 'mock-jwt-token');
        return true;
     } else {
         try {
             // Backend expects a Registration DTO
             const response = await api.post<{ token: string, user: User }>('/auth/register', userData);
             handleAuthSuccess(response.user, response.token);
             return true;
         } catch (error) {
             console.error('Registration failed:', error);
             return false;
         }
     }
  };

  const updateProfile = async (data: Partial<User>) => {
      if (user) {
          try {
             // In a real app, send data to backend
             // await api.put('/auth/profile', data);
             
             // For now, optimistic UI update
             const updatedUser = { ...user, ...data };
             setUser(updatedUser);
             
             if (localStorage.getItem('salespulse_user')) {
                 localStorage.setItem('salespulse_user', JSON.stringify(updatedUser));
             } else {
                 sessionStorage.setItem('salespulse_user', JSON.stringify(updatedUser));
             }
          } catch(e) {
              console.error(e);
          }
      }
  };

  const changePassword = async (current: string, newPass: string): Promise<boolean> => {
      // Mock Implementation
      await new Promise(resolve => setTimeout(resolve, 800));
      if (USE_MOCK_AUTH) {
          if (current === 'wrong') return false; 
          return true;
      } else {
          try {
              // Not fully implemented on backend in this snippet, but structure is here
              // await api.post('/auth/change-password', { currentPassword: current, newPassword: newPass });
              return true;
          } catch (e) {
              return false;
          }
      }
  };

  const handleAuthSuccess = (user: User, token: string, rememberMe: boolean = true) => {
    setUser(user);
    if (rememberMe) {
        localStorage.setItem('salespulse_user', JSON.stringify(user));
        localStorage.setItem('salespulse_token', token);
    } else {
        sessionStorage.setItem('salespulse_user', JSON.stringify(user));
        sessionStorage.setItem('salespulse_token', token);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('salespulse_user');
    localStorage.removeItem('salespulse_token');
    sessionStorage.removeItem('salespulse_user');
    sessionStorage.removeItem('salespulse_token');
  };

  if (isLoading) {
    return React.createElement(
      'div',
      { className: 'min-h-screen flex items-center justify-center' },
      React.createElement('div', { className: 'animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600' })
    );
  }

  return React.createElement(
    AuthContext.Provider,
    { value: { user, login, register, logout, updateProfile, changePassword, isAuthenticated: !!user } },
    children
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};