import axios from 'axios';

const api = axios.create({
  // Vite dev server proxies /api -> http://localhost:5000/api
  baseURL: '/api',
});

// Attach JWT token from localStorage if available
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    const activeBusiness = localStorage.getItem('activeBusiness');
    config.headers = config.headers || {};
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    if (activeBusiness) {
      config.headers['x-business-id'] = activeBusiness;
    }
  }
  return config;
});

export default api;
