import { useEffect, useCallback } from "react";
import { useAuthStore } from "@/store/useAuthStore";
import Cookies from "js-cookie";



/**
 * Custom hook for authentication logic
 * Handles token management, login state, and authentication-related actions
 */
export const useAuth = () => {
  const {
    isUserLoggedIn,
    setIsUserLoggedIn,
    setLoginPopupState,
    setShowProfileSlider,
  } = useAuthStore();

  // Check authentication status on mount and when dependencies change
  useEffect(() => {
    const checkAuthStatus = () => {
      try {
        const token = Cookies.get("userToken");
        const isAuthenticated = Boolean(token);
        
        if (isAuthenticated !== isUserLoggedIn) {
          setIsUserLoggedIn(isAuthenticated);
        }
      } catch (error) {
        console.error("Error checking authentication status:", error);
        setIsUserLoggedIn(false);
      }
    };

    checkAuthStatus();
  }, [setIsUserLoggedIn, isUserLoggedIn]);

  // Memoized handlers for better performance
  const handleLogin = useCallback(() => {
    setLoginPopupState(true);
  }, [setLoginPopupState]);

  const handleProfileClick = useCallback(() => {
    if (isUserLoggedIn) {
      setShowProfileSlider(true);
    } else {
      setLoginPopupState(true);
    }
  }, [isUserLoggedIn, setShowProfileSlider, setLoginPopupState]);

  const logout = useCallback(() => {
    try {
      Cookies.remove("userToken");
      setIsUserLoggedIn(false);
    } catch (error) {
      console.error("Error during logout:", error);
    }
  }, [setIsUserLoggedIn]);

  return {
    isUserLoggedIn,
    handleLogin,
    handleProfileClick,
    logout,
  };
};