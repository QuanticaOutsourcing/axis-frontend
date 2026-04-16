"use client"

import { useCallback, useEffect, useRef, useState } from 'react'
import { APIClient, ProfileApi } from 'corebridge'

interface UseSumsubKycOptions {
  onComplete?: () => void
  onError?: (error: any) => void
  onMessage?: (type: string, payload: any) => void
  onStatusChange?: (status: SumsubStatus) => void
}

export type SumsubStatus = 'init' | 'pending' | 'completed' | 'onHold' | 'rejected' | 'retry'

export interface SumsubState {
  isLoading: boolean
  isReady: boolean
  error: string | null
  status: SumsubStatus | null
  reviewAnswer: 'GREEN' | 'RED' | null
}

export interface UseSumsubKycReturn {
  containerRef: React.RefObject<HTMLDivElement>
  initSdk: () => Promise<void>
  destroySdk: () => void
  isLoading: boolean
  isReady: boolean
  error: string | null
  status: SumsubStatus | null
  reviewAnswer: 'GREEN' | 'RED' | null
}

export const useSumsubKyc = (options: UseSumsubKycOptions = {}): UseSumsubKycReturn => {
  const [state, setState] = useState<SumsubState>({
    isLoading: false,
    isReady: false,
    error: null,
    status: null,
    reviewAnswer: null,
  })

  const sdkRef = useRef<any>(null)
  const containerRef = useRef<HTMLDivElement>(null!)
  const pollingRef = useRef<NodeJS.Timeout | null>(null)
  const initializingRef = useRef(false) // Prevent concurrent initializations

  // Function to get access token from backend
  const getAccessToken = useCallback(async (): Promise<string> => {
    try {
      console.log('[SumsubKYC] Requesting access token from backend...')
      
      const response = await APIClient.request<{ 
        id?: string
        status?: string | null
        accessToken: string
        userId?: string 
      }>('/api/v1/identity/sumsub', {
        method: 'POST',
        requiresAuth: true,
      })

      if (!response?.accessToken) {
        throw new Error('No accessToken received from backend')
      }

      console.log('[SumsubKYC] Access token received successfully')
      return response.accessToken
    } catch (error: any) {
      console.error('[SumsubKYC] Failed to get access token:', error)
      throw new Error(error.message || 'Failed to get Sumsub access token')
    }
  }, [])

  // Start polling for verification status
  const startVerificationPolling = useCallback(() => {
    console.log('[SumsubKYC] Starting verification status polling...')
    
    // Clear any existing polling
    if (pollingRef.current) {
      clearInterval(pollingRef.current)
    }

    pollingRef.current = setInterval(async () => {
      try {
        const verificationData = await ProfileApi.getMyVerification()
        console.log('[SumsubKYC] Polling verification status:', verificationData)
        
        if (verificationData?.kyc === true) {
          console.log('[SumsubKYC] KYC verification confirmed!')
          setState(prev => ({ 
            ...prev, 
            status: 'completed',
            reviewAnswer: 'GREEN' 
          }))
          options.onStatusChange?.('completed')
          options.onComplete?.()
          
          // Stop polling
          if (pollingRef.current) {
            clearInterval(pollingRef.current)
            pollingRef.current = null
          }
        }
      } catch (error) {
        console.error('[SumsubKYC] Polling error:', error)
      }
    }, 3000) // Poll every 3 seconds

    // Auto-stop polling after 10 minutes
    setTimeout(() => {
      if (pollingRef.current) {
        console.log('[SumsubKYC] Polling timeout reached (10 minutes)')
        clearInterval(pollingRef.current)
        pollingRef.current = null
      }
    }, 10 * 60 * 1000)
  }, [options])

  // Initialize SDK
  const initSdk = useCallback(async () => {
    // Prevent multiple concurrent initializations
    if (initializingRef.current) {
      console.log('[SumsubKYC] Already initializing, skipping...')
      return
    }
    
    // Prevent re-initialization if already ready
    if (sdkRef.current) {
      console.log('[SumsubKYC] SDK already initialized, skipping...')
      return
    }
    
    if (!containerRef.current) {
      console.error('[SumsubKYC] Container ref not available')
      return
    }

    initializingRef.current = true
    setState(prev => ({ ...prev, isLoading: true, error: null }))

    try {
      // Dynamically import Sumsub SDK
      const snsWebSdk = (await import('@sumsub/websdk')).default

      const accessToken = await getAccessToken()

      console.log('[SumsubKYC] Initializing Sumsub SDK...')

      sdkRef.current = snsWebSdk
        .init(accessToken, () => getAccessToken()) // Token refresh callback
        .withConf({
          lang: 'en', // Language
          theme: 'dark', // 'light' | 'dark'
        })
        .withOptions({
          addViewportTag: false,
          adaptIframeHeight: true,
        })
        .on('idCheck.onStepCompleted', (payload: any) => {
          console.log('[SumsubKYC] Step completed:', payload)
        })
        .on('idCheck.onError', (error: any) => {
          console.error('[SumsubKYC] Error:', error)
          setState(prev => ({ ...prev, error: error.message || 'Verification error' }))
          options.onError?.(error)
        })
        .on('idCheck.applicantStatus', (payload: any) => {
          console.log('[SumsubKYC] Applicant status:', payload)
          
          const { reviewStatus, reviewResult } = payload
          let newStatus: SumsubStatus = 'init'
          let newReviewAnswer: 'GREEN' | 'RED' | null = null

          switch (reviewStatus) {
            case 'init':
              newStatus = 'init'
              break
            case 'pending':
              newStatus = 'pending'
              break
            case 'completed':
              newStatus = 'completed'
              if (reviewResult?.reviewAnswer === 'GREEN') {
                newReviewAnswer = 'GREEN'
                console.log('[SumsubKYC] Verification APPROVED')
                options.onComplete?.()
              } else if (reviewResult?.reviewAnswer === 'RED') {
                newReviewAnswer = 'RED'
                if (reviewResult?.reviewRejectType === 'RETRY') {
                  newStatus = 'retry'
                  console.log('[SumsubKYC] Verification requires RETRY')
                } else {
                  newStatus = 'rejected'
                  console.log('[SumsubKYC] Verification REJECTED')
                }
              }
              break
            case 'onHold':
              newStatus = 'onHold'
              break
          }

          setState(prev => ({
            ...prev,
            status: newStatus,
            reviewAnswer: newReviewAnswer,
          }))
          options.onStatusChange?.(newStatus)
        })
        .on('idCheck.onActionSubmitted', (payload: any) => {
          console.log('[SumsubKYC] Action submitted:', payload)
        })
        .on('idCheck.moduleResultPresented', (payload: any) => {
          console.log('[SumsubKYC] Module result:', payload)
        })
        .onMessage((type: string, payload: any) => {
          console.log('[SumsubKYC] Message:', type, payload)
          options.onMessage?.(type, payload)
        })
        .build()

      // Launch SDK in the container
      sdkRef.current.launch(containerRef.current)

      console.log('[SumsubKYC] SDK launched successfully')
      initializingRef.current = false
      setState(prev => ({ ...prev, isLoading: false, isReady: true }))

      // Start polling for verification status
      startVerificationPolling()

    } catch (error: any) {
      console.error('[SumsubKYC] Initialization failed:', error)
      initializingRef.current = false
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: error.message || 'Failed to initialize verification',
      }))
      options.onError?.(error)
    }
  }, [getAccessToken, options, startVerificationPolling])

  // Destroy SDK
  const destroySdk = useCallback(() => {
    if (sdkRef.current) {
      console.log('[SumsubKYC] Destroying SDK...')
      sdkRef.current.destroy?.()
      sdkRef.current = null
    }
    if (pollingRef.current) {
      clearInterval(pollingRef.current)
      pollingRef.current = null
    }
    initializingRef.current = false
    setState({
      isLoading: false,
      isReady: false,
      error: null,
      status: null,
      reviewAnswer: null,
    })
  }, [])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      destroySdk()
    }
  }, [destroySdk])

  return {
    containerRef,
    initSdk,
    destroySdk,
    ...state,
  }
}

export default useSumsubKyc
