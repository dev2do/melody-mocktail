import { create } from "zustand";
import api from '@/lib/axios';

const useConfigurationPlanStore = create((set, get) => ({
  // State
  plans: {},
  loading: false,
  error: null,
  
  // Cache for API responses to avoid unnecessary calls
  cache: {},
  
  // Actions
  fetchConfigurationPlans: async (category, type = null, configurationType = 'billing') => {
    const cacheKey = `${category}-${type}-${configurationType}`;
    
    // Return cached data if available
    if (get().cache[cacheKey]) {
      return get().cache[cacheKey];
    }
    
    set({ loading: true, error: null });
    
    try {
      const params = {
        category,
        configuration_type: configurationType
      };
      
      // Add type to params if provided
      if (type) {
        params.type = type;
      }
      
      const response = await api.get('/api/v1/configuration-plan/get', { params });
      
      const data = response.data?.data || {};
      
      // Cache the response
      set(state => ({
        cache: {
          ...state.cache,
          [cacheKey]: data
        },
        plans: {
          ...state.plans,
          [cacheKey]: data
        },
        loading: false
      }));
      
      return data;
      
    } catch (error) {
      console.error('Error fetching configuration plans:', error);
      set({ 
        error: error.response?.data?.message || 'Failed to fetch configuration plans',
        loading: false 
      });
      throw error;
    }
  },
  
  // Get plans by category and type
  getPlans: (category, type = null, configurationType = 'billing') => {
    const cacheKey = `${category}-${type}-${configurationType}`;
    return get().plans[cacheKey] || null;
  },
  
  // Get plans for specific service types (for PostBuyMultiStep compatibility)
  getPlansForService: async (serviceType) => {
    const typeMapping = {
      'posts': 'post',
      'boosts': 'boost', 
      'extensions': 'extension',
      'boost_instagram': 'social_media_boost',
      'verification': 'idv_verification'
    };
    
    const results = {};
    
    try {
      // Fetch all plans for the service category
      for (const [key, type] of Object.entries(typeMapping)) {
        const data = await get().fetchConfigurationPlans(serviceType, type, 'billing');
        results[key] = data?.plans || [];
      }
      
      // Also fetch combo plans
      const comboData = await get().fetchConfigurationPlans(serviceType, 'combo', 'billing');
      results.combo = comboData?.plans || [];
      
      return results;
    } catch (error) {
      console.error('Error fetching service plans:', error);
      throw error;
    }
  },
  
  // Clear cache
  clearCache: () => {
    set({ cache: {}, plans: {} });
  },
  
  // Clear error
  clearError: () => {
    set({ error: null });
  },

  // Payment initiate API
  initiatePayment: async (paymentData) => {
    set({ loading: true, error: null });
    
    try {
      const response = await api.post('/api/v1/payment/initiate', paymentData);
      
      set({ loading: false });
      return response.data;
      
    } catch (error) {
      console.error('Error initiating payment:', error);
      set({ 
        error: error.response?.data?.message || 'Failed to initiate payment',
        loading: false 
      });
      throw error;
    }
  },

  // Helper function to build actions object for payment initiate
  buildPaymentActions: (selections) => {
    const actions = {};
    
    // Handle post action
    if (selections.post) {
      if (selections.post.isFree || selections.post.groupKey) {
        actions.post = { groupKey: selections.post.groupKey };
      } else {
        actions.post = { plan_id: selections.post.plan_id };
      }
    }
    
    // Handle boost action
    if (selections.boost) {
      if (selections.boost.isFree || selections.boost.groupKey) {
        actions.boost = { groupKey: selections.boost.groupKey };
      } else {
        actions.boost = { plan_id: selections.boost.plan_id };
      }
    }
    
    // Handle extension action
    if (selections.extension) {
      if (selections.extension.isFree || selections.extension.groupKey) {
        actions.extension = { groupKey: selections.extension.groupKey };
      } else {
        actions.extension = { plan_id: selections.extension.plan_id };
      }
    }
    
    // Handle social media boost action
    if (selections.social_media_boost) {
      if (selections.social_media_boost.isFree || selections.social_media_boost.groupKey) {
        actions.social_media_boost = { groupKey: selections.social_media_boost.groupKey };
      } else {
        actions.social_media_boost = { plan_id: selections.social_media_boost.plan_id };
      }
    }
    
    return actions;
  }
}));

export default useConfigurationPlanStore;