import { create } from 'zustand';
import api from '../utils/api';

const useAuthStore = create((set, get) => ({
  user: typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('user')) : null,
  token: typeof window !== 'undefined' ? localStorage.getItem('token') : null,
  isAuthenticated: typeof window !== 'undefined' ? !!localStorage.getItem('token') : false,

  login: (userData, token) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(userData));
    }
    set({ user: userData, token, isAuthenticated: true });
  },

  logout: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
    set({ user: null, token: null, isAuthenticated: false });
  },

  updateUser: (userData) => {
    const updatedUser = { ...get().user, ...userData };
    if (typeof window !== 'undefined') {
      localStorage.setItem('user', JSON.stringify(updatedUser));
    }
    set({ user: updatedUser });
  },

  fetchUser: async () => {
    try {
      const res = await api.get('/api/auth/me');
      // Update store and storage with fresh data
      get().updateUser(res.data);
    } catch (err) {
      console.error('Failed to fetch user profile:', err);
      // Optional: if 401, maybe logout? But api interceptor might handle that.
    }
  },

  // Method to sync with localStorage (useful when token is cleared externally)
  syncAuth: () => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token');
      const user = JSON.parse(localStorage.getItem('user'));
      set({
        token,
        isAuthenticated: !!token,
        user: token ? user : null // Keep user only if token exists
      });
    }
  }
}));

export default useAuthStore;