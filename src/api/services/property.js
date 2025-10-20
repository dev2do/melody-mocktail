import api from '@/lib/axios';
import { buildPropertySearchUrl, buildPropertyByIdUrl, buildPropertySeekingSearchUrl, buildPropertySeekingByIdUrl, ENDPOINTS } from '../config/endpoints';

export const propertyService = {
  async getProperties(filters = {}) {
    try {
      const url = buildPropertySearchUrl(filters);
      const response = await api.get(url);
      return response.data;
    } catch (error) {
      console.error('Error fetching properties:', error);
      throw error;
    }
  },

  async getPropertyById(propertyId) {
    try {
      const url = buildPropertyByIdUrl(propertyId);
      const response = await api.get(url);
      return response.data;
    } catch (error) {
      console.error('Error fetching property by ID:', error);
      throw error;
    }
  },

  async getPropertySeekings(filters = {}) {
    try {
      const url = buildPropertySeekingSearchUrl(filters);
      const response = await api.get(url);
      return response.data;
    } catch (error) {
      console.error('Error fetching property seekings:', error);
      throw error;
    }
  },

  async getPropertySeekingById(propertySeekingId) {
    try {
      const url = buildPropertySeekingByIdUrl(propertySeekingId);
      const response = await api.get(url);
      return response.data;
    } catch (error) {
      console.error('Error fetching property seeking by ID:', error);
      throw error;
    }
  },

  async createProperty(propertyData) {
    try {
      const response = await api.post('/api/v1/property/create', propertyData);
      return response.data;
    } catch (error) {
      console.error('Error creating property:', error);
      throw error;
    }
  },

  async updateProperty(propertyId, propertyData) {
    try {
      const response = await api.put(`/api/v1/property/update/${propertyId}`, propertyData);
      return response.data;
    } catch (error) {
      console.error('Error updating property:', error);
      throw error;
    }
  },

  async updatePostWithDiff(postId, updatedFields, postType = 'rental') {
    try {
      const response = await api.put(`/api/v1/posts/update/${postId}`, {
        post_type: postType,
        updated_fields: updatedFields
      });
      return response.data;
    } catch (error) {
      console.error('Error updating post with diff:', error);
      throw error;
    }
  },

  async getPostUpdateRequests() {
    try {
      const response = await api.get('/api/v1/posts/update-requests');
      return response.data;
    } catch (error) {
      console.error('Error fetching post update requests:', error);
      throw error;
    }
  },

  async getPostVersion(versionId) {
    try {
      const response = await api.get(`/api/v1/posts/versions/${versionId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching post version:', error);
      throw error;
    }
  },

  async getActiveUpdateRequests(postId, postType) {
    try {
      const response = await api.get('/api/v1/posts/active-update-requests', {
        params: { post_id: postId, post_type: postType }
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching active update requests:', error);
      throw error;
    }
  },

  async deleteProperty(propertyId) {
    try {
      const response = await api.delete(`/api/v1/property/delete/${propertyId}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting property:', error);
      throw error;
    }
  },

  async getDefaultProperties() {
    const defaultFilters = {
      sort_order: 'desc',
      page: 1,
      limit: 10
    };

    return this.getProperties(defaultFilters);
  },

  async getPopularCities() {
    try {
      const response = await api.get(ENDPOINTS.PROPERTY.POPULAR_CITIES);
      
      // Validate response structure
      if (!response.data) {
        throw new Error('Invalid response: missing data');
      }

      // Handle successful response
      if (response.data.status === 'success' && response.data.data) {
        return {
          ...response.data,
          data: {
            ...response.data.data,
            popularCities: response.data.data.popularCities || []
          }
        };
      }

      // Handle unsuccessful response
      if (response.data.status !== 'success') {
        throw new Error(response.data.message || 'Failed to fetch popular cities');
      }

      return response.data;
    } catch (error) {
      console.error('Error fetching popular cities:', error);
      
      // Return a graceful fallback structure
      return {
        status: 'error',
        message: error.message || 'Failed to load popular cities',
        data: {
          count: 0,
          popularCities: []
        }
      };
    }
  },

  async getMyProperties(token, status = 'active') {
    try {
      const response = await api.get(`/api/v1/dashboard/my-properties?status=${status}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching my properties:', error);
      throw error;
    }
  },

  async suggestProperties(seekingId, propertyIds, token) {
    try {
      const response = await api.post('/api/v1/property-seeking/suggest', {
        seeking_id: seekingId,
        property_ids: propertyIds
      }, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      return response.data;
    } catch (error) {
      console.error('Error suggesting properties:', error);
      throw error;
    }
  },

  async updatePropertySeeking(propertySeekingId, formData) {
    try {
      const response = await api.put(`/api/v1/property-seeking/update/${propertySeekingId}`, formData);
      return response.data;
    } catch (error) {
      console.error('Error updating property seeking:', error);
      throw error;
    }
  },

  async getInterestedUsers(postId, postType = 'seeking') {
    try {
      const response = await api.get(`/api/v1/interest-requests?type=${postType}&post_id=${postId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching interested users:', error);
      throw error;
    }
  },

  async getPropertySeekingByIdDirect(propertySeekingId) {
    try {
      const response = await api.get(`/api/v1/property-seeking/${propertySeekingId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching property seeking by ID:', error);
      throw error;
    }
  },

  async respondToInterestRequest(requestId, action) {
    try {
      const response = await api.patch(`/api/v1/interest-requests/respond/${requestId}`, {
        action: action
      });
      return response.data;
    } catch (error) {
      console.error('Error responding to interest request:', error);
      throw error;
    }
  },

  async publishProperty(payload) {
    try {
      const response = await api.post('/api/v1/property/publish', payload);
      return response;
    } catch (error) {
      console.error('Error publishing property:', error);
      throw error;
    }
  },

  async republishRejectedPost(service, postId) {
    try {
      const response = await api.post('/api/v1/publish/republish-rejected', {
        service: service,
        post_id: postId
      });
      return response.data;
    } catch (error) {
      console.error('Error republishing rejected post:', error);
      throw error;
    }
  },

  async togglePostStatus(postId, status, service, reason = null) {
    try {
      // Determine which endpoint to use based on target status
      const endpoint = status === 'active'
        ? '/api/v1/dashboard/enable-post'
        : '/api/v1/dashboard/disable-post';

      const requestBody = {
        post_id: postId,
        service: service
      };

      // Add reason only when disabling (inactive status)
      if (status !== 'active' && reason) {
        requestBody.reason = reason;
      }

      const response = await api.put(endpoint, requestBody);
      return response.data;
    } catch (error) {
      console.error('Error toggling post status:', error);
      throw error;
    }
  }
};

export default propertyService;