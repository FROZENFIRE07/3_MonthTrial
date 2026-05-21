'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User } from '@/types';
import { api, setDemoMode } from '@/lib/api';
import { DEMO_USERS } from '@/lib/mockData';

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  demoLogin: (role: 'admin' | 'student') => void;
  logout: () => void;
  checkAuth: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isLoading: true,
      isAuthenticated: false,

      login: async (email: string, password: string) => {
        const response = await api.login(email, password);
        const { token, user } = response.data;

        localStorage.setItem('token', token);

        set({
          user,
          token,
          isAuthenticated: true,
          isLoading: false,
        });
      },

      demoLogin: (role: 'admin' | 'student') => {
        const user = role === 'admin' ? DEMO_USERS.admin : DEMO_USERS.student;
        const token = 'demo-jwt-token';

        setDemoMode(true);
        localStorage.setItem('token', token);
        localStorage.setItem('demo-role', role);

        set({
          user,
          token,
          isAuthenticated: true,
          isLoading: false,
        });
      },

      logout: () => {
        localStorage.removeItem('token');
        localStorage.removeItem('demo-mode');
        localStorage.removeItem('demo-role');
        setDemoMode(false);
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          isLoading: false,
        });
      },

      checkAuth: async () => {
        const token = localStorage.getItem('token');

        if (!token) {
          set({ isLoading: false, isAuthenticated: false });
          return;
        }

        try {
          const response = await api.getMe();
          set({
            user: response.data,
            token,
            isAuthenticated: true,
            isLoading: false,
          });
        } catch {
          localStorage.removeItem('token');
          set({
            user: null,
            token: null,
            isAuthenticated: false,
            isLoading: false,
          });
        }
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ token: state.token }),
    }
  )
);

export const useAuth = () => {
  const store = useAuthStore();
  return store;
};
