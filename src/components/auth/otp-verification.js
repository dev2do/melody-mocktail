'use client'

import React, { useState, useEffect } from 'react'
import { OTPInput } from "input-otp"
import { Button } from '@/components/ui/button'
import { useAuth } from '@/store/useAuth2Store'
import { validateOTP } from '@/lib/validations/auth'
import { ArrowLeft, RefreshCw } from 'lucide-react'

const OTPVerification = () => {
  const { 
    otp,
    activeTab,
    phoneNumber,
    email,
    verifyingOtp,
    sendingOtp,
    fieldErrors,
    setOTP,
    setFieldError,
    verifyOTP,
    resendOTP,
    setAuthStep
  } = useAuth()

  const [localError, setLocalError] = useState('')
  const [countdown, setCountdown] = useState(60)
  const [canResend, setCanResend] = useState(false)

  // Countdown timer for resend OTP
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000)
      return () => clearTimeout(timer)
    } else {
      setCanResend(true)
    }
  }, [countdown])

  const handleOTPChange = (value) => {
    setOTP(value)
    setLocalError('')
    
    // Clear any existing field error
    if (fieldErrors.otp) {
      setFieldError('otp', null)
    }

    // Auto-verify when OTP is complete
    if (value.length === 6) {
      handleVerifyOTP(value)
    }
  }

  const handleVerifyOTP = async (otpValue = otp) => {
    // Validate OTP before verifying
    const validation = validateOTP(otpValue)
    
    if (!validation.isValid) {
      setLocalError(validation.error)
      setFieldError('otp', validation.error)
      return
    }

    try {
      await verifyOTP()
    } catch (error) {
      console.error('Error verifying OTP:', error)
    }
  }

  const handleResendOTP = async () => {
    if (!canResend || sendingOtp) return
    
    try {
      setCountdown(60)
      setCanResend(false)
      setOTP('')
      await resendOTP()
    } catch (error) {
      console.error('Error resending OTP:', error)
    }
  }

  const handleBackToInput = () => {
    setAuthStep('input')
    setOTP('')
    setLocalError('')
  }

  const maskedIdentifier = activeTab === 'phone' 
    ? phoneNumber.replace(/(\+\d{1,3})(\d+)(\d{4})/, '$1****$3')
    : email.replace(/(.{2})(.*)(@.*)/, '$1****$3')

  const hasError = fieldErrors.otp || localError

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <h3 className="text-lg font-semibold text-gray-900">
          Enter Verification Code
        </h3>
        <p className="text-sm text-gray-600">
          We&apos;ve sent a 6-digit code to{' '}
          <span className="font-medium text-gray-900">{maskedIdentifier}</span>
        </p>
      </div>

      <div className="space-y-4">
        <div className="flex flex-col items-center space-y-2">
          <OTPInput 
            maxLength={6} 
            value={otp} 
            onChange={handleOTPChange}
            disabled={verifyingOtp}
            render={({ slots }) => (
              <div className="flex gap-2">
                {slots.map((slot, idx) => (
                  <div
                    key={idx}
                    className={`
                      w-12 h-12 text-lg font-semibold border-2 rounded-lg flex items-center justify-center
                      ${hasError 
                        ? 'border-red-500 focus-within:border-red-500 focus-within:ring-2 focus-within:ring-red-500/20' 
                        : 'border-gray-300 focus-within:border-[#EE436B] focus-within:ring-2 focus-within:ring-[#EE436B]/20'
                      }
                      ${verifyingOtp ? 'opacity-50 cursor-not-allowed' : ''}
                      ${slot.isActive ? 'ring-2 ring-[#EE436B]/20 border-[#EE436B]' : ''}
                    `}
                  >
                    {slot.char !== null && (
                      <div className="text-gray-900">{slot.char}</div>
                    )}
                    {slot.char === null && slot.placeholderChar !== null && (
                      <div className="text-gray-400">{slot.placeholderChar}</div>
                    )}
                    {slot.hasFakeCaret && (
                      <div className="animate-pulse bg-gray-900 w-px h-4" />
                    )}
                  </div>
                ))}
              </div>
            )}
          />
          
          {hasError && (
            <p className="text-red-600 text-sm text-center">
              {fieldErrors.otp || localError}
            </p>
          )}
        </div>

        <div className="flex flex-col space-y-3">
          <Button
            onClick={() => handleVerifyOTP()}
            disabled={otp.length !== 6 || verifyingOtp || hasError}
            className="w-full py-3 px-4 bg-[#EE436B] hover:bg-[#d63960] text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {verifyingOtp ? (
              <div className="flex items-center justify-center space-x-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                <span>Verifying...</span>
              </div>
            ) : (
              'Verify Code'
            )}
          </Button>

          <div className="flex items-center justify-center space-x-4 text-sm">
            <button
              onClick={handleBackToInput}
              disabled={verifyingOtp || sendingOtp}
              className="flex items-center space-x-1 text-gray-600 hover:text-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back</span>
            </button>
            
            <div className="w-px h-4 bg-gray-300"></div>
            
            <button
              onClick={handleResendOTP}
              disabled={!canResend || sendingOtp || verifyingOtp}
              className="flex items-center space-x-1 text-[#EE436B] hover:text-[#d63960] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <RefreshCw className={`h-4 w-4 ${sendingOtp ? 'animate-spin' : ''}`} />
              <span>
                {canResend 
                  ? (sendingOtp ? 'Sending...' : 'Resend Code')
                  : `Resend in ${countdown}s`
                }
              </span>
            </button>
          </div>
        </div>
      </div>

      <div className="text-xs text-gray-500 text-center">
        Didn&apos;t receive the code? Check your {activeTab === 'phone' ? 'messages' : 'email'} 
        {activeTab === 'email' && ' (including spam folder)'} or try resending.
      </div>
    </div>
  )
}

export default OTPVerification