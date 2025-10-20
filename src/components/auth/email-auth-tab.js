'use client'

import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useAuth } from '@/store/useAuth2Store'
import { validateEmail } from '@/lib/validations/auth'
import { Mail } from 'lucide-react'

const EmailAuthTab = () => {
  const { 
    email, 
    sendingOtp, 
    fieldErrors,
    authMode,
    acceptedTerms,
    setEmail, 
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

  const handleEmailChange = (e) => {
    const value = e.target.value
    setEmail(value)
    setLocalError('')
    setTermsError('')
    
    // Clear any existing field error
    if (fieldErrors.email) {
      setFieldError('email', null)
    }
  }

  const handleSendOTP = async () => {
    // Validate email before sending
    const validation = validateEmail(email)
    
    if (!validation.isValid) {
      setLocalError(validation.error)
      setFieldError('email', validation.error)
      return
    }

    // For signup mode, validate terms acceptance
    if (authMode === 'signup' && !acceptedTerms) {
      setTermsError('You need to accept the Terms and Conditions before you can continue. Please review and agree to proceed')
      return
    }

    try {
      await sendOTP('email')
    } catch (error) {
      console.error('Error sending email OTP:', error)
    }
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !sendingOtp) {
      handleSendOTP()
    }
  }

  const hasError = fieldErrors.email || localError

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <label htmlFor="email" className="text-sm font-medium text-gray-700">
          Email Address
        </label>
        
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Mail className={`h-4 w-4 ${hasError ? 'text-red-400' : 'text-gray-400'}`} />
          </div>
          
          <Input
            id="email"
            name="email"
            type="email"
            value={email}
            onChange={handleEmailChange}
            onKeyPress={handleKeyPress}
            placeholder="Enter your email address"
            disabled={sendingOtp}
            className={`
              pl-10 h-10 text-base
              ${hasError 
                ? 'border-red-500 focus-visible:border-red-500 focus-visible:ring-red-500/20' 
                : 'border-gray-300 focus-visible:border-[#EE436B] focus-visible:ring-[#EE436B]/20'
              }
              disabled:opacity-50 disabled:cursor-not-allowed
            `}
            autoComplete="email"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck="false"
          />
        </div>
        
        {hasError && (
          <p className="text-red-600 text-sm mt-1">
            {fieldErrors.email || localError}
          </p>
        )}
      </div>

      {authMode === 'signup' && (
        <div className="space-y-2">
          <div className="flex items-center space-x-3">
            <input
              type="checkbox"
              id="terms-email"
              checked={acceptedTerms}
              onChange={(e) => {
                setAcceptedTerms(e.target.checked)
                setTermsError('')
              }}
              className="h-4 w-4 text-[#EE436B] border-gray-300 rounded focus:ring-[#EE436B]/20 focus:ring-[3px]"
            />
            <label htmlFor="terms-email" className="text-sm text-gray-700 leading-normal">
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
        disabled={sendingOtp}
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
          ? "We'll send you a verification code via email to confirm your email address."
          : "We'll send you a verification code via email to verify your email address and create your account."
        }
      </div>
    </div>
  )
}

export default EmailAuthTab