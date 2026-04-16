"use client"

import { useState, useEffect, useCallback } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { SimpleLogo } from "@/components/simple-logo"
import { Lock, Info, Banknote, Loader2 } from "lucide-react"
import { useAuth } from "@/lib/auth-context"
import { ProfileApi } from "corebridge"
import { useAppSelector } from "@/lib/redux/hooks"
import { AccountVerificationDialog } from "@/components/auth/account-verification-dialog"

interface VerificationStatus {
  kyc: boolean
  phone_verified: boolean
  soft_kyc_verified: boolean
}

export default function RedeemClient() {
  const { user, refreshUser } = useAuth()
  const [isLoading, setIsLoading] = useState(true)
  const [verificationStatus, setVerificationStatus] = useState<VerificationStatus | null>(null)
  const [showVerificationDialog, setShowVerificationDialog] = useState(false)
  
  // Get SC balance from Redux
  const scAmount = useAppSelector((state) => state.wallet.SCAmount)
  
  // Mock values for demo - should come from backend
  const [availableToRedeem, setAvailableToRedeem] = useState(0.00)
  const [unplayedBalance, setUnplayedBalance] = useState(0.00)

  // Check if user needs verification (only when we have status data)
  const needsVerification = verificationStatus 
    ? (!verificationStatus.kyc || !verificationStatus.phone_verified) 
    : true // Default to true if status not loaded yet

  // Fetch verification status on mount
  useEffect(() => {
    const checkVerificationStatus = async () => {
      if (!user) {
        console.log('[RedeemClient] No user, skipping verification check')
        setIsLoading(false)
        return
      }

      try {
        console.log('[RedeemClient] Fetching verification status...')
        const status = await ProfileApi.getMyVerification()
        
        console.log('[RedeemClient] ========== Verification Status ==========')
        console.log('[RedeemClient] kyc:', status.kyc)
        console.log('[RedeemClient] phone_verified:', status.phone_verified)
        console.log('[RedeemClient] soft_kyc_verified:', status.soft_kyc_verified)
        console.log('[RedeemClient] Full response:', JSON.stringify(status, null, 2))
        console.log('[RedeemClient] ==========================================')
        
        const kycStatus = status.kyc === true
        const phoneStatus = status.phone_verified === true
        
        setVerificationStatus({
          kyc: kycStatus,
          phone_verified: phoneStatus,
          soft_kyc_verified: status.soft_kyc_verified === true,
        })

        // Only show verification dialog if BOTH are explicitly false or undefined
        const needsKyc = !kycStatus
        const needsPhone = !phoneStatus
        
        console.log('[RedeemClient] Needs KYC:', needsKyc)
        console.log('[RedeemClient] Needs Phone:', needsPhone)
        
        if (needsKyc || needsPhone) {
          console.log('[RedeemClient] Showing verification dialog')
          setShowVerificationDialog(true)
        } else {
          console.log('[RedeemClient] User is fully verified, not showing dialog')
          setShowVerificationDialog(false)
        }
      } catch (error) {
        console.error('[RedeemClient] Failed to check verification:', error)
        // On error, don't assume - let user manually trigger verification
        setVerificationStatus(null)
        // Don't auto-show dialog on error, let user click "Complete Verification" button
        setShowVerificationDialog(false)
      } finally {
        setIsLoading(false)
      }
    }

    checkVerificationStatus()
  }, [user])

  const handleVerificationComplete = useCallback(async () => {
    console.log('[RedeemClient] Verification completed!')
    await refreshUser()
    
    // Refresh verification status
    try {
      const status = await ProfileApi.getMyVerification()
      setVerificationStatus({
        kyc: status.kyc || false,
        phone_verified: status.phone_verified || false,
        soft_kyc_verified: status.soft_kyc_verified || false,
      })
    } catch (error) {
      console.error('[RedeemClient] Failed to refresh verification:', error)
    }
    
    setShowVerificationDialog(false)
  }, [refreshUser])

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

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Verification Dialog */}
      <AccountVerificationDialog 
        open={showVerificationDialog} 
        onOpenChange={setShowVerificationDialog}
      />

      {/* Redeem Section */}
      <div className="flex-1 flex items-center justify-center py-12 px-0 md:px-4">
        <div className="w-full max-w-md space-y-4">
          {/* Brand Logo */}
          <div className="text-center">
            <SimpleLogo className="mx-auto mb-6" />
          </div>

          {/* Header with Lock Icon */}
          <div className="text-center space-y-2 mb-6">
            <div className="flex items-center justify-center gap-2">
              <Lock className="h-6 w-6" />
              <h1 className="text-2xl font-display font-bold">Prize Redemption</h1>
            </div>
          </div>

          {/* Verification Required Card */}
          {needsVerification && (
            <Card className="shadow-none border-1 border-pink-500/80 bg-card/80 backdrop-blur-sm">
              <CardContent className="space-y-4 pt-6 px-6 pb-6">
                <div className="text-center space-y-2">
                  <h3 className="text-xl font-display font-bold">Verification Required</h3>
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
                  className="w-full h-12 text-base font-display font-bold bg-gradient-to-r from-pink-500 to-purple-600 hover:opacity-90"
                >
                  Complete Verification
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Balance Information */}
          <Card className="shadow-none bg-card/80 backdrop-blur-sm">
            <CardContent className="space-y-4 px-6 pt-6 pb-6">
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
                  className="w-full h-12 text-base font-display font-bold bg-primary-gradient text-white hover:opacity-90"
                >
                  {needsVerification ? 'Verification Required' : 'Redeem Cash Prize'}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Terms Notice */}
          <div className="text-center text-sm text-muted-foreground space-y-2 pt-4">
            <p>
              For questions about redemption, please{" "}
              <a href="https://cool-casino.zendesk.com/hc/en-us/requests/new?" target="_blank" rel="noreferrer" className="text-primary hover:text-primary/80 hover:underline">
                contact support
              </a>
            </p>
            <p>Must be 18+ to play. Play responsibly.</p>
          </div>
        </div>
      </div>

      {/* Full Width Footer */}
      <footer className="bg-muted/30 backdrop-blur-sm border-t border-border/50 mt-20">
        <div className="container mx-auto px-4 py-16">
          <div className="max-w-6xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
              {/* Table Games */}
              <div>
                <h3 className="text-lg font-semibold mb-6">Table Games</h3>
                <div className="space-y-3">
                  <a href="/slots" className="text-muted-foreground hover:text-primary transition-colors block">Online Slots</a>
                  <a href="/slots/new" className="text-muted-foreground hover:text-primary transition-colors block">New Slots</a>
                  <a href="/slots/top" className="text-muted-foreground hover:text-primary transition-colors block">Top Slots</a>
                  <a href="/slots/classic-games" className="text-muted-foreground hover:text-primary transition-colors block">Classic Slots</a>
                  <a href="/table-games" className="text-muted-foreground hover:text-primary transition-colors block">Table Games</a>
                </div>
              </div>

              {/* Features and Mechanics */}
              <div>
                <h3 className="text-lg font-semibold mb-6">Features and Mechanics</h3>
                <div className="space-y-3">
                  <a href="/slots/megaways" className="text-muted-foreground hover:text-primary transition-colors block">Megaways</a>
                  <a href="/slots/hold-and-win" className="text-muted-foreground hover:text-primary transition-colors block">Hold and Win</a>
                  <a href="/slots/tumbling-reels" className="text-muted-foreground hover:text-primary transition-colors block">Tumbling Reels</a>
                  <a href="/slots/play-the-feature" className="text-muted-foreground hover:text-primary transition-colors block">Play the Feature</a>
                  <a href="/slots/epic-wins" className="text-muted-foreground hover:text-primary transition-colors block">Epic Wins</a>
                </div>
              </div>

              {/* Company Information */}
              <div>
                <h3 className="text-lg font-semibold mb-6">Cool Casino.com</h3>
                <div className="space-y-4 text-sm text-muted-foreground">
                  <p>
                    Copyright © 2025 Inimitable Solutions Ltd. All rights reserved. Cool Casino.com is owned and operated by 
                    Inimitable Solutions Limited. The registered address of Inimitable Solutions Limited, company number 28912, 
                    is 4 Candy Town, Lapland, NO11 1EA, North Pole. Email support (at) Cool Casino.com or on{" "}
                    <a href="https://www.coolcasino.com" target="_blank" rel="noopener noreferrer" className="text-primary hover:text-primary/80">
                      www.imt-group.com
                    </a>.
                  </p>
                  <p>
                    Payment Related Queries (24/7):{" "}
                    <a href="tel:+14243717304" className="text-primary hover:text-primary/80">
                      +1 (392) 329-4281
                    </a>
                  </p>
                </div>
              </div>

              {/* Quick Links */}
              <div>
                <h3 className="text-lg font-semibold mb-6">Quick Links</h3>
                <div className="space-y-3">
                  <a href="/about-us" className="text-muted-foreground hover:text-primary transition-colors block">About Us</a>
                  <a href="/terms-of-use" className="text-muted-foreground hover:text-primary transition-colors block">Terms of Use</a>
                  <a href="/player-safety" className="text-muted-foreground hover:text-primary transition-colors block">Player Safety</a>
                  <a href="/privacy" className="text-muted-foreground hover:text-primary transition-colors block">Privacy Policy</a>
                  <a href="mailto:partners@cool-casino.com" className="text-muted-foreground hover:text-primary transition-colors block">Partners</a>
                  <a href="https://cool-casino.zendesk.com/hc/en-us/requests/new?" target="_blank" rel="noreferrer" className="text-muted-foreground hover:text-primary transition-colors block">Contact Us</a>
                </div>
              </div>
            </div>

            {/* Important Notice */}
            <div className="mt-16 pt-8 border-t border-border/50">
              <div className="bg-background/50 rounded-2xl p-6 border border-border/50">
                <p className="text-sm text-muted-foreground text-center">
                  TikTok is not affiliated or associated with Cool Casino.com; it does not sponsor or endorse this website. 
                  The website does not offer real money gaming and this website is intended for entertainment purposes only.{" "}
                  <strong className="text-foreground">NO PURCHASE</strong> is necessary to enjoy Cool Casino.com.
                </p>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
