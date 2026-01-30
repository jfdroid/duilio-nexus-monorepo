/**
 * API client for backend communication
 */

import axios from 'axios';

// Get API URL from environment or use default
// In browser, we can also check window.location for dynamic port detection
const getApiUrl = () => {
  // Check if we have an explicit environment variable
  if (typeof window !== 'undefined' && process.env.NEXT_PUBLIC_API_URL) {
    return process.env.NEXT_PUBLIC_API_URL;
  }
  
  // Try to detect API Gateway port from current window location
  // If dashboard is on 3001, API Gateway should be on 3000
  if (typeof window !== 'undefined') {
    const currentPort = window.location.port;
    if (currentPort === '3001') {
      return 'http://localhost:3000';
    }
    // If on different port, try to infer API port (usually -1 from dashboard port)
    const apiPort = parseInt(currentPort) - 1;
    if (apiPort > 0) {
      return `http://localhost:${apiPort}`;
    }
  }
  
  // Fallback to default
  return 'http://localhost:3000';
};

const API_URL = getApiUrl();

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000, // 30 seconds default timeout
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      console.error('❌ 401 Unauthorized - Token inválido ou expirado');
      localStorage.removeItem('token');
      // Don't redirect immediately - let the component handle it
      // window.location.href = '/auth/login';
    }
    return Promise.reject(error);
  }
);
