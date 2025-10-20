import axios from 'axios';
import { useAuth2Store } from '@/store/useAuth2Store';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // Get auth headers from useAuth2Store
    const authHeaders = useAuth2Store.getState().getAuthHeaders();
    
    if (authHeaders.Authorization) {
      config.headers.Authorization = authHeaders.Authorization;
    }
    return config;
  },
  (error) => {
    console.error('Request interceptor error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    // Log response in development
    if (process.env.NODE_ENV === 'development') {
      // console.log('API Response:', {
      //   status: response.status,
      //   url: response.config.url,
      //   data: response.data,
      // });
    }
    
    return response;
  },
  (error) => {
    // Handle common error scenarios
    if (error.response) {
      const { status, data } = error.response;
      
      // Handle unauthorized errors
      if (status === 401) {
        // Use useAuth2Store logout method
        useAuth2Store.getState().logout();
        
        // Only redirect if we're in a browser environment
        if (typeof window !== 'undefined') {
          window.location.href = '/login';
        }
      }
      
      // Handle forbidden errors
      if (status === 403) {
        console.error('Access forbidden:', data?.message || 'Insufficient permissions');
      }
      
      // Handle server errors
      if (status >= 500) {
        console.error('Server error:', data?.message || 'Internal server error');
      }
      
      // Log error in development
      if (process.env.NODE_ENV === 'development') {
        console.error('API Error Response:', {
          status,
          url: error.config?.url,
          data,
        });
      }
    } else if (error.request) {
      // console.error('Network error:', error.message);
    } else {
      // console.error('Request setup error:', error.message);
    }
    
    return Promise.reject(error);
  }
);

export default api;