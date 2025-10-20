"use client";

import { useEffect } from 'react';
import { useInterestRequestStore } from '@/store/useInterestRequestStore';
import { useAuth2Store } from '@/store/useAuth2Store';

/**
 * InterestRequestProvider - Initializes sent interest requests data when user is authenticated
 * Place this at the app level to ensure interest request data is available globally
 */
export default function InterestRequestProvider({ children }) {
  const { isAuthenticated } = useAuth2Store();
  const { fetchSentRequests, reset } = useInterestRequestStore();

  useEffect(() => {
    if (isAuthenticated) {
      // Fetch sent requests data when user is authenticated
      fetchSentRequests();
    } else {
      // Clear interest request data when user logs out
      reset();
    }
  }, [isAuthenticated, fetchSentRequests, reset]);

  return children;
}