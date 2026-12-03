import axios from 'axios';
import { toast } from '../components/ui/Toast';

const rawApiUrl =
  import.meta.env.VITE_API_BASE_URL ||
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? 'http://localhost:5000/api' : '');

const API_BASE_URL = rawApiUrl
  ? rawApiUrl.replace(/\/+$/, '').endsWith('/api')
    ? rawApiUrl.replace(/\/+$/, '')
    : `${rawApiUrl.replace(/\/+$/, '')}/api`
  : '';

export const axiosClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

axiosClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Session expiration handling
    if (error.response?.status === 401 && !window.location.pathname.includes('/login')) {
      toast.error('Session Expired', 'Please log in again to continue.');
      localStorage.removeItem('token');
      localStorage.removeItem('admin');
      window.location.href = '/login';
      return Promise.reject(error);
    }

    // Determine error title & details
    const resData = error.response?.data;
    const title = resData?.message || (error.response ? `Error (${error.response.status})` : 'Connection Failed');

    let detail = '';
    if (Array.isArray(resData?.errors) && resData.errors.length > 0) {
      detail = resData.errors
        .map((e: any) => (typeof e === 'string' ? e : `${e.field || 'Field'}: ${e.message}`))
        .join(' • ');
    } else if (resData?.error) {
      detail = String(resData.error);
    } else if (!error.response) {
      detail = 'Unable to communicate with backend server. Check connection.';
    }

    if (!error.config?.headers?.['X-Silent-Error']) {
      toast.error(title, detail);
    }

    return Promise.reject(error);
  }
);
