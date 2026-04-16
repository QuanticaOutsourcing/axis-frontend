"use client"

import { useState, useEffect, useCallback } from "react"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Lock, Info, Banknote, Loader2 } from "lucide-react"
import { useAuth } from "@/lib/auth-context"
import { ProfileApi } from "corebridge"
import { useAppSelector } from "@/lib/redux/hooks"
import { selectSCAmount } from "@/lib/redux/slices/walletSlice"
import { ScrollArea } from "@/components/ui/scroll-area"
import { AccountVerificationDialog } from "@/components/auth/account-verification-dialog"

interface VerificationStatus {
  kyc: boolean
  phone_verified: boolean
  soft_kyc_verified: boolean
}

interface RedeemDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function RedeemDialog({ open, onOpenChange }: RedeemDialogProps) {
  const { user, refreshUser } = useAuth()
  const [isLoading, setIsLoading] = useState(true)
  const [verificationStatus, setVerificationStatus] = useState<VerificationStatus | null>(null)
  const [showVerificationDialog, setShowVerificationDialog] = useState(false)
  
  // Get SC balance from Redux
  const scAmount = useAppSelector(selectSCAmount)
  
  // Mock values for demo - should come from backend
  const [availableToRedeem, setAvailableToRedeem] = useState(0.00)
  const [unplayedBalance, setUnplayedBalance] = useState(0.00)

  // Check if user needs verification (only when we have status data)
  const needsVerification = verificationStatus 
    ? (!verificationStatus.kyc || !verificationStatus.phone_verified) 
    : true // Default to true if status not loaded yet

  // Fetch verification status when dialog opens
  useEffect(() => {
    const checkVerificationStatus = async () => {
      if (!open || !user) {
        setIsLoading(false)
        return
      }

      setIsLoading(true)
      try {
        console.log('[RedeemDialog] Fetching verification status...')
        const status = await ProfileApi.getMyVerification()
        
        console.log('[RedeemDialog] ========== Verification Status ==========')
        console.log('[RedeemDialog] kyc:', status.kyc)
        console.log('[RedeemDialog] phone_verified:', status.phone_verified)
        console.log('[RedeemDialog] ==========================================')
        
        const kycStatus = status.kyc === true
        const phoneStatus = status.phone_verified === true
        
        setVerificationStatus({
          kyc: kycStatus,
          phone_verified: phoneStatus,
          soft_kyc_verified: status.soft_kyc_verified === true,
        })

        // Only show verification dialog if user needs verification
        if (!kycStatus || !phoneStatus) {
          console.log('[RedeemDialog] User needs verification, showing dialog')
          setShowVerificationDialog(true)
        } else {
          console.log('[RedeemDialog] User is fully verified')
          setShowVerificationDialog(false)
        }
      } catch (error) {
        console.error('[RedeemDialog] Failed to check verification:', error)
        // On error, don't auto-show dialog
        setVerificationStatus(null)
        setShowVerificationDialog(false)
      } finally {
        setIsLoading(false)
      }
    }

    checkVerificationStatus()
  }, [open, user])

  // Reset state when dialog closes
  useEffect(() => {
    if (!open) {
      setShowVerificationDialog(false)
    }
  }, [open])

  const handleVerificationComplete = useCallback(async () => {
    console.log('[RedeemDialog] Verification completed!')
    await refreshUser()
    
    // Refresh verification status
    try {
      const status = await ProfileApi.getMyVerification()
      setVerificationStatus({
        kyc: status.kyc === true,
        phone_verified: status.phone_verified === true,
        soft_kyc_verified: status.soft_kyc_verified === true,
      })
    } catch (error) {
      console.error('[RedeemDialog] Failed to refresh verification:', error)
    }
    
    setShowVerificationDialog(false)
  }, [refreshUser])

  const handleOpenChange = (newOpen: boolean) => {
    onOpenChange(newOpen)
  }

  const handleRedeemPrize = () => {
    if (needsVerification) {
      setShowVerificationDialog(true)
      return
    }
    // Handle prize redemption
    console.log("Redeeming prize...")
  }

  const handleOpenVerification = () => {
    setShowVerificationDialog(true)
  }

  return (
    <>
      {/* Verification Dialog */}
      <AccountVerificationDialog 
        open={showVerificationDialog} 
        onOpenChange={setShowVerificationDialog}
      />

      <Dialog open={open && !showVerificationDialog} onOpenChange={handleOpenChange}>
        <DialogContent className="sm:max-w-lg mx-auto max-h-[100vh] flex flex-col">
          {/* Header with Lock Icon */}
          <div className="flex items-center justify-center gap-2 mb-4">
            <Lock className="h-6 w-6" />
            <DialogTitle className="text-lg md:text-2xl font-display font-bold">Prize Redemption</DialogTitle>
          </div>

          <div className="flex-1 overflow-hidden -mx-4">
            <ScrollArea className="h-[70vh] lg:h-full">
              <div className="px-6 space-y-4">
                {/* Loading State */}
                {isLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    <span className="ml-2 text-muted-foreground">Checking verification status...</span>
                  </div>
                ) : (
                  <>
                    {/* Verification Required Card */}
                    {needsVerification && (
                      <div className="border border-pink-500/80 rounded-lg p-6 space-y-4">
                        <div className="space-y-2 text-center">
                          <h3 className="text-base md:text-lg font-display font-bold">Verification Required</h3>
                          <p className="text-sm text-muted-foreground leading-relaxed">
                            To keep your account safe and be able to redeem your prize, please complete the verification process.
                          </p>
                        </div>

                        {/* Verification Checklist */}
                        <div className="space-y-2 text-sm">
                          <div className="flex items-center gap-2">
                            <div className={`w-5 h-5 rounded-full flex items-center justify-center text-xs ${
                              verificationStatus?.phone_verified 
                                ? 'bg-green-500 text-white' 
                                : 'bg-muted text-muted-foreground'
                            }`}>
                              {verificationStatus?.phone_verified ? '✓' : '1'}
                            </div>
                            <span className={verificationStatus?.phone_verified ? 'text-green-500' : ''}>
                              Phone Verification (OTP)
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className={`w-5 h-5 rounded-full flex items-center justify-center text-xs ${
                              verificationStatus?.kyc 
                                ? 'bg-green-500 text-white' 
                                : 'bg-muted text-muted-foreground'
                            }`}>
                              {verificationStatus?.kyc ? '✓' : '2'}
                            </div>
                            <span className={verificationStatus?.kyc ? 'text-green-500' : ''}>
                              Identity Verification (KYC)
                            </span>
                          </div>
                        </div>

                        <Button 
                          onClick={handleOpenVerification}
                          className="w-full h-10 md:h-12 text-sm md:text-base font-display font-bold bg-gradient-to-r from-pink-500 to-purple-600 hover:opacity-90"
                        >
                          Complete Verification
                        </Button>
                      </div>
                    )}

                    {/* Balance Information */}
                    <div className="space-y-4">
                      <Alert className="bg-blue-500/10 border-blue-500/20">
                        <Info className="h-4 w-4 text-blue-500" />
                        <AlertDescription className="text-sm ml-2">
                          Sweepstakes Coins must be played at least once before being eligible for redemption as a cash prize. Sweepstakes Coin can be redeemed for $1 USD
                        </AlertDescription>
                      </Alert>

                      <div className="space-y-3">
                        <div className="flex items-center justify-between py-2 border-b border-border/50">
                          <span className="font-semibold text-sm">Sweepstakes Coins Balance</span>
                          <div className="flex items-center gap-2">
                            <Banknote className="h-5 w-5 text-green-500 shrink-0" />
                            <span className="font-bold">
                              SC {scAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between py-2 border-b border-border/50">
                          <span className="font-semibold text-sm">Available to Redeem</span>
                          <span className="font-bold">
                            SC {availableToRedeem.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </span>
                        </div>

                        <div className="flex items-center justify-between py-2">
                          <span className="font-semibold text-sm">Unplayed Balance</span>
                          <span className="font-bold">
                            SC {unplayedBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </span>
                        </div>
                      </div>

                      <div className="pt-4">
                        <p className="text-sm text-muted-foreground mb-4">
                          Redeem your Sweepstakes Coins winnings to your bank account or Skrill wallet. Available to Redeem must be minimum SC 100.
                        </p>
                        <Button 
                          onClick={handleRedeemPrize}
                          disabled={needsVerification}
                          className="w-full h-10 md:h-12 text-sm md:text-base font-display font-bold bg-primary-gradient text-white hover:opacity-90"
                        >
                          {needsVerification ? 'Verification Required' : 'Redeem Cash Prize'}
                        </Button>
                      </div>
                    </div>

                    {/* Terms Notice */}
                    <div className="text-center text-sm text-muted-foreground space-y-2 pt-2">
                      <p>
                        For questions about redemption, please{" "}
                        <a href="https://cool-casino.zendesk.com/hc/en-us/requests/new?" target="_blank" rel="noreferrer" className="text-primary hover:text-primary/80 hover:underline">
                          contact support
                        </a>
                      </p>
                    </div>
                  </>
                )}
              </div>
            </ScrollArea>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
