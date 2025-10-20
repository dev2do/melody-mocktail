import api from '@/lib/axios';

/**
 * Build travel companion search URL with filters
 * @param {Object} filters - Filter parameters
 * @returns {string} - Complete URL with query parameters
 */
const buildTravelCompanionSearchUrl = (filters = {}) => {
  const baseUrl = '/api/v1/travel-companion/get';
  const queryParams = new URLSearchParams();

  // Map filter keys to API parameters
  const filterMapping = {
    gender: 'gender',
    from_airport_code: 'from_airport_code',
    to_airport_code: 'to_airport_code',
    from_date: 'from_date',
    to_date: 'to_date',
    min_age: 'min_age',
    max_age: 'max_age',
    languages_known: 'languages_known',
    favourites_only: 'favourites_only',
    from_city:"from_city",
    to_city:"to_city"
  };

  // Add filters to query parameters
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== null && value !== undefined && value !== '') {
      const apiKey = filterMapping[key] || key;
      queryParams.append(apiKey, value);
    }
  });

  // Add default pagination if not provided
  if (!filters.page) queryParams.append('page', '1');
  if (!filters.limit) queryParams.append('limit', '20');

  const queryString = queryParams.toString();
  return queryString ? `${baseUrl}?${queryString}` : baseUrl;
};

export const travelCompanionService = {
  async getTravelCompanions(filters = {}) {
    try {
      const url = buildTravelCompanionSearchUrl(filters);
      const response = await api.get(url);
      return response.data;
    } catch (error) {
      console.error('Error fetching travel companions:', error);
      throw error;
    }
  },

  async getTravelCompanionById(companionId) {
    try {
      const response = await api.get(`/api/v1/travel-companion/detail/${companionId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching travel companion by ID:', error);
      throw error;
    }
  },

  async getDefaultTravelCompanions() {
    const defaultFilters = {
      page: 1,
      limit: 10
    };

    return this.getTravelCompanions(defaultFilters);
  },

  async createTravelCompanion(companionData) {
    try {
      const response = await api.post('/api/v1/travel-companion/create', companionData);
      return response.data;
    } catch (error) {
      console.error('Error creating travel companion:', error);
      throw error;
    }
  },

  async updateTravelCompanion(companionId, companionData) {
    try {
      const response = await api.put(`/api/v1/travel-companion/update/${companionId}`, companionData);
      return response.data;
    } catch (error) {
      console.error('Error updating travel companion:', error);
      throw error;
    }
  },

  async deleteTravelCompanion(companionId) {
    try {
      const response = await api.delete(`/api/v1/travel-companion/delete/${companionId}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting travel companion:', error);
      throw error;
    }
  },

  async getTravelCompanionDetail(companionId) {
    try {
      const response = await api.get(`/api/v1/travel-companion/detail/${companionId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching travel companion detail:', error);
      throw error;
    }
  },

  async publishTravelCompanion(publishData) {
    try {
      const response = await api.post('/api/v1/travel-companion/publish', publishData);
      return response.data;
    } catch (error) {
      console.error('Error publishing travel companion:', error);
      throw error;
    }
  },

  async saveAsDraft(companionId, companionData) {
    try {
      const response = await api.put(`/api/v1/travel-companion/update/${companionId}`, companionData);
      return response.data;
    } catch (error) {
      console.error('Error saving travel companion as draft:', error);
      throw error;
    }
  },

  async getInterestedUsers(companionId, type = 'companion') {
    try {
      const response = await api.get(`/api/v1/interest-requests?type=${type}&post_id=${companionId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching interested users for travel companion:', error);
      throw error;
    }
  },

  async respondToRequest(requestId, action) {
    try {
      const response = await api.patch(`/api/v1/interest-requests/respond/${requestId}`, {
        action: action
      });
      return response.data;
    } catch (error) {
      console.error('Error responding to travel companion request:', error);
      throw error;
    }
  }
};

export default travelCompanionService;