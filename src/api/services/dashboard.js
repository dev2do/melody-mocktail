import api from '@/lib/axios';

const DASHBOARD_ENDPOINTS = {
  STATS: '/api/v1/dashboard/stats',
};

export const dashboardService = {
  /**
   * Fetch user dashboard statistics
   * @param {string} token - Bearer token for authentication
   * @returns {Promise<Object>} Dashboard stats response
   */
  async fetchStats(token) {
    try {
      if (!token) {
        throw new Error('Authentication token is required');
      }

      const response = await api.get(DASHBOARD_ENDPOINTS.STATS, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      // Validate response structure
      if (!response.data) {
        throw new Error('Invalid response: missing data');
      }

      // Handle successful response
      if (response.data.status === 'success' && response.data.data) {
        const data = response.data.data;
        
        return {
          ...response.data,
          data: {
            totalPostings: data.total_postings || 0,
            expiredPostings: data.expired_postings || 0,
            propertyStats: data.property_stats || { total: 0, expired: 0 },
            seekingStats: data.seeking_stats || { total: 0, expired: 0 },
            companionStats: data.companion_stats || { total: 0, expired: 0 },
            walletSummary: data.wallet_summary || { credits: 0, services: {} },
            userInfo: {
              avatar: data.user_info?.avatar || null,
              name: data.user_info?.name || '',
              email: data.user_info?.email || '',
              phone: data.user_info?.phone || '',
              userType: data.user_info?.userType || 'general_user',
              businessDetails: data.user_info?.businessDetails || null,
              referralCode:data.user_info.referralCode ||""
            },
            totalWishlist: data.total_wishlist || 0,
            totalSavedSearches: data.total_saved_searches || 0
          }
        };
      }

      // Handle unsuccessful response
      throw new Error(response.data.message || 'Failed to fetch dashboard stats');
      
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
      
      // Handle different error types
      if (error.response?.status === 401) {
        throw new Error('Authentication required. Please log in again.');
      }
      
      if (error.response?.status === 403) {
        throw new Error('Access denied. Insufficient permissions.');
      }
      
      if (error.response?.status === 429) {
        throw new Error('Too many requests. Please wait before trying again.');
      }
      
      if (error.response?.status >= 500) {
        throw new Error('Server error. Please try again later.');
      }
      
      throw new Error(error.message || 'Failed to fetch dashboard statistics');
    }
  },

  /**
   * Refresh dashboard statistics
   * @param {string} token - Bearer token for authentication
   * @returns {Promise<Object>} Updated dashboard stats
   */
  async refreshStats(token) {
    return this.fetchStats(token);
  }
};

export default dashboardService;