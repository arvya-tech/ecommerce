import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://demoecommerce.arvya.in';




export const getImageUrl = (url: string | undefined | null, fallback = '/sarees/saree_1.png') => {
  const defaultFallback = '/sarees/saree_1.png';
  if (!url || url === 'null' || url === 'undefined' || url.trim() === '') return fallback || defaultFallback;
  if (url.startsWith('http') || url.startsWith('data:') || url.startsWith('/sarees/') || url.startsWith('/tiles/') || url.startsWith('/weave-cloth-')) return url;
  return `${API_BASE_URL}${url.startsWith('/') ? '' : '/'}${url}`;
};

export const getAuthToken = () => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('auth_token') || '';
  }
  return '';
};

export const setAuthToken = (token: string) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('auth_token', token);
  }
};

export const removeAuthToken = () => {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('auth_token');
  }
};

export const getDeviceToken = () => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('omni_device_token') || '';
  }
  return '';
};

export const setDeviceToken = (token: string) => {
  if (typeof window !== 'undefined' && token) {
    localStorage.setItem('omni_device_token', token);
  }
};

export const removeDeviceToken = () => {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('omni_device_token');
  }
};

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = getAuthToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
