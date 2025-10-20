'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/store/useAuth2Store';
import Cookies from 'js-cookie';
import api from '@/lib/axios';

/**
 * This component directly fetches the dashboard API and checks
 * ONLY if the user's status is 'unverified' to show the popup.
 * It does not check email or phone verification status.
 */
const UserVerificationCheck = () => {
  const { 
    openAuthPopup, 
    setAuthStep, 
    setPhoneNumber,
    setEmail,
    setUser ,
    setAuthPopupBlocking
  } = useAuth();
  
  const [apiChecked, setApiChecked] = useState(false);

  // Directly fetch the dashboard stats API and check verification status
  useEffect(() => {
    const checkVerificationStatus = async () => {
      // Only check once per page load
      if (apiChecked) return;
      
      try {
        // Get token
        const token = Cookies.get('userToken');
        if (!token) {
          console.log('No token available, skipping verification check');
          return;
        }
        
        console.log('Directly fetching dashboard stats API...');

        // Directly fetch the API
        const response = await api.get('/api/v1/dashboard/stats', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        // Parse response
        const data = response.data;
        console.log('API Response:', data);
        
        // Mark as checked to avoid re-checking
        setApiChecked(true);
        
        // Check if we have a successful response
        if (data.status !== 'success' || !data.data) {
          console.log('Invalid API response:', data);
          return;
        }
        
        // Get user info - using user_info as it appears in your API response
        const userInfo = data.data.user_info;
        
        if (!userInfo) {
          console.log('No user info found in response:', data);
          return;
        }
        
        console.log('User  info from API:', userInfo);
        
        // Check both status and detailsVerified flag
        const status = userInfo.status || 'unknown';
        const detailsVerified = userInfo.detailsVerified === true; // Convert to boolean
        const emailVerified = userInfo.emailVerified === true;
        const phoneVerified = userInfo.phoneVerified === true;
        
       
        // Show popup in two cases:
        // 1. If status is 'unverified'
        // 2. If status is 'verified' BUT detailsVerified is false (profile incomplete)
        const needsVerification = 
          status === 'unverified' || 
          (status === 'verified' && !detailsVerified);
        
        if (needsVerification) {
        
          // Store user info in the auth store for otherdetails-auth.js to use
          setUser ({
            ...userInfo,
            // Add a special flag to indicate if this is just for details completion
            // (both email and phone are verified, we only need name)
            isDetailsCompletion: status === 'verified' && !detailsVerified && 
                                 emailVerified && phoneVerified
          });
          
          // Pre-fill form data
          if (userInfo.phone) {
            const formattedPhone = userInfo.phone.startsWith('+') 
              ? userInfo.phone 
              : '+' + userInfo.phone;
            
            console.log('Setting phone:', formattedPhone);
            setPhoneNumber(formattedPhone);
          }
          
          if (userInfo.email) {
            console.log('Setting email:', userInfo.email);
            setEmail(userInfo.email);
          }
          
          // Show the popup - profile completion form
          setAuthStep('otherDetails');
          // Block closing when opened from verification check
          setAuthPopupBlocking(true);
          openAuthPopup();
        } else {
          console.log('User  is fully verified, no popup needed');
        }
      } catch (error) {
        console.error('Error checking verification status:', error);
      }
    };
    
    checkVerificationStatus();
  }, [apiChecked, openAuthPopup, setAuthStep, setEmail, setPhoneNumber, setUser , setAuthPopupBlocking]);

  // This is an invisible component, it doesn't render anything
  return null;
};

export default UserVerificationCheck;
