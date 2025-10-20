"use client";

import { useEffect } from 'react';
import { useWishlistStore } from '@/store/useWishlistStore';
import { useAuth2Store } from '@/store/useAuth2Store';

/**
 * WishlistProvider - Initializes wishlist data when user is authenticated
 * Place this at the app level to ensure wishlist data is available globally
 */
export default function WishlistProvider({ children }) {
  const { isAuthenticated } = useAuth2Store();
  const { fetchWishlistMinified, clearWishlist } = useWishlistStore();

  useEffect(() => {
    if (isAuthenticated) {
      // Fetch wishlist data when user is authenticated
      fetchWishlistMinified();
    } else {
      // Clear wishlist data when user logs out
      clearWishlist();
    }
  }, [isAuthenticated, fetchWishlistMinified, clearWishlist]);

  return children;
}