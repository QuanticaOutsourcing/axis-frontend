"use client"

import { useState, useCallback, useRef, useEffect } from 'react'
import { APIClient } from 'corebridge'

interface UseOtpOptions {
  onVerified?: () => void
  onError?: (error: string) => void
  cooldownSeconds?: number
}

interface OtpState {
  isSending: boolean
  isVerifying: boolean
  isVerified: boolean
  canResend: boolean
  resendTimer: number
  error: string | null
}

interface UseOtpReturn extends OtpState {
  sendOtp: (phoneNumber: string) => Promise<boolean>
  verifyOtp: (phoneNumber: string, code: string) => Promise<boolean>
  resetError: () => void
  resetState: () => void
}

export function useOtp(options: UseOtpOptions = {}): UseOtpReturn {
  const { onVerified, onError, cooldownSeconds = 60 } = options

  const [state, setState] = useState<OtpState>({
    isSending: false,
    isVerifying: false,
    isVerified: false,
    canResend: true,
    resendTimer: 0,
    error: null,
  })

  const timerRef = useRef<NodeJS.Timeout | null>(null)

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current)
      }
    }
  }, [])

  // Start cooldown timer
  const startCooldown = useCallback(() => {
    setState(prev => ({
      ...prev,
      canResend: false,
      resendTimer: cooldownSeconds,
    }))

    if (timerRef.current) {
      clearInterval(timerRef.current)
    }

    timerRef.current = setInterval(() => {
      setState(prev => {
        if (prev.resendTimer <= 1) {
          if (timerRef.current) {
            clearInterval(timerRef.current)
            timerRef.current = null
          }
          return {
            ...prev,
            canResend: true,
            resendTimer: 0,
          }
        }
        return {
          ...prev,
          resendTimer: prev.resendTimer - 1,
        }
      })
    }, 1000)
  }, [cooldownSeconds])

  // Send OTP to phone number
  const sendOtp = useCallback(async (phoneNumber: string): Promise<boolean> => {
    if (!phoneNumber) {
      setState(prev => ({ ...prev, error: 'Phone number is required' }))
      return false
    }

    setState(prev => ({ ...prev, isSending: true, error: null }))

    try {
      console.log('[OTP] Sending OTP to:', phoneNumber)

      const response = await APIClient.request<{
        success?: boolean
        already_verified?: boolean
        message?: string
      }>('/api/v1/otp', {
        method: 'POST',
        requiresAuth: true,
        body: { phone_number: phoneNumber },
      })

      console.log('[OTP] Send response:', response)

      // If already verified, mark as verified
      if (response?.already_verified) {
        console.log('[OTP] Phone already verified')
        setState(prev => ({
          ...prev,
          isSending: false,
          isVerified: true,
        }))
        onVerified?.()
        return true
      }

      // Start cooldown timer
      startCooldown()

      setState(prev => ({ ...prev, isSending: false }))
      return true
    } catch (error: any) {
      console.error('[OTP] Send error:', error)
      const errorMessage = error.message || 'Failed to send OTP'
      setState(prev => ({
        ...prev,
        isSending: false,
        error: errorMessage,
      }))
      onError?.(errorMessage)
      return false
    }
  }, [startCooldown, onVerified, onError])

  // Verify OTP code
  const verifyOtp = useCallback(async (phoneNumber: string, code: string): Promise<boolean> => {
    if (!phoneNumber || !code) {
      setState(prev => ({ ...prev, error: 'Phone number and code are required' }))
      return false
    }

    if (code.length !== 6) {
      setState(prev => ({ ...prev, error: 'OTP code must be 6 digits' }))
      return false
    }

    setState(prev => ({ ...prev, isVerifying: true, error: null }))

    try {
      console.log('[OTP] Verifying code for:', phoneNumber)

      const response = await APIClient.request<{
        success?: boolean
        message?: string
      }>('/api/v1/otp/verify', {
        method: 'POST',
        requiresAuth: true,
        body: {
          phone_number: phoneNumber,
          code: code,
        },
      })

      console.log('[OTP] Verify response:', response)

      if (response?.success) {
        setState(prev => ({
          ...prev,
          isVerifying: false,
          isVerified: true,
          error: null,
        }))
        onVerified?.()
        return true
      } else {
        const errorMessage = response?.message || 'Invalid OTP code'
        setState(prev => ({
          ...prev,
          isVerifying: false,
          error: errorMessage,
        }))
        onError?.(errorMessage)
        return false
      }
    } catch (error: any) {
      console.error('[OTP] Verify error:', error)
      const errorMessage = error.message || 'Failed to verify OTP'
      setState(prev => ({
        ...prev,
        isVerifying: false,
        error: errorMessage,
      }))
      onError?.(errorMessage)
      return false
    }
  }, [onVerified, onError])

  // Reset error
  const resetError = useCallback(() => {
    setState(prev => ({ ...prev, error: null }))
  }, [])

  // Reset all state
  const resetState = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
    setState({
      isSending: false,
      isVerifying: false,
      isVerified: false,
      canResend: true,
      resendTimer: 0,
      error: null,
    })
  }, [])

  return {
    ...state,
    sendOtp,
    verifyOtp,
    resetError,
    resetState,
  }
}

export default useOtp
