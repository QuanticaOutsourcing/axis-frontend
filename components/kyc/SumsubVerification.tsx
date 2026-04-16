"use client"

import React, { useEffect, useCallback, useRef } from 'react'
import { useSumsubKyc, SumsubStatus } from '@/hooks/useSumsubKyc'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Loader2, CheckCircle2, AlertCircle, RefreshCw, Clock } from 'lucide-react'

interface SumsubVerificationProps {
  onComplete?: () => void
  onError?: (error: any) => void
  onStatusChange?: (status: SumsubStatus) => void
  autoStart?: boolean
  className?: string
}

export function SumsubVerification({
  onComplete,
  onError,
  onStatusChange,
  autoStart = true,
  className = '',
}: SumsubVerificationProps) {
  const initCalledRef = useRef(false) // Track if SDK was already initialized
  
  const {
    containerRef,
    initSdk,
    destroySdk,
    isLoading,
    isReady,
    error,
    status,
    reviewAnswer,
  } = useSumsubKyc({
    onComplete: () => {
      console.log('[SumsubVerification] KYC verification completed!')
      onComplete?.()
    },
    onError: (err) => {
      console.error('[SumsubVerification] KYC error:', err)
      onError?.(err)
    },
    onStatusChange: (newStatus) => {
      console.log('[SumsubVerification] Status changed:', newStatus)
      onStatusChange?.(newStatus)
    },
  })

  // Auto-start SDK initialization (only once)
  useEffect(() => {
    if (autoStart && !initCalledRef.current) {
      console.log('[SumsubVerification] Auto-starting SDK (first time only)')
      initCalledRef.current = true
      initSdk()
    }

    return () => {
      destroySdk()
      initCalledRef.current = false
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStart]) // Only depend on autoStart, not on initSdk/destroySdk to prevent re-runs

  const handleRetry = useCallback(() => {
    destroySdk()
    initSdk()
  }, [destroySdk, initSdk])

  // Render error state
  if (error) {
    return (
      <div className={`space-y-4 ${className}`}>
        <Alert variant="destructive" className="bg-destructive/10">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="ml-2">
            {error}
          </AlertDescription>
        </Alert>
        <Button 
          onClick={handleRetry}
          variant="outline"
          className="w-full"
        >
          <RefreshCw className="mr-2 h-4 w-4" />
          Retry Verification
        </Button>
      </div>
    )
  }

  // Render success state
  if (status === 'completed' && reviewAnswer === 'GREEN') {
    return (
      <div className={`space-y-4 ${className}`}>
        <Alert className="bg-green-500/10 border-green-500/20">
          <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />
          <AlertDescription className="text-green-600 dark:text-green-400 ml-2 font-semibold">
            Identity verification completed successfully! You can now redeem prizes.
          </AlertDescription>
        </Alert>
      </div>
    )
  }

  // Render rejected state
  if (status === 'rejected') {
    return (
      <div className={`space-y-4 ${className}`}>
        <Alert variant="destructive" className="bg-destructive/10">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="ml-2">
            Verification was not successful. Please contact support for assistance.
          </AlertDescription>
        </Alert>
      </div>
    )
  }

  // Render retry state
  if (status === 'retry') {
    return (
      <div className={`space-y-4 ${className}`}>
        <Alert className="bg-yellow-500/10 border-yellow-500/20">
          <RefreshCw className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />
          <AlertDescription className="text-yellow-600 dark:text-yellow-400 ml-2">
            Please resubmit your documents. Make sure they are clear and complete.
          </AlertDescription>
        </Alert>
        <Button 
          onClick={handleRetry}
          className="w-full bg-primary-gradient text-white hover:opacity-90"
        >
          <RefreshCw className="mr-2 h-4 w-4" />
          Retry Verification
        </Button>
      </div>
    )
  }

  // Render pending/onHold state
  if (status === 'pending' || status === 'onHold') {
    return (
      <div className={`space-y-4 ${className}`}>
        <Alert className="bg-blue-500/10 border-blue-500/20">
          <Clock className="h-4 w-4 text-blue-600 dark:text-blue-400" />
          <AlertDescription className="text-blue-600 dark:text-blue-400 ml-2">
            Your documents are being reviewed. This usually takes a few minutes.
          </AlertDescription>
        </Alert>
        <div 
          ref={containerRef as React.RefObject<HTMLDivElement>}
          id="sumsub-websdk-container"
          className="w-full min-h-[500px] rounded-lg overflow-hidden"
        />
      </div>
    )
  }

  // Render main verification UI
  return (
    <div className={`space-y-4 ${className}`}>
      {isLoading && (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <span className="ml-2 text-muted-foreground">Loading verification...</span>
        </div>
      )}

      <div 
        ref={containerRef as React.RefObject<HTMLDivElement>}
        id="sumsub-websdk-container"
        className="w-full min-h-[600px] rounded-lg overflow-hidden"
        style={{ 
          display: isReady ? 'block' : 'none' 
        }}
      />

      {!isLoading && !isReady && !autoStart && (
        <Button 
          onClick={initSdk}
          className="w-full h-12 text-base font-display font-bold bg-primary-gradient text-white hover:opacity-90"
        >
          Start Verification
        </Button>
      )}
    </div>
  )
}

export default SumsubVerification
