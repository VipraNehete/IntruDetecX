import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  }
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // Add auth token if available
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized access
      localStorage.removeItem('authToken');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// API methods
export const startMonitoring = async () => {
  try {
    const response = await api.post('/start_monitoring');
    return response.data;
  } catch (error) {
    console.error('Error starting monitoring:', error);
    throw error;
  }
};

export const stopMonitoring = async () => {
  try {
    const response = await api.post('/stop_monitoring');
    return response.data;
  } catch (error) {
    console.error('Error stopping monitoring:', error);
    throw error;
  }
};

export const getThreats = async (params = {}) => {
  try {
    const response = await api.get('/threats', { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching threats:', error);
    throw error;
  }
};

export const getStats = async () => {
  try {
    const response = await api.get('/stats');
    return response.data;
  } catch (error) {
    console.error('Error fetching stats:', error);
    throw error;
  }
};

export const inspectWebsite = async (url, scanType = 'quick') => {
  try {
    const response = await api.post('/inspect_website', { 
      url, 
      scan_type: scanType 
    });
    return response.data;
  } catch (error) {
    console.error('Error inspecting website:', error);
    throw error;
  }
};

export const blockIP = async (ip) => {
  try {
    const response = await api.post('/block_ip', { ip });
    return response.data;
  } catch (error) {
    console.error('Error blocking IP:', error);
    throw error;
  }
};

export const unblockIP = async (ip) => {
  try {
    const response = await api.post('/unblock_ip', { ip });
    return response.data;
  } catch (error) {
    console.error('Error unblocking IP:', error);
    throw error;
  }
};

export default api;
