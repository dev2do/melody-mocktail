'use client'

import React, { useState, useEffect } from 'react'
import PhoneInput from 'react-phone-input-2'
import 'react-phone-input-2/lib/style.css'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/store/useAuth2Store'
import { validatePhoneNumber } from '@/lib/validations/auth'

const PhoneAuthTab = () => {
  const { 
    phoneNumber, 
    sendingOtp, 
    fieldErrors,
    authMode,
    acceptedTerms,
    setPhoneNumber, 
    setFieldError,
    setAcceptedTerms,
    sendOTP 
  } = useAuth()

  const [localError, setLocalError] = useState('')
  const [termsError, setTermsError] = useState('')

  // Clear terms error when auth mode changes
  useEffect(() => {
    setTermsError('')
  }, [authMode])

  const handlePhoneChange = (value) => {
    // react-phone-input-2 returns the full number with country code
    const formattedNumber = '+' + value
    setPhoneNumber(formattedNumber)
    setLocalError('')
    setTermsError('')
    
    // Clear any existing field error
    if (fieldErrors.phone) {
      setFieldError('phone', null)
    }
  }

  const handleSendOTP = async () => {
    // Validate phone number before sending
    const validation = validatePhoneNumber(phoneNumber)
    
    if (!validation.isValid) {
      setLocalError(validation.error)
      setFieldError('phone', validation.error)
      return
    }

    // For signup mode, validate terms acceptance
    if (authMode === 'signup' && !acceptedTerms) {
      setTermsError('You need to accept the Terms and Conditions before you can continue. Please review and agree to proceed')
      return
    }

    try {
      await sendOTP('phone')
    } catch (error) {
      console.error('Error sending phone OTP:', error)
    }
  }

  const hasError = fieldErrors.phone || localError

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <label htmlFor="phone" className="text-sm font-medium text-gray-700">
          Phone Number
        </label>
        
        <div className="relative">
          <PhoneInput
            country={'us'}
            value={phoneNumber.replace('+', '')} // Remove + for the input
            onChange={handlePhoneChange}
            inputProps={{
              name: 'phone',
              required: true,
              className: `
                w-full h-10 px-12 py-2 text-base border rounded-md 
                transition-colors outline-none
                ${hasError 
                  ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20 focus:ring-[3px]' 
                  : 'border-gray-300 focus:border-[#EE436B] focus:ring-[#EE436B]/20 focus:ring-[3px]'
                }
                disabled:opacity-50 disabled:cursor-not-allowed
              `,
              disabled: sendingOtp
            }}
            buttonClass={`
              border-gray-300 bg-gray-50 hover:bg-gray-100 
              ${hasError ? '!border-red-500' : ''}
              ${sendingOtp ? 'opacity-50 cursor-not-allowed' : ''}
            `}
            containerClass="w-full"
            dropdownClass="z-50"
            searchClass="px-3 py-2 border-b border-gray-200"
            enableAreaCodes={true}
            enableSearch={true}
            disableSearchIcon={false}
            searchPlaceholder="Search countries..."
            specialLabel=""
            placeholder="Enter phone number"
          />
        </div>
        
        {hasError && (
          <p className="text-red-600 text-sm mt-1">
            {fieldErrors.phone || localError}
          </p>
        )}
      </div>

      {authMode === 'signup' && (
        <div className="space-y-2">
          <div className="flex items-center space-x-3">
            <input
              type="checkbox"
              id="terms-phone"
              checked={acceptedTerms}
              onChange={(e) => {
                setAcceptedTerms(e.target.checked)
                setTermsError('')
              }}
              className="h-4 w-4 text-[#EE436B] border-gray-300 rounded focus:ring-[#EE436B]/20 focus:ring-[3px]"
            />
            <label htmlFor="terms-phone" className="text-sm text-gray-700 leading-normal">
              I accept the{' '}
              <a 
             href="/termsandconditions" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-[#EE436B] hover:text-[#d63960] underline"
              >
                Terms and Conditions
              </a>
            </label>
          </div>
          {termsError && (
            <p className="text-red-600 text-sm ml-7">
              {termsError}
            </p>
          )}
        </div>
      )}

      <Button
        onClick={handleSendOTP}
        className="w-full py-3 px-4 bg-[#EE436B] hover:bg-[#d63960] text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {sendingOtp ? (
          <div className="flex items-center justify-center space-x-2">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
            <span>Sending OTP...</span>
          </div>
        ) : (
          authMode === 'login' ? 'Send OTP' : 'Create Account'
        )}
      </Button>

      <div className="text-xs text-gray-500 text-center">
        {authMode === 'login' 
          ? "We'll send you a verification code via SMS to confirm your phone number."
          : "We'll send you a verification code via SMS to verify your phone number and create your account."
        }
      </div>
    </div>
  )
}

export default PhoneAuthTab