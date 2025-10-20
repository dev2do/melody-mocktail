import api from '@/lib/axios';

export const interestRequestService = {
  async getSentRequests() {
    try {
      const response = await api.get(`/api/v1/interest-requests/sent`);
      return response.data;
    } catch (error) {
      console.error('Error fetching sent interest requests:', error);
      throw error;
    }
  },

  async getReceivedRequests() {
    try {
      const response = await api.get(`/api/v1/interest-requests/received`);
      return response.data;
    } catch (error) {
      console.error('Error fetching received interest requests:', error);
      throw error;
    }
  }
};