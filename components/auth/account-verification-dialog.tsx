"use client"

import { useState, useEffect, useCallback } from "react"
import { useRouter } from "next/navigation"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { ShieldCheck, CheckCircle2, Loader2 } from "lucide-react"
import { useAuth } from "@/lib/auth-context"
import { ProfileApi } from "corebridge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { VerificationStepper } from "@/components/kyc/VerificationStepper"

interface AccountVerificationDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function AccountVerificationDialog({ open, onOpenChange }: AccountVerificationDialogProps) {
  const router = useRouter()
  const { user, refreshUser } = useAuth()
  const [isLoading, setIsLoading] = useState(true)
  const [isFullyVerified, setIsFullyVerified] = useState(false)
  const [verificationComplete, setVerificationComplete] = useState(false)
  const [redirecting, setRedirecting] = useState(false)

  // Check actual verification status from backend when dialog opens
  useEffect(() => {
    const checkVerificationStatus = async () => {
      if (!open || !user) {
        setIsLoading(false)
        return
      }

      setIsLoading(true)
      try {
        console.log('[AccountVerificationDialog] Checking verification status...')
        const status = await ProfileApi.getMyVerification()
        
        console.log('[AccountVerificationDialog] Status:', {
          kyc: status.kyc,
          phone_verified: status.phone_verified,
        })
        
        const fullyVerified = status.kyc === true && status.phone_verified === true
        setIsFullyVerified(fullyVerified)
        
        if (fullyVerified) {
          console.log('[AccountVerificationDialog] User is already fully verified')
          setVerificationComplete(true)
        }
      } catch (error) {
        console.error('[AccountVerificationDialog] Failed to check verification:', error)
        setIsFullyVerified(false)
      } finally {
        setIsLoading(false)
      }
    }

    checkVerificationStatus()
  }, [open, user])

  // Reset state when dialog closes
  useEffect(() => {
    if (!open) {
      setVerificationComplete(false)
      setRedirecting(false)
      setIsFullyVerified(false)
      setIsLoading(true)
    }
  }, [open])

  const handleOpenChange = (newOpen: boolean) => {
    onOpenChange(newOpen)
  }

  const handleVerificationComplete = useCallback(async () => {
    console.log('[AccountVerificationDialog] Verification completed!')
    setVerificationComplete(true)
    setRedirecting(true)

    // Refresh user data to get updated verification status
    await refreshUser()

    // Close dialog and redirect after 2 seconds
    setTimeout(() => {
      onOpenChange(false)
      router.push('/home')
    }, 2000)
  }, [refreshUser, router, onOpenChange])

  const handleVerificationError = useCallback((error: string) => {
    console.error('[AccountVerificationDialog] Verification error:', error)
  }, [])

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-2xl mx-auto max-h-[90vh] flex flex-col">
        {/* Header with Shield Icon */}
        <DialogHeader className="pr-10">
          <div className="flex items-center justify-center gap-2 mb-2">
            <ShieldCheck className={`h-6 w-6 ${verificationComplete ? 'text-green-500' : ''}`} />
            <DialogTitle className="text-lg md:text-2xl font-display font-bold">
              {verificationComplete ? 'Account Verified' : 'Account Verification'}
            </DialogTitle>
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-hidden -mx-4">
          <ScrollArea className="h-[70vh] lg:h-full">
            <div className="px-6 md:px-4 space-y-6">
              {/* Loading State */}
              {isLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  <span className="ml-2 text-muted-foreground">Checking verification status...</span>
                </div>
              ) : verificationComplete ? (
                /* Verification Complete State */
                <Alert className="bg-green-500/10 border-green-500/20">
                  <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />
                  <AlertDescription className="text-green-600 dark:text-green-400 ml-2 font-semibold">
                    {redirecting 
                      ? 'Account verification complete! Redirecting...'
                      : 'Your account is already verified. You can now redeem prizes.'
                    }
                  </AlertDescription>
                </Alert>
              ) : (
                /* Verification Stepper */
                <VerificationStepper
                  onComplete={handleVerificationComplete}
                  onError={handleVerificationError}
                />
              )}

              {/* Sumsub Notice */}
              {!isLoading && (
                <div className="text-center text-xs text-muted-foreground space-y-1 pt-4 border-t">
                  <p className="font-semibold">
                    SUMSUB IS OUR TRUSTED PARTNER FOR VERIFYING YOUR IDENTITY
                  </p>
                  <p>
                    TO MEET INTERNATIONAL "KYC" REQUIREMENTS
                  </p>
                  <a 
                    href="https://sumsub.com"
                    target="_blank"
                    rel="noopener noreferrer" 
                    className="text-primary hover:text-primary/80 hover:underline inline-block"
                  >
                    CLICK HERE TO LEARN MORE
                  </a>
                </div>
              )}
            </div>
          </ScrollArea>
        </div>
      </DialogContent>
    </Dialog>
  )
}
