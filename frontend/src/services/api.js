import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
});

const adminPrefixes = ['/dashboard', '/employees'];

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || '';
    const path = window.location.pathname;
    const onAdminScreen = adminPrefixes.some(
      (prefix) => path === prefix || path.startsWith(`${prefix}/`)
    );

    if (status === 401 && !url.includes('/auth/login') && onAdminScreen) {
      window.location.assign('/login');
    }

    return Promise.reject(error);
  }
);

export function errorMessage(error) {
  if (!error.response) {
    return 'Could not reach the server. Check your connection and try again.';
  }
  return error.response.data?.message || 'Something went wrong';
}

export function fieldErrors(error) {
  return error.response?.data?.errors || {};
}

export default api;
