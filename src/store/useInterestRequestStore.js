import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { interestRequestService } from '@/api/services/interestRequest';

const interestRequestStoreImpl = (set, get) => ({
  sentRequests: [],
  loading: false,
  error: null,

  setSentRequests: (requests) => set(() => ({
    sentRequests: requests
  })),

  setLoading: (loading) => set(() => ({
    loading
  })),

  setError: (error) => set(() => ({
    error
  })),

  addSentRequest: (request) => set((state) => ({
    sentRequests: [...state.sentRequests, request]
  })),

  removeSentRequest: (requestId) => set((state) => ({
    sentRequests: state.sentRequests.filter(req => req.request_id !== requestId)
  })),

  // Check if a request has been sent for a specific post_id and type
  hasRequestBeenSent: (postId, type) => {
    const { sentRequests } = get();
    return sentRequests.some(req => req.post_id === postId && req.type === type);
  },

  // Check if a property suggestion should be disabled for a specific seeking post
  isPropertySuggestionDisabled: (propertyId, seekingId) => {
    const { sentRequests } = get();
    return sentRequests.some(req =>
      req.post_id === seekingId &&
      req.type === 'seeking' &&
      req.property_suggestions?.some(suggestion => suggestion.property_id === propertyId)
    );
  },

  // Get request by post_id and type
  getRequestByPostAndType: (postId, type) => {
    const { sentRequests } = get();
    return sentRequests.find(req => req.post_id === postId && req.type === type);
  },

  // Get status for a post based on request state
  getPostStatus: (postId, type) => {
    const { getRequestByPostAndType } = get();
    const request = getRequestByPostAndType(postId, type);
    
    // Return the actual status from the API data with first character capitalized, or null if no request exists
    const status = request?.status;

console.log("checking status", status)


    return status ? status.charAt(0).toUpperCase() + status.slice(1) : null;
  },

  // Check if request is sent (alias for better readability)
  isRequestSent: (postId, type) => {
    const { hasRequestBeenSent } = get();
    return hasRequestBeenSent(postId, type);
  },

  // Check if any request for a post has been accepted
  hasAcceptedRequest: (postId, type) => {
    const { getRequestByPostAndType } = get();
    const request = getRequestByPostAndType(postId, type);
    return request?.status === 'accepted';
  },

  // Fetch sent requests from API
  fetchSentRequests: async () => {
    set({ loading: true, error: null });

    try {
      const response = await interestRequestService.getSentRequests();
      
      if (response.status === 'success' && response.data) {
        set({ sentRequests: response.data, loading: false });
      } else {
        throw new Error(response.message || 'Failed to fetch sent requests');
      }
    } catch (error) {
      console.error('Error fetching sent requests:', error);
      set({ 
        error: error.message || 'Failed to fetch sent requests',
        loading: false 
      });
    }
  },

  reset: () => set({
    sentRequests: [],
    loading: false,
    error: null
  })
});

export const useInterestRequestStore =
  process.env.NODE_ENV === 'development'
    ? create(devtools(interestRequestStoreImpl))
    : create(interestRequestStoreImpl);