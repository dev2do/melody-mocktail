import { create } from "zustand";
import api from "@/lib/axios";

export const useSavedSearchStore = create((set, get) => ({
  // Saved searches data
  savedSearches: [],
  loading: false,
  error: null,

  // Modal states
  saveModalOpen: false,
  searchListModalOpen: false,

  // Set saved searches
  setSavedSearches: (searches) => set({ savedSearches: searches }),

  // Modal controls
  setSaveModalOpen: (open) => set({ saveModalOpen: open }),
  setSearchListModalOpen: (open) => set({ searchListModalOpen: open }),

  // Fetch saved searches
  fetchSavedSearches: async (type = 'companion') => {
    set({ loading: true, error: null });
    try {
      const response = await api.get(`/api/v1/saved-search?type=${type}`);
      set({ 
        savedSearches: response.data.data || [], 
        loading: false 
      });
    } catch (error) {
      set({ 
        error: error.response?.data?.message || error.message || 'Failed to fetch saved searches', 
        loading: false 
      });
    }
  },

  // Save a new search
  saveSearch: async (searchData) => {
    set({ loading: true, error: null });
    try {
      const response = await api.post('/api/v1/saved-search', searchData);
      
      // Add the new search to the existing list
      const { savedSearches } = get();
      set({ 
        savedSearches: [response.data.search || response.data, ...savedSearches],
        loading: false,
        saveModalOpen: false
      });
      
      return response.data;
    } catch (error) {
      set({ 
        error: error.response?.data?.message || error.message || 'Failed to save search', 
        loading: false 
      });
      throw error;
    }
  },

  // Delete a saved search
  deleteSavedSearch: async (searchId) => {
    try {
      await api.delete(`/api/v1/saved-search/${searchId}`);
      
      // Remove the search from the list
      const { savedSearches } = get();
      set({ 
        savedSearches: savedSearches.filter(search => search.id !== searchId)
      });
    } catch (error) {
      set({ 
        error: error.response?.data?.message || error.message || 'Failed to delete search'
      });
      throw error;
    }
  },

  // Clear error
  clearError: () => set({ error: null }),
}));