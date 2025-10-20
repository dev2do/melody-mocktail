import { create } from "zustand";
import { wishlistService } from '@/api/services/wishlist';

/**
 * Global Wishlist Store - Manages wishlist state across the application
 * 
 * Features:
 * - Maintains minified wishlist data for quick lookups
 * - Provides isWishlisted helper for any item
 * - Handles authentication-aware wishlist operations
 * - Auto-refreshes on wishlist changes
 */

export const useWishlistStore = create((set, get) => ({
  // Core States
  wishlistIds: [], // Array of all wishlisted item IDs for reactivity
  wishlistData: null, // Full minified wishlist data from API
  loading: false,
  error: null,
  lastFetched: null,
  
  // Helper method to check if an item is wishlisted
  isWishlisted: (itemId) => {
    const { wishlistIds } = get();
    return wishlistIds.includes(itemId?.toString());
  },

  // Fetch minified wishlist data
  fetchWishlistMinified: async () => {
    const { lastFetched } = get();
    
    // Skip if fetched within last 30 seconds to avoid excessive API calls
    if (lastFetched && Date.now() - lastFetched < 30000) {
      return;
    }

    set({ loading: true, error: null });
    
    try {
      const response = await wishlistService.getWishlistMinified();
      
      if ((response.status === 200 || response.status === "success") && response.data) {
        const allIds = [];
        
        // Extract all IDs from different categories - handle both object and array formats
        if (response.data.rental) {
          response.data.rental.forEach(item => {
            // Handle both string IDs and objects with id property
            const id = typeof item === 'string' ? item : item.id;
            if (id) allIds.push(id.toString());
          });
        }
        if (response.data.seeking) {
          response.data.seeking.forEach(item => {
            const id = typeof item === 'string' ? item : item.id;
            if (id) allIds.push(id.toString());
          });
        }
        if (response.data.companion) {
          response.data.companion.forEach(item => {
            const id = typeof item === 'string' ? item : item.id;
            if (id) allIds.push(id.toString());
          });
        }
        if (response.data.legal) {
          response.data.legal.forEach(item => {
            const id = typeof item === 'string' ? item : item.id;
            if (id) allIds.push(id.toString());
          });
        }
        if (response.data.events) {
          response.data.events.forEach(item => {
            const id = typeof item === 'string' ? item : item.id;
            if (id) allIds.push(id.toString());
          });
        }
        
        set({ 
          wishlistIds: [...new Set(allIds)], // Remove duplicates
          wishlistData: response.data,
          loading: false,
          lastFetched: Date.now()
        });
      } else {
        set({ loading: false });
      }
    } catch (error) {
      console.error('Failed to fetch wishlist:', error);
      set({ 
        loading: false, 
        error: error.message 
      });
    }
  },

  // Add ID to store after API success (called from component)
  addIdToWishlist: (itemId, itemType = "property_id") => {
    if (!itemId) return;
    console.log("itemId",itemId,itemType)
    const { wishlistIds, wishlistData } = get();
    const newIds = [...wishlistIds];
    
    // Add ID if not already present
    if (!newIds.includes(itemId.toString())) {
      newIds.push(itemId.toString());
    }
    
    // Also update the wishlistData if it exists
    if (wishlistData) {
      const updatedWishlistData = { ...wishlistData };
      // Add to appropriate category based on itemType
      const categoryMap = {
        'property_id': 'rental',
        'propertySeeking_id': 'seeking', 
        'travelCompanion_id': 'companion'
      };
      console.log("categoryMapcategoryMap",categoryMap)
      const category = categoryMap[itemType] || 'rental';
      
      if (!updatedWishlistData[category]) {
        updatedWishlistData[category] = [];
      }
      
      // Add item to category if not already present
      const itemExists = updatedWishlistData[category].some(item => 
        (typeof item === 'string' ? item : item.id) === itemId.toString()
      );
      
      if (!itemExists) {
        updatedWishlistData[category].push({ id: itemId.toString() });
      }
      set({ 
        wishlistIds: newIds,
        wishlistData: updatedWishlistData
      });
    } else {
      set({ wishlistIds: newIds });
    }
  },

  // Remove ID from store after API success (called from component)  
  removeIdFromWishlist: (itemId) => {
    if (!itemId) return;
    
    const { wishlistIds, wishlistData } = get();
    const newIds = wishlistIds.filter(id => id !== itemId.toString());
    
    // Also update the wishlistData
    if (wishlistData) {
      const updatedWishlistData = { ...wishlistData };
      
      // Remove from all categories
      ['rental', 'seeking', 'companion', 'legal', 'events'].forEach(category => {
        if (updatedWishlistData[category]) {
          updatedWishlistData[category] = updatedWishlistData[category].filter(item => 
            (typeof item === 'string' ? item : item.id) !== itemId.toString()
          );
        }
      });
      
      set({ 
        wishlistIds: newIds,
        wishlistData: updatedWishlistData
      });
    } else {
      set({ wishlistIds: newIds });
    }
  },

  // Clear wishlist data (on logout)
  clearWishlist: () => {
    set({
      wishlistIds: [],
      wishlistData: null,
      loading: false,
      error: null,
      lastFetched: null
    });
  },

  // Force refresh wishlist data
  refreshWishlist: async () => {
    set({ lastFetched: null }); // Clear cache
    await get().fetchWishlistMinified();
  },

  // Get wishlist count for a specific category
  getCategoryCount: (category) => {
    const { wishlistData } = get();
    if (!wishlistData || !wishlistData[category]) return 0;
    return wishlistData[category].length;
  },

  // Get total wishlist count
  getTotalCount: () => {
    const { wishlistIds } = get();
    return wishlistIds.length;
  }
}));