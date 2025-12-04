// src/lib/adminApi.ts
import axios from 'axios';

const adminApi = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000', 
  headers: {
    'Content-Type': 'application/json',
  },
});

let adminToken: string | null = null;

export const setAdminAuthToken = (token: string | null) => {
  adminToken = token;
  if (token) {
    adminApi.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  } else {
    delete adminApi.defaults.headers.common['Authorization'];
  }
};

// Set token from localStorage on init
if (typeof window !== 'undefined') {
  const token = localStorage.getItem('creeper_admin_token');
  if (token) {
    setAdminAuthToken(token);
  }
}

export default adminApi;