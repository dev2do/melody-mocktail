import api from "@/lib/axios";

export const wishlistService = {
  async addToWishlist(itemId, itemType = "") {
    try {
      const response = await api.post("/api/v1/wishlist", {
        [itemType]: itemId,
      });
      return response.data;
    } catch (error) {
      console.error("Error adding to wishlist:", error);
      throw new Error(
        error.response?.data?.message || "Failed to add to wishlist"
      );
    }
  },

  async removeFromWishlist(itemId, itemType = "") {
    try {
      const response = await api.post("/api/v1/wishlist", {
        [itemType]: itemId,
      });
      return response.data;
    } catch (error) {
      console.error("Error removing from wishlist:", error);
      throw new Error(
        error.response?.data?.message || "Failed to remove from wishlist"
      );
    }
  },

  async toggleWishlist(itemId, isCurrentlyWishlisted, itemType = "property") {
    if (isCurrentlyWishlisted) {
      return await this.removeFromWishlist(itemId, itemType);
    } else {
      return await this.addToWishlist(itemId, itemType);
    }
  },

  async getWishlist(page = 1, limit = 20, itemType = null) {
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
      });

      if (itemType) {
        params.append("item_type", itemType);
      }

      const response = await api.get(`/api/v1/wishlist?${params.toString()}`);
      return response.data;
    } catch (error) {
      console.error("Error fetching wishlist:", error);
      throw new Error(
        error.response?.data?.message || "Failed to fetch wishlist"
      );
    }
  },

  async checkWishlistStatus(itemIds, itemType = "property") {
    try {
      const response = await api.post("/api/v1/wishlist/status", {
        item_ids: Array.isArray(itemIds) ? itemIds : [itemIds],
        item_type: itemType,
      });
      return response.data;
    } catch (error) {
      console.error("Error checking wishlist status:", error);
      throw new Error(
        error.response?.data?.message || "Failed to check wishlist status"
      );
    }
  },

  async getWishlistCount() {
    try {
      const response = await api.get("/api/v1/wishlist/count");
      return response.data;
    } catch (error) {
      console.error("Error fetching wishlist count:", error);
      throw new Error(
        error.response?.data?.message || "Failed to fetch wishlist count"
      );
    }
  },

  async getWishlistMinified() {
    try {
      const response = await api.get("/api/v1/wishlist?minify=true");
      return response.data;
    } catch (error) {
      console.error("Error fetching minified wishlist:", error);
      throw new Error(
        error.response?.data?.message || "Failed to fetch minified wishlist"
      );
    }
  },
};
