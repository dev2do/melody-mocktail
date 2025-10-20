import { z } from 'zod';

// Phone number validation schema
export const phoneSchema = z.object({
  phoneNumber: z
    .string()
    .min(1, 'We need your phone number to complete this step.')
    .refine((value) => {
      // Remove all non-digit characters for validation
      const digitsOnly = value.replace(/\D/g, '');
      // Check if it has at least 7 digits (minimum for valid phone numbers)
      return digitsOnly.length >= 7;
    }, {
      message: 'Hmm, that doesn’t look like a valid phone number. Could you try again?'
    })
    .refine((value) => {
      // Remove all non-digit characters for validation
      const digitsOnly = value.replace(/\D/g, '');
      // Check if it doesn't exceed reasonable maximum (15 digits as per E.164 standard)
      return digitsOnly.length <= 15;
    }, {
      message: 'Phone number is too long'
    })
});

// Email validation schema
export const emailSchema = z.object({
  email: z
    .string()
    .min(1, 'We need your email address to complete this step.')
    .email('Hmm, that doesn’t look like a valid email address. Could you try again?')
    .max(254, 'Email address is too long') // RFC 5321 limit
    .refine((email) => {
      // Additional validation for common email patterns
      const commonDomains = /\.(com|org|net|gov|edu|mil|int|co|io)$/i;
      return commonDomains.test(email);
    }, {
      message: 'Please enter an email with a valid domain'
    })
});

// OTP validation schema
export const otpSchema = z.object({
  otp: z
    .string()
    .min(1, 'OTP is required')
    .length(6, 'OTP must be 6 digits')
    .regex(/^\d{6}$/, 'OTP must contain only numbers')
});

// Combined auth schema for form validation
export const authSchema = z.object({
  phoneNumber: z.string().optional(),
  email: z.string().optional(),
  otp: z.string().optional()
}).refine((data) => {
  // At least one of phoneNumber or email should be provided (depending on the active tab)
  return data.phoneNumber || data.email;
}, {
  message: 'Phone number or We need your email address to complete this step.'
});

// Validation functions for individual fields
export const validatePhoneNumber = (phoneNumber) => {
  try {
    phoneSchema.parse({ phoneNumber });
    return { isValid: true, error: null };
  } catch (error) {
    return { 
      isValid: false, 
      error: error.errors[0]?.message || 'Invalid phone number' 
    };
  }
};

export const validateEmail = (email) => {
  try {
    emailSchema.parse({ email });
    return { isValid: true, error: null };
  } catch (error) {
    return { 
      isValid: false, 
      error: error.errors[0]?.message || 'Invalid email address' 
    };
  }
};

export const validateOTP = (otp) => {
  try {
    otpSchema.parse({ otp });
    return { isValid: true, error: null };
  } catch (error) {
    return { 
      isValid: false, 
      error: error.errors[0]?.message || 'Invalid OTP' 
    };
  }
};

// Helper function to format phone number for display
export const formatPhoneNumber = (phoneNumber) => {
  if (!phoneNumber) return '';
  
  // Remove all non-digit characters
  const digitsOnly = phoneNumber.replace(/\D/g, '');
  
  // For US numbers, format as (XXX) XXX-XXXX
  if (digitsOnly.length === 10) {
    return `(${digitsOnly.slice(0, 3)}) ${digitsOnly.slice(3, 6)}-${digitsOnly.slice(6)}`;
  }
  
  // For other lengths, just return the digits with country code format
  if (digitsOnly.length > 10) {
    return `+${digitsOnly}`;
  }
  
  return phoneNumber;
};

// Helper function to clean phone number for API calls
export const cleanPhoneNumber = (phoneNumber) => {
  if (!phoneNumber) return '';
  
  // Remove all non-digit characters except the + sign at the beginning
  let cleaned = phoneNumber.replace(/[^\d+]/g, '');
  
  // If it starts with +, keep it, otherwise remove any + signs in the middle
  if (cleaned.startsWith('+')) {
    cleaned = '+' + cleaned.slice(1).replace(/\+/g, '');
  } else {
    cleaned = cleaned.replace(/\+/g, '');
  }
  
  return cleaned;
};