import api from './axios';

// Common API utility functions
export const apiUtils = {
  // Generic GET request
  get: async (endpoint, params = {}) => {
    try {
      const response = await api.get(endpoint, { params });
      console.log(`📥 API Response - GET ${endpoint}:`, response.data);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Generic POST request
  post: async (endpoint, data = {}) => {
    try {
      const response = await api.post(endpoint, data);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Generic PUT request
  put: async (endpoint, data = {}) => {
    try {
      const response = await api.put(endpoint, data);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Generic DELETE request
  delete: async (endpoint) => {
    try {
      const response = await api.delete(endpoint);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Upload file with FormData
  upload: async (endpoint, formData, onUploadProgress = null) => {
    try {
      const response = await api.post(endpoint, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};

// Specific API endpoints
export const userAPI = {
  getProfile: () => apiUtils.get('/api/v1/user/profile'),
  updateProfile: (data) => apiUtils.put('/api/v1/user/profile', data),
  getPaymentHistory: () => apiUtils.get('/api/v1/subscription/transactions'),
};

export const propertyAPI = {
  getProperties: (params) => apiUtils.get('/api/v1/properties', params),
  getProperty: (id) => apiUtils.get(`/api/v1/properties/${id}`),
  createProperty: (data) => apiUtils.post('/api/v1/property/add', data),
  updateProperty: (id, data) => apiUtils.put(`/api/v1/property/update/${id}`, data),
  deleteProperty: (id) => apiUtils.delete(`/api/v1/properties/${id}`),
};

export const propertySeekingAPI = {
  create: (data) => apiUtils.post('/api/v1/property-seeking/add', data),
  update: (id, data) => apiUtils.put(`/api/v1/property-seeking/update/${id}`, data),
  publish: (data) => apiUtils.post('/api/v1/property-seeking/publish', data),
};

export const chatAPI = {
  getChats: () => apiUtils.get('/api/v1/chat/get'),
  sendRequest: (data) => apiUtils.post('/api/v1/chat/request', data),
  acceptRequest: (data) => apiUtils.post('/api/v1/chat/accept-request', data),
  rejectRequest: (data) => apiUtils.post('/api/v1/chat/accept-request', data),
};

export const uploadAPI = {
  uploadFile: (formData) => apiUtils.upload('/api/v1/uploaded', formData),
};

export const travelAPI = {
  getCompanions: (params) => apiUtils.get('/api/v1/travel-companions', params),
  getCompanion: (id) => apiUtils.get(`/api/v1/travel-companions/${id}`),
  createCompanion: (data) => apiUtils.post('/api/v1/travel-companions', data),
};

export const dashboardAPI = {
  disablePost: (postId, service, reason) =>
    apiUtils.put('/api/v1/dashboard/disable-post', {
      post_id: postId,
      service: service,
      reason: reason,
    }),
  enablePost: (postId, service) =>
    apiUtils.put('/api/v1/dashboard/enable-post', {
      post_id: postId,
      service: service,
    }),
};

export default api;