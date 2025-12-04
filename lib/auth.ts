// lib/auth.ts
const BUYER_TOKEN_KEY = 'creeper_buyer_token';
const ADMIN_TOKEN_KEY = 'creeper_admin_token';

export const setToken = (token: string) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(BUYER_TOKEN_KEY, token);
  }
};

export const getToken = (): string | null => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem(BUYER_TOKEN_KEY) || localStorage.getItem('token');
  }
  return null;
};

export const removeToken = () => {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(BUYER_TOKEN_KEY);
    localStorage.removeItem('token');
  }
};

// NEW: Logout with API call
import api from './api';

export const logout = async () => {
  const token = getToken();
  if (token) {
    try {
      await api.post('/api/auth/logout', {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
    } catch (err) {
      console.warn('Logout API failed (token may already be invalid)', err);
    }
  }
  removeToken();
};

export const setAdminToken = (token: string) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(ADMIN_TOKEN_KEY, token);
  }
};

export const getAdminToken = (): string | null => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem(ADMIN_TOKEN_KEY);
  }
  return null;
};

export const removeAdminToken = () => {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(ADMIN_TOKEN_KEY);
  }
};


