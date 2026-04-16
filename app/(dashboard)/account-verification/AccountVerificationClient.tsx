"use client"

import { useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { SimpleLogo } from "@/components/simple-logo"
import { ShieldCheck, CheckCircle2 } from "lucide-react"
import { useAuth } from "@/lib/auth-context"
import { VerificationStepper } from "@/components/kyc/VerificationStepper"

export default function AccountVerificationClient() {
  const router = useRouter()
  const { user, refreshUser } = useAuth()
  const [verificationComplete, setVerificationComplete] = useState(false)
  const [redirecting, setRedirecting] = useState(false)

  const handleVerificationComplete = useCallback(async () => {
    console.log('[AccountVerification] Verification completed!')
    setVerificationComplete(true)
    setRedirecting(true)

    // Refresh user data to get updated verification status
    await refreshUser()

    // Redirect after 2 seconds
    setTimeout(() => {
      router.push('/home')
    }, 2000)
  }, [refreshUser, router])

  const handleVerificationError = useCallback((error: string) => {
    console.error('[AccountVerification] Verification error:', error)
  }, [])

  // If already verified, show success message
  if (verificationComplete || user?.isVerified) {
    return (
      <div className="min-h-screen flex flex-col">
        <div className="flex-1 flex items-center justify-center py-12 px-0 md:px-4">
          <div className="w-full max-w-2xl space-y-4">
            <div className="text-center">
              <SimpleLogo className="mx-auto mb-6" />
            </div>

            <div className="text-center space-y-2 mb-6">
              <div className="flex items-center justify-center gap-2">
                <ShieldCheck className="h-6 w-6 text-green-500" />
                <h1 className="text-2xl font-display font-bold">Account Verified</h1>
              </div>
            </div>

            <Card className="shadow-none bg-card/80 backdrop-blur-sm">
              <CardContent className="space-y-6 pt-6 px-6 pb-6">
                <Alert className="bg-green-500/10 border-green-500/20">
                  <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />
                  <AlertDescription className="text-green-600 dark:text-green-400 ml-2 font-semibold">
                    {redirecting 
                      ? 'Account verification complete! Redirecting...'
                      : 'Your account is already verified. You can now redeem prizes.'
                    }
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Verification Section */}
      <div className="flex-1 flex items-center justify-center py-12 px-0 md:px-4">
        <div className="w-full max-w-2xl space-y-4">
          {/* Brand Logo */}
          <div className="text-center">
            <SimpleLogo className="mx-auto mb-6" />
          </div>

          {/* Header with Shield Icon */}
          <div className="text-center space-y-2 mb-6">
            <div className="flex items-center justify-center gap-2">
              <ShieldCheck className="h-6 w-6" />
              <h1 className="text-2xl font-display font-bold">Account Verification</h1>
            </div>
            <p className="text-muted-foreground">
              Complete the verification process to unlock all features
            </p>
          </div>

          {/* Verification Card with Stepper */}
          <Card className="shadow-none bg-card/80 backdrop-blur-sm">
            <CardContent className="space-y-6 pt-6 px-6 pb-6">
              <VerificationStepper
                onComplete={handleVerificationComplete}
                onError={handleVerificationError}
              />

              {/* Sumsub Notice */}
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
            </CardContent>
          </Card>

          {/* Terms Notice */}
          <div className="text-center text-sm text-muted-foreground space-y-2 pt-4">
            <p>
              For questions about verification, please{" "}
              <a href="https://cool-casino.zendesk.com/hc/en-us/requests/new?" target="_blank" rel="noreferrer" className="text-primary hover:text-primary/80 hover:underline">
                contact support
              </a>
            </p>
            <p>Must be 18+ to play. Play responsibly.</p>
          </div>
        </div>
      </div>
    </div>
  )
}
