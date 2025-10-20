import api from '@/lib/axios';
import { cleanPhoneNumber } from '@/lib/validations/auth';

// Auth service endpoints
const AUTH_ENDPOINTS = {
  SEND_OTP: '/api/v1/auth/send-otp',
  VERIFY_OTP: '/api/v1/auth/verify-otp',
  REFRESH_TOKEN: '/api/v1/auth/refresh-token',
  LOGOUT: '/api/v1/auth/logout'
};

export const authService = {
  /**
   * Send OTP to phone number
   * @param {string} phoneNumber - Phone number with country code
   * @param {Object} additionalData - Additional data (e.g., acceptedTerms for signup)
   * @returns {Promise<Object>} API response
   */
  async sendPhoneOTP(phoneNumber, additionalData = {}) {
    try {
      const cleanedPhone = cleanPhoneNumber(phoneNumber);
      
      if (!cleanedPhone) {
        throw new Error('Invalid phone number provided');
      }

      const response = await api.post(AUTH_ENDPOINTS.SEND_OTP, {
        phone: cleanedPhone,
        ...additionalData
      });

      // Validate response structure
      if (!response.data) {
        throw new Error('Invalid response: missing data');
      }

      // Handle successful response
      if (response.data.status === 'success') {
        return {
          ...response.data,
          data: {
            ...response.data.data,
            message: response.data.message || 'OTP sent successfully to your phone',
            expiresIn: response.data.data?.expiresIn || 300, // 5 minutes default
            otpId: response.data.data?.otpId
          }
        };
      }

      // Handle unsuccessful response
      throw new Error(response.data.message || 'Failed to send OTP to phone');
      
    } catch (error) {
      console.error('Error sending phone OTP:', error);
      
      // Handle different error types
      if (error.response?.status === 429) {
        throw new Error('Too many OTP requests. Please wait before trying again.');
      }
      
      if (error.response?.status === 400 || error.response?.status === 404) {
        const errorMessage = error.response.data?.message;
        if (errorMessage?.includes('No account found') || errorMessage?.includes('Please sign up')) {
          // Create a specific error type for account not found
          const signUpError = new Error(errorMessage);
          signUpError.type = 'ACCOUNT_NOT_FOUND';
          signUpError.requiresSignUp = true;
          throw signUpError;
        }
        throw new Error(errorMessage || 'Invalid phone number format');
      }
      
      throw new Error(error.message || 'Failed to send OTP to phone number');
    }
  },

  /**
   * Send OTP to email address
   * @param {string} email - Email address
   * @param {Object} additionalData - Additional data (e.g., acceptedTerms for signup)
   * @returns {Promise<Object>} API response
   */
  async sendEmailOTP(email, additionalData = {}) {
    try {
      if (!email || !email.includes('@')) {
        throw new Error('Invalid email address provided');
      }

      const response = await api.post(AUTH_ENDPOINTS.SEND_OTP, {
        email: email.toLowerCase().trim(),
        ...additionalData
      });

      // Validate response structure
      if (!response.data) {
        throw new Error('Invalid response: missing data');
      }

      // Handle successful response
      if (response.data.status === 'success') {
        return {
          ...response.data,
          data: {
            ...response.data.data,
            message: response.data.message || 'OTP sent successfully to your email',
            expiresIn: response.data.data?.expiresIn || 300, // 5 minutes default
            otpId: response.data.data?.otpId
          }
        };
      }

      // Handle unsuccessful response
      throw new Error(response.data.message || 'Failed to send OTP to email');
      
    } catch (error) {
      console.error('Error sending email OTP:', error);
      
      // Handle different error types
      if (error.response?.status === 429) {
        throw new Error('Too many OTP requests. Please wait before trying again.');
      }
      
      if (error.response?.status === 400 || error.response?.status === 404) {
        const errorMessage = error.response.data?.message;
        if (errorMessage?.includes('No account found') || errorMessage?.includes('Please sign up')) {
          // Create a specific error type for account not found
          const signUpError = new Error(errorMessage);
          signUpError.type = 'ACCOUNT_NOT_FOUND';
          signUpError.requiresSignUp = true;
          throw signUpError;
        }
        throw new Error(errorMessage || 'Invalid email address format');
      }
      
      throw new Error(error.message || 'Failed to send OTP to email address');
    }
  },

  /**
   * Verify OTP and authenticate user
   * @param {string} identifier - Phone number or email
   * @param {string} otp - 6-digit OTP
   * @param {string} type - 'phone' or 'email'
   * @param {string} otpId - OTP session ID (if provided by send OTP response)
   * @returns {Promise<Object>} Authentication response with token and user data
   */
  async verifyOTP(identifier, otp, type, otpId = null) {
    try {
      if (!identifier || !otp || !type) {
        throw new Error('Missing required parameters for OTP verification');
      }

      if (!/^\d{6}$/.test(otp)) {
        throw new Error('OTP must be a 6-digit number');
      }

      const requestData = { otp };

      // Add the correct field based on type
      if (type === 'phone') {
        requestData.phone = cleanPhoneNumber(identifier);
      } else {
        requestData.email = identifier.toLowerCase().trim();
      }

      // Include otpId if provided
      if (otpId) {
        requestData.otpId = otpId;
      }

      const response = await api.post(AUTH_ENDPOINTS.VERIFY_OTP, requestData);

      // Validate response structure
      if (!response.data) {
        throw new Error('Invalid response: missing data');
      }

      // Handle successful verification
      if (response.data.status === 'success' && response.data.data) {
        const userData = response.data.data;
        const { token, userId, name, email, phone, emailVerified, phoneVerified, status } = userData;
        
        return {
          ...response.data,
          data: {
            token,
            refreshToken: null, // Add if available in response
            user: {
              id: userId,
              phone: phone || null,
              email: email || null,
              name: name || null,
              verified: emailVerified && phoneVerified,
              emailVerified,
              phoneVerified,
              status,
              idvStatus: true || null, // Add if available in response
              createdAt: null, // Add if available in response
              updatedAt: null, // Add if available in response
            },
            message: response.data.message || 'Successfully authenticated'
          }
        };
      }

      // Handle unsuccessful verification
      throw new Error(response.data.message || 'Invalid or expired OTP');
      
    } catch (error) {
      console.error('Error verifying OTP:', error);
      
      // Handle different error types
      if (error.response?.status === 400) {
        const errorMessage = error.response.data?.message;
        if (errorMessage?.includes('expired')) {
          throw new Error('OTP has expired. Please request a new one.');
        }
        if (errorMessage?.includes('invalid')) {
          throw new Error('Invalid OTP. Please check and try again.');
        }
        throw new Error(errorMessage || 'Invalid OTP verification request');
      }
      
      if (error.response?.status === 429) {
        throw new Error('Too many verification attempts. Please wait before trying again.');
      }
      
      throw new Error(error.message || 'Failed to verify OTP');
    }
  },

  /**
   * Refresh authentication token
   * @param {string} refreshToken - Refresh token
   * @returns {Promise<Object>} New token response
   */
  async refreshToken(refreshToken) {
    try {
      if (!refreshToken) {
        throw new Error('Refresh token is required');
      }

      const response = await api.post(AUTH_ENDPOINTS.REFRESH_TOKEN, {
        refreshToken
      });

      if (response.data.status === 'success' && response.data.data) {
        return response.data;
      }

      throw new Error(response.data.message || 'Failed to refresh token');
      
    } catch (error) {
      console.error('Error refreshing token:', error);
      throw new Error(error.message || 'Failed to refresh authentication token');
    }
  },

  /**
   * Logout user and invalidate tokens
   * @param {string} token - Access token
   * @returns {Promise<Object>} Logout response
   */
  async logout(token) {
    try {
      const response = await api.post(AUTH_ENDPOINTS.LOGOUT, {}, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      return response.data;
      
    } catch (error) {
      console.error('Error during logout:', error);
      // Don't throw error on logout failure, just log it
      return { status: 'success', message: 'Logged out locally' };
    }
  },

  /**
   * Validate if a phone number is properly formatted
   * @param {string} phoneNumber - Phone number to validate
   * @returns {boolean} True if valid format
   */
  isValidPhoneFormat(phoneNumber) {
    const cleaned = cleanPhoneNumber(phoneNumber);
    return /^\+?\d{7,15}$/.test(cleaned);
  },

  /**
   * Validate if an email is properly formatted
   * @param {string} email - Email to validate
   * @returns {boolean} True if valid format
   */
  isValidEmailFormat(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }
};

export default authService;