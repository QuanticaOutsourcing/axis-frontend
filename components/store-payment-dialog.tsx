"use client"

import { Dialog, DialogContent } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Lock, ChevronRight, ChevronLeft, Sparkles, Key, Banknote, Loader2, CheckCircle, AlertCircle, ShieldCheck } from "lucide-react"
import Image from "next/image"
import { useState, useRef, useEffect, useCallback } from "react"
import { ScrollArea } from "@/components/ui/scroll-area"
import { WorldpayCardForm, type WorldpayCardFormHandle } from "@/components/payments/WorldpayCardForm"
import { PaymentApi } from "corebridge"
import { toast } from "sonner"
import { optimoveTracking } from "@/lib/services/optimove-tracking"

interface PackageType {
  title?: string
  goldCoins: string
  wasGoldCoins?: string
  vipPoints: number
  sweepsCoins: string | null
  price: string
  image?: string
  name?: string
  badge?: string
  coinPackageId?: string
  isOffer?: boolean
}

type PaymentStep = "providers" | "card" | "processing" | "success" | "error"

interface StorePaymentDialogProps {
  isOpen: boolean
  onClose: () => void
  selectedPackage: PackageType | null
}

export function StorePaymentDialog({ isOpen, onClose, selectedPackage }: StorePaymentDialogProps) {
  const [paymentStep, setPaymentStep] = useState<PaymentStep>("providers")
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [eligible, setEligible] = useState<boolean | null>(null)
  const [eligibilityChecking, setEligibilityChecking] = useState(false)
  const [worldpayReady, setWorldpayReady] = useState(false)
  const cardFormRef = useRef<WorldpayCardFormHandle>(null)

  const resetState = useCallback(() => {
    setPaymentStep("providers")
    setErrorMessage(null)
    setEligible(null)
    setEligibilityChecking(false)
    setWorldpayReady(false)
  }, [])

  useEffect(() => {
    if (!isOpen) {
      resetState()
    }
  }, [isOpen, resetState])

  useEffect(() => {
    if (paymentStep !== "card") return

    let cancelled = false
    const checkEligibility = async () => {
      setEligibilityChecking(true)
      try {
        const result = await PaymentApi.checkEligibility()
        if (!cancelled) {
          setEligible(result.status !== false)
          if (result.status === false) {
            setErrorMessage(result.message || "You are not eligible for this purchase at this time.")
          }
        }
      } catch {
        if (!cancelled) setEligible(true)
      } finally {
        if (!cancelled) setEligibilityChecking(false)
      }
    }
    checkEligibility()
    return () => { cancelled = true }
  }, [paymentStep])

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      resetState()
      onClose()
    }
  }

  const handleCompletePurchase = async () => {
    if (!cardFormRef.current || !selectedPackage?.coinPackageId) return

    setPaymentStep("processing")
    setErrorMessage(null)

    try {
      const sessions = await cardFormRef.current.generateSessions()

      const response = await PaymentApi.cardSessionCheckout({
        coinPackageId: selectedPackage.coinPackageId,
        isOffer: selectedPackage.isOffer,
        sessions: {
          card: sessions.card,
          cvc: sessions.cvc,
        },
      })

      if (response.status === "failed") {
        setPaymentStep("error")
        setErrorMessage(response.message ?? "Payment failed. Please try again.")
        return
      }

      setPaymentStep("success")

      const priceNum = parseFloat(selectedPackage.price.replace(/[^0-9.]/g, ""))
      if (!isNaN(priceNum)) {
        optimoveTracking.trackDeposit(priceNum, "USD", "card")
      }

      toast.success("Purchase successful!", {
        description: `You purchased ${selectedPackage.goldCoins}`,
      })

      setTimeout(() => {
        resetState()
        onClose()
      }, 2500)
    } catch (err: unknown) {
      setPaymentStep("error")
      const message = err instanceof Error ? err.message : "An unexpected error occurred"
      setErrorMessage(message)
    }
  }

  const handleRetry = () => {
    setPaymentStep("card")
    setErrorMessage(null)
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-md max-h-[90vh] flex flex-col">
        <div className="relative flex flex-col flex-1 min-h-0">
          {paymentStep === "providers" ? (
            <ProvidersStep
              selectedPackage={selectedPackage}
              onSelectCard={() => setPaymentStep("card")}
            />
          ) : paymentStep === "processing" ? (
            <ProcessingStep />
          ) : paymentStep === "success" ? (
            <SuccessStep selectedPackage={selectedPackage} />
          ) : paymentStep === "error" ? (
            <ErrorStep
              errorMessage={errorMessage}
              onRetry={handleRetry}
              onBack={() => setPaymentStep("providers")}
            />
          ) : (
            <CardStep
              selectedPackage={selectedPackage}
              eligible={eligible}
              eligibilityChecking={eligibilityChecking}
              worldpayReady={worldpayReady}
              errorMessage={errorMessage}
              cardFormRef={cardFormRef}
              onBack={() => setPaymentStep("providers")}
              onWorldpayReady={() => setWorldpayReady(true)}
              onWorldpayError={(err) => setErrorMessage(err)}
              onCompletePurchase={handleCompletePurchase}
            />
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}

function PackageSummary({ selectedPackage, compact }: { selectedPackage: PackageType | null; compact?: boolean }) {
  if (!selectedPackage) return null
  return (
    <div className="bg-gradient-to-br from-primary/5 to-pink-500/5 dark:from-foreground/5 dark:to-foreground/5 rounded-xl p-4 space-y-3 border border-primary/10">
      <div className="flex flex-col items-center gap-2">
        <Image
          src={selectedPackage.image || "https://cool-casino.s3.amazonaws.com/frontend/coins-v2-46-46.png"}
          alt="Coins"
          width={compact ? 40 : 56}
          height={compact ? 40 : 56}
          className="shrink-0"
        />
        <div className="text-center">
          <p className={`${compact ? "text-lg" : "text-xl"} font-bold tracking-tight font-display leading-tight`}>
            {selectedPackage.goldCoins}
          </p>
          {selectedPackage.wasGoldCoins && (
            <p className="text-[10px] text-muted-foreground leading-tight">
              was <span className="line-through">{selectedPackage.wasGoldCoins}</span>
            </p>
          )}
        </div>
      </div>

      <div className="space-y-1.5 flex flex-col items-center py-2">
        <p className="text-[10px] font-semibold bg-gradient-to-r from-orange-500 to-amber-500 bg-clip-text text-transparent uppercase mb-0.5">
          Free Purchase Benefits
        </p>
        {selectedPackage.vipPoints > 0 && (
          <div className="flex items-center gap-1.5 text-xs">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            <span className="font-medium"><span className="font-bold">{selectedPackage.vipPoints}</span> VIP Points</span>
          </div>
        )}
        <div className="flex items-center gap-1.5 text-xs">
          <Key className="h-3.5 w-3.5 text-yellow-500" />
          <span className="font-medium">Golden Key</span>
        </div>
        {selectedPackage.sweepsCoins && (
          <div className="flex items-center gap-1.5 text-xs">
            <Banknote className="h-3.5 w-3.5 text-green-500" />
            <span className="font-medium"><span className="font-bold">{selectedPackage.sweepsCoins}</span></span>
          </div>
        )}
      </div>

      <div className="text-center pt-2 border-t border-primary/10">
        <p className="text-[10px] text-muted-foreground uppercase tracking-wide mb-1">Total Price</p>
        <p className="text-3xl font-bold bg-gradient-to-r font-display tracking-tight from-primary to-pink-600 bg-clip-text text-transparent">
          {selectedPackage.price}
        </p>
      </div>
    </div>
  )
}

function ProvidersStep({ selectedPackage, onSelectCard }: { selectedPackage: PackageType | null; onSelectCard: () => void }) {
  return (
    <div className="flex flex-col flex-1 min-h-0">
      <div className="-mx-4">
        <div className="px-4 space-y-4 pt-0">
          <div className="text-center space-y-1">
            <h2 className="text-xl font-bold tracking-tight font-display flex items-center justify-center gap-2">
              <Lock className="h-5 w-5" />
              Secure Payment
            </h2>
            <p className="text-xs text-muted-foreground">
              Choose your preferred payment provider
            </p>
          </div>
          <ScrollArea className="h-[40vh] xl:h-auto">
            <PackageSummary selectedPackage={selectedPackage} />
          </ScrollArea>
        </div>
      </div>

      <div className="p-6 pt-4 border-t border-border/50 bg-background">
        <div className="space-y-3">
          <Button
            onClick={onSelectCard}
            variant="outline"
            className="w-full h-14 text-base font-normal justify-between bg-background hover:bg-muted/50 cursor-pointer"
          >
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <div className="flex gap-0.5 items-center shrink-0">
                <img alt="visa" className="h-4 w-auto" src="https://cool-casino.s3.amazonaws.com/frontend/visa-70-70.svg" />
                <img alt="master" className="h-4 w-auto" src="https://cool-casino.s3.amazonaws.com/frontend/master-71-71.svg" />
                <img alt="american_express" className="h-4 w-auto" src="https://cool-casino.s3.amazonaws.com/frontend/american-express-72-72.svg" />
                <img alt="diners_club" className="h-4 w-auto" src="https://cool-casino.s3.amazonaws.com/frontend/diners-club-73-73.svg" />
              </div>
              <span className="text-sm sm:text-base truncate">Buy with Card</span>
            </div>
            <ChevronRight className="h-5 w-5 shrink-0" />
          </Button>

          <Button
            variant="outline"
            className="w-full h-14 text-base font-normal justify-between bg-background hover:bg-muted/50 cursor-pointer"
          >
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <img alt="skrill" className="h-4 w-auto shrink-0" src="https://cool-casino.s3.amazonaws.com/frontend/skrill-logo-74-74.svg" />
              <span className="text-sm sm:text-base truncate">Buy with Skrill</span>
            </div>
            <ChevronRight className="h-5 w-5 shrink-0" />
          </Button>

          <Button
            variant="outline"
            className="w-full h-14 text-base font-normal justify-between bg-background hover:bg-muted/50 cursor-pointer"
          >
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <img alt="trustly" className="h-6 w-auto shrink-0" src="/trustly.png" />
              <span className="text-sm sm:text-base truncate">Online Banking</span>
            </div>
            <ChevronRight className="h-5 w-5 shrink-0" />
          </Button>
        </div>
      </div>
    </div>
  )
}

interface CardStepProps {
  selectedPackage: PackageType | null
  eligible: boolean | null
  eligibilityChecking: boolean
  worldpayReady: boolean
  errorMessage: string | null
  cardFormRef: React.RefObject<WorldpayCardFormHandle | null>
  onBack: () => void
  onWorldpayReady: () => void
  onWorldpayError: (error: string) => void
  onCompletePurchase: () => void
}

function CardStep({
  selectedPackage,
  eligible,
  eligibilityChecking,
  worldpayReady,
  errorMessage,
  cardFormRef,
  onBack,
  onWorldpayReady,
  onWorldpayError,
  onCompletePurchase,
}: CardStepProps) {
  const canSubmit = worldpayReady && eligible !== false && !eligibilityChecking

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <div className="-mx-5">
        <div className="px-4 space-y-4 pt-0">
          <div className="flex items-center gap-2">
            <Button onClick={onBack} variant="ghost" className="h-8 w-8 p-0">
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <h2 className="text-xl font-bold tracking-tight font-display">Card Details</h2>
          </div>
          <ScrollArea className="h-[65vh]">
            <PackageSummary selectedPackage={selectedPackage} compact />

            {eligible === false && (
              <div className="flex items-start gap-2 p-3 rounded-lg bg-destructive/10 border border-destructive/20 mt-4">
                <AlertCircle className="h-4 w-4 text-destructive shrink-0 mt-0.5" />
                <p className="text-xs text-destructive">
                  {errorMessage || "You are not eligible for this purchase at this time."}
                </p>
              </div>
            )}

            {eligibilityChecking && (
              <div className="flex items-center gap-2 text-xs text-muted-foreground mt-4">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Checking eligibility...
              </div>
            )}

            <div className="mt-4">
              <WorldpayCardForm
                ref={cardFormRef}
                enabled={eligible !== false}
                onReady={onWorldpayReady}
                onError={onWorldpayError}
              />
            </div>

            <div className="flex items-center gap-1.5 mt-4 text-[10px] text-muted-foreground">
              <ShieldCheck className="h-3.5 w-3.5" />
              Card details are securely handled by Worldpay. We never see your full card number.
            </div>
          </ScrollArea>
        </div>
      </div>

      <div className="p-6 pt-4 border-t border-border/50 bg-background">
        <Button
          className="w-full h-12 text-base font-semibold"
          disabled={!canSubmit}
          onClick={onCompletePurchase}
        >
          {eligibilityChecking ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
              Checking...
            </>
          ) : (
            `Complete Purchase ${selectedPackage?.price ? `- ${selectedPackage.price}` : ""}`
          )}
        </Button>
      </div>
    </div>
  )
}

function ProcessingStep() {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-4">
      <Loader2 className="h-12 w-12 animate-spin text-primary" />
      <h2 className="text-xl font-bold tracking-tight font-display">Processing Payment</h2>
      <p className="text-sm text-muted-foreground text-center">
        Please wait while we process your payment. Do not close this window.
      </p>
    </div>
  )
}

function SuccessStep({ selectedPackage }: { selectedPackage: PackageType | null }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-4">
      <CheckCircle className="h-14 w-14 text-green-500" />
      <h2 className="text-xl font-bold tracking-tight font-display">Purchase Complete!</h2>
      <p className="text-sm text-muted-foreground text-center">
        {selectedPackage?.goldCoins
          ? `${selectedPackage.goldCoins} have been added to your account.`
          : "Your coins have been added to your account."}
      </p>
    </div>
  )
}

function ErrorStep({ errorMessage, onRetry, onBack }: { errorMessage: string | null; onRetry: () => void; onBack: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-4">
      <AlertCircle className="h-14 w-14 text-destructive" />
      <h2 className="text-xl font-bold tracking-tight font-display">Payment Failed</h2>
      <p className="text-sm text-muted-foreground text-center max-w-xs">
        {errorMessage || "Something went wrong with your payment. Please try again."}
      </p>
      <div className="flex gap-3 mt-2">
        <Button variant="outline" onClick={onBack}>
          Back
        </Button>
        <Button onClick={onRetry}>
          Try Again
        </Button>
      </div>
    </div>
  )
}
