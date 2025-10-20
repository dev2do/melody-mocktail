import { create } from "zustand";
import { persist } from "zustand/middleware";
import Cookies from 'js-cookie';
import { authService, dashboardService } from '@/api';
import api from '@/lib/axios';

/**
 * Modern Auth Store - Simplified authentication state management
 * 
 * Core States (6 essential states):
 * - isAuthenticated: boolean - Main auth status
 * - token: string | null - JWT token for API calls
 * - user: object | null - User profile data
 * - authPopupOpen: boolean - Auth modal visibility
 * - loading: boolean - Loading state for auth operations
 * - error: string | null - Error messages
 */

export const useAuth2Store = create(
  persist(
    (set, get) => ({
      // Core Authentication States
      isAuthenticated: false,
      token: null,
      user: null,
      
      // Dashboard Stats State
      dashboardStats: null,
      fetchingStats: false,
      statsError: null,

      // User Details State (for detailed info including IDV)
      userDetails: null,
      fetchingUserDetails: false,
      userDetailsError: null,
      
      // UI State
      authPopupOpen: false,
      // When true, popup cannot be closed by X, outside click, or Esc
      authPopupBlocking: false,
      activeTab: 'phone', // 'phone' or 'email'
      authStep: 'input', // 'input' or 'otp'
      authMode: 'login', // 'login' or 'signup'
      
      // Form Data
      phoneNumber: '',
      email: '',
      firstName: '',
      lastName: '',
      referralCode: '',
      otp: '',
      otpId: null, // For OTP session tracking
      acceptedTerms: false, // For signup terms acceptance
      
      // Status States
      loading: false,
      sendingOtp: false,
      verifyingOtp: false,
      error: null,
      showSignUp: false, // Flag to show sign up option when account not found
      fieldErrors: {
        phone: null,
        email: null,
        otp: null
      },

      // Core Authentication Actions
      login: async (credentials) => {
        set({ loading: true, error: null });
        try {
          // Login logic will be implemented when integrating with API
          console.log('Login action called with:', credentials);
          // For now, just clear loading
          set({ loading: false });
        } catch (error) {
          set({ 
            loading: false, 
            error: error.message || 'Login failed' 
          });
        }
      },

      logout: () => {
        // Clear cookie token
        Cookies.remove('userToken');

        // Reset all auth state
        set({
          isAuthenticated: false,
          token: null,
          user: null,
          dashboardStats: null,
          fetchingStats: false,
          statsError: null,
          userDetails: null,
          fetchingUserDetails: false,
          userDetailsError: null,
          authPopupOpen: false,
          authPopupBlocking: false,
          activeTab: 'phone',
          authStep: 'input',
          authMode: 'login',
          phoneNumber: '',
          email: '',
          otp: '',
          otpId: null,
          acceptedTerms: false,
          loading: false,
          sendingOtp: false,
          verifyingOtp: false,
          error: null,
          showSignUp: false,
          fieldErrors: {
            phone: null,
            email: null,
            otp: null
          }
        });
      },

      setToken: (token) => {
        if (token) {
          // Store token in secure cookie
          Cookies.set('userToken', token, { expires: 2 });
          set({ 
            token, 
            isAuthenticated: true,
            error: null 
          });
        } else {
          Cookies.remove('userToken');
          set({ 
            token: null, 
            isAuthenticated: false 
          });
        }
      },

      setUser: (user) => {
        set({ 
          user,
          isAuthenticated: !!user,
          error: null
        });
      },

      // UI State Management
      openAuthPopup: () => {
        set({ 
          authPopupOpen: true,
          error: null // Clear any previous errors when opening
        });
      },

      closeAuthPopup: () => {
        set({ 
          authPopupOpen: false,
          authPopupBlocking: false,
          activeTab: 'phone',
          authStep: 'input',
          authMode: 'login',
          phoneNumber: '',
          email: '',
          firstName: '',
          lastName: '',
          referralCode: '',
          otp: '',
          otpId: null,
          acceptedTerms: false,
          error: null,
          fieldErrors: {
            phone: null,
            email: null,
            otp: null
          },
          sendingOtp: false,
          verifyingOtp: false,
          showSignUp: false
        });
      },

      setAuthPopupBlocking: (blocking) => {
        set({ authPopupBlocking: !!blocking });
      },

      // Auth Form Actions
      setActiveTab: (tab) => {
        set({ 
          activeTab: tab,
          error: null,
          showSignUp: false,
          fieldErrors: {
            phone: null,
            email: null,
            otp: null
          }
        });
      },

      setAuthStep: (step) => {
        set({ authStep: step });
      },

      setAuthMode: (mode) => {
        set({ 
          authMode: mode,
          error: null,
          showSignUp: false,
          acceptedTerms: false,
          fieldErrors: {
            phone: null,
            email: null,
            otp: null
          }
        });
      },

      setPhoneNumber: (phoneNumber) => {
        set({ 
          phoneNumber,
          fieldErrors: { ...get().fieldErrors, phone: null }
        });
      },

      setEmail: (email) => {
        set({ 
          email,
          fieldErrors: { ...get().fieldErrors, email: null }
        });
      },

      setOTP: (otp) => {
        set({ 
          otp,
          fieldErrors: { ...get().fieldErrors, otp: null }
        });
      },

      setFirstName: (firstName) => {
        set({ firstName });
      },

      setLastName: (lastName) => {
        set({ lastName });
      },

      setReferralCode: (referralCode) => {
        set({ referralCode });
      },

      setAcceptedTerms: (accepted) => {
        set({ acceptedTerms: accepted });
      },

      setFieldError: (field, error) => {
        const fieldErrors = { ...get().fieldErrors };
        fieldErrors[field] = error;
        set({ fieldErrors });
      },

      clearFieldErrors: () => {
        set({
          fieldErrors: {
            phone: null,
            email: null,
            otp: null
          }
        });
      },

      // Auth Flow Actions
      sendOTP: async (type) => {
        set({ sendingOtp: true, error: null });
        try {
          const { phoneNumber, email, authMode, acceptedTerms } = get();
          const identifier = type === 'phone' ? phoneNumber : email;
          
          // For signup mode, include acceptedTerms
          const additionalData = authMode === 'signup' ? { acceptedTerms } : {};
          
          let response;
          if (type === 'phone') {
            response = await authService.sendPhoneOTP(identifier, additionalData);
          } else {
            response = await authService.sendEmailOTP(identifier, additionalData);
          }
          
          // Store OTP ID for verification if provided
          const otpId = response.data?.otpId;
          
          set({ 
            sendingOtp: false,
            authStep: 'otp',
            otpId // Store for verification
          });
        } catch (error) {
          // Handle account not found error specially
          if (error.requiresSignUp) {
            set({ 
              sendingOtp: false,
              error: error.message || `No account found. Please sign up first.`,
              showSignUp: true // Flag to show sign up option
            });
          } else {
            set({ 
              sendingOtp: false,
              error: error.message || `Failed to send OTP to ${type}`
            });
          }
        }
      },
verifyOTP: async () => {
  set({ verifyingOtp: true, error: null });

  try {
    const { otp, activeTab, phoneNumber, email, otpId } = get();
    const identifier = activeTab === 'phone' ? phoneNumber : email;

    const response = await authService.verifyOTP(identifier, otp, activeTab, otpId);


    const topLevelStatus = response.status;
    const message = response.message;
    const data = response.data;

    if (topLevelStatus === 'success' && data) {
      const {
        token,
        userId,
        emailVerified,
        phoneVerified,
        detailsVerified,
        status,
        phone,
        idvStatus
      } = data;

      // Map the API response to user object
      const user = {
        id: userId,
        emailVerified,
        phoneVerified,
        detailsVerified,
        status,
        phone: phone || phoneNumber,
        email: email,
        idvStatus
      };

      Cookies.set('userToken', token, { expires: 2 });


      console.log('User successfully verified:', user);

      if (user.status === 'unverified') {
        // ✅ Show the other details form for unverified users


        set({
          verifyingOtp: false,
          isAuthenticated: false,
          token,
          user,
          authStep: 'otherDetails',  // 👈 this opens the Other Details form

          error: null,
        });
        return;
      }

      // ✅ Fully verified users — reset everything and log them in
      set({
        verifyingOtp: false,
        isAuthenticated: true,
        token,
        user,
        authPopupOpen: false,
        authStep: 'input',
        authMode: 'login',
        phoneNumber: '',
        email: '',
        firstName: '',
        lastName: '',
        referralCode: '',
        otp: '',
        otpId: null,
        acceptedTerms: false,
        error: null,
        fieldErrors: {
          phone: null,
          email: null,
          otp: null,
        },
      });

      // Optionally fetch dashboard stats
      setTimeout(() => {

        get().fetchDashboardStats?.();
      }, 100);

    } else {
      throw new Error(message || 'Verification failed');
    }

  } catch (error) {
    set({
      verifyingOtp: false,
      error: error.message || 'Failed to verify OTP',
    });
  }
},





      resendOTP: async () => {
        const { activeTab } = get();
        await get().sendOTP(activeTab);
      },

      // Utility Actions
      setLoading: (loading) => {
        set({ loading });
      },

      setError: (error) => {
        set({ error });
      },

      clearError: () => {
        set({ error: null });
      },

      // Session Initialization
      initializeAuth: () => {
        try {
          // Check for existing token in cookies
          const existingToken = Cookies.get('userToken');
          
          if (existingToken) {
            set({
              token: existingToken,
              isAuthenticated: true,
              loading: false
            });
            
            // Fetch dashboard stats for existing authenticated users
            setTimeout(() => {
              get().fetchDashboardStats();
            }, 200); // Small delay to ensure state is updated
            
            console.log('Auth initialized with existing token');
          } else {
            set({
              isAuthenticated: false,
              token: null,
              user: null,
              loading: false
            });
          }
        } catch (error) {
          console.error('Auth initialization failed:', error);
          set({
            isAuthenticated: false,
            token: null,
            user: null,
            loading: false,
            error: 'Failed to initialize authentication'
          });
        }
      },

      // Helper method to check if user is authenticated
      checkAuth: () => {
        const { token, isAuthenticated } = get();
        return token && isAuthenticated;
      },

      // Helper method to get auth headers for API calls
      getAuthHeaders: () => {
        const { token } = get();
        return token ? { Authorization: `Bearer ${token}` } : {};
      },

      // Method to handle login response from API
      handleLoginResponse: (response) => {
        if (response.status === 'success' && response.data) {
          const { token, userId, name, email, phone, emailVerified, phoneVerified, status } = response.data;
          
          // Store token in cookies
          Cookies.set('userToken', token, { expires: 2 });
          
          // Create user object from response data
          const user = {
            id: userId,
            name,
            email,
            phone,
            emailVerified,
            phoneVerified,
            status
          };
          
          set({ 
            isAuthenticated: true,
            token,
            user,
            authPopupOpen: false,
            authStep: 'input',
            authMode: 'login',
            phoneNumber: '',
            email: '',
            otp: '',
            otpId: null,
            acceptedTerms: false,
            loading: false,
            sendingOtp: false,
            verifyingOtp: false,
            error: null,
            fieldErrors: {
              phone: null,
              email: null,
              otp: null
            }
          });

          console.log('User successfully logged in:', user);
          return { success: true, user };
        } else {
          const errorMessage = response.message || 'Login failed';
          set({ 
            error: errorMessage,
            loading: false,
            sendingOtp: false,
            verifyingOtp: false
          });
          return { success: false, error: errorMessage };
        }
      },

      // Dashboard Stats Actions
      fetchDashboardStats: async () => {
        const { token } = get();
        
        if (!token) {
          set({ statsError: 'No authentication token available' });
          return;
        }

        set({ fetchingStats: true, statsError: null });
        
        try {
          const response = await dashboardService.fetchStats(token);
          
          if (response.status === 'success' && response.data) {
            set({ 
              dashboardStats: response.data,
              fetchingStats: false,
              statsError: null
            });
          } else {
            throw new Error(response.message || 'Failed to fetch dashboard stats');
          }
        } catch (error) {
          console.error('Error fetching dashboard stats:', error);
          set({ 
            fetchingStats: false,
            statsError: error.message || 'Failed to fetch dashboard statistics'
          });
        }
      },

      setDashboardStats: (stats) => {
        set({ 
          dashboardStats: stats,
          statsError: null
        });
      },

      clearStatsError: () => {
        set({ statsError: null });
      },

      refreshDashboardStats: async () => {
        // Just call fetchDashboardStats - same functionality
        return get().fetchDashboardStats();
      },

      // User Details Actions
      fetchUserDetails: async () => {
        const { token } = get();

        if (!token) {
          set({ userDetailsError: 'No authentication token available' });
          return;
        }

        set({ fetchingUserDetails: true, userDetailsError: null });

        try {
          const response = await api.get("/api/v1/dashboard/userdetails", {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          });

          if (response.status === 200 && response.data.user) {
            const userData = response.data.user;

            set({
              userDetails: userData,
              fetchingUserDetails: false,
              userDetailsError: null
            });

            // Also update the user object in the store with fresh data
            // Split name into firstName and lastName
            const fullName = userData.name || '';
            const nameParts = fullName.trim().split(' ');
            const firstName = nameParts[0] || '';
            const lastName = nameParts.slice(1).join(' ') || '';

            set({
              user: {
                ...get().user,
                name: userData.name,
                firstName,
                lastName,
                email: userData.email,
                phone: userData.phone,
                emailVerified: userData.email_verified,
                phoneVerified: userData.phone_verified,
                userType: userData.user_type,
                idvStatus: userData.idv_status,
              }
            });
          } else {
            throw new Error('Failed to fetch user details');
          }
        } catch (error) {
          console.error('Error fetching user details:', error);
          set({
            fetchingUserDetails: false,
            userDetailsError: error.message || 'Failed to fetch user details'
          });
        }
      },

      setUserDetails: (details) => {
        set({
          userDetails: details,
          userDetailsError: null
        });
      },

      clearUserDetailsError: () => {
        set({ userDetailsError: null });
      },

      refreshUserDetails: async () => {
        return get().fetchUserDetails();
      }
    }),
    {
      name: "auth2-storage", // localStorage key
      partialize: (state) => ({
        // Only persist essential data
        token: state.token,
        user: state.user,
        isAuthenticated: state.isAuthenticated,
        dashboardStats: state.dashboardStats,
        userDetails: state.userDetails
      }),
      // Don't persist UI states, loading states, or errors
      onRehydrateStorage: () => (state) => {
        // Initialize auth when hydrating from localStorage
        if (state) {
          state.initializeAuth();
        }
      }
    }
  )
);

// Export a custom hook for easier usage
export const useAuth = () => {
  const store = useAuth2Store();
  
  return {
    // Core state
    isAuthenticated: store.isAuthenticated,
    user: store.user,
    token: store.token,
    loading: store.loading,
    sendingOtp: store.sendingOtp,
    verifyingOtp: store.verifyingOtp,
    error: store.error,
    showSignUp: store.showSignUp,
    fieldErrors: store.fieldErrors,
    authPopupOpen: store.authPopupOpen,
    authPopupBlocking: store.authPopupBlocking,
    
    // Dashboard stats state
    dashboardStats: store.dashboardStats,
    fetchingStats: store.fetchingStats,
    statsError: store.statsError,

    // User details state
    userDetails: store.userDetails,
    fetchingUserDetails: store.fetchingUserDetails,
    userDetailsError: store.userDetailsError,
    
    // Auth form state
    activeTab: store.activeTab,
    authStep: store.authStep,
    authMode: store.authMode,
    phoneNumber: store.phoneNumber,
    email: store.email,
    firstName: store.firstName,
    lastName: store.lastName, 
    referralCode: store.referralCode,
    otp: store.otp,
    otpId: store.otpId,
    acceptedTerms: store.acceptedTerms,
    
    // Core actions
    login: store.login,
    logout: store.logout,
    setToken: store.setToken,
    setUser: store.setUser,
    openAuthPopup: store.openAuthPopup,
    closeAuthPopup: store.closeAuthPopup,
    setAuthPopupBlocking: store.setAuthPopupBlocking,
    clearError: store.clearError,
    initializeAuth: store.initializeAuth,
    
    // Auth form actions
    setActiveTab: store.setActiveTab,
    setAuthStep: store.setAuthStep,
    setAuthMode: store.setAuthMode,
    setPhoneNumber: store.setPhoneNumber,
    setEmail: store.setEmail,
    setFirstName: store.setFirstName,
    setLastName: store.setLastName,
    setReferralCode: store.setReferralCode,
    setOTP: store.setOTP,
    setAcceptedTerms: store.setAcceptedTerms,
    setFieldError: store.setFieldError,
    clearFieldErrors: store.clearFieldErrors,
    
    // Auth flow actions
    sendOTP: store.sendOTP,
    verifyOTP: store.verifyOTP,
    resendOTP: store.resendOTP,
    
    // Dashboard stats actions
    fetchDashboardStats: store.fetchDashboardStats,
    setDashboardStats: store.setDashboardStats,
    clearStatsError: store.clearStatsError,
    refreshDashboardStats: store.refreshDashboardStats,

    // User details actions
    fetchUserDetails: store.fetchUserDetails,
    setUserDetails: store.setUserDetails,
    clearUserDetailsError: store.clearUserDetailsError,
    refreshUserDetails: store.refreshUserDetails,
    
    // Helpers
    checkAuth: store.checkAuth,
    getAuthHeaders: store.getAuthHeaders,
    handleLoginResponse: store.handleLoginResponse
  };
};