"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { X, Gift, Sparkles } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { useAuth } from "@/lib/auth-context"
import { useSpinWheels, AggregatedSpinWheel } from "@/hooks/useSpinWheels"
import { SpinWheelPlayer } from "./SpinWheelPlayer"
import { SpinResultPopup } from "./SpinResultPopup"
import { SpinResult, SpinWheelWedge } from "corebridge"
import Cookies from "js-cookie"

// Cookie name for cooldown tracking
const COOLDOWN_COOKIE = "spin_wheel_popup_closed_at"
// Cooldown duration in milliseconds (30 minutes)
const COOLDOWN_MS = 30 * 60 * 1000
// Delay before showing popup after auth (3 seconds)
const AUTO_SHOW_DELAY_MS = 3000

// Custom event types
interface SpinWheelCheckEvent extends CustomEvent {
  detail: {
    spinWheelId?: string
    promotionId?: string
    bypassCooldown?: boolean
  }
}

export function SpinWheelPopupManager() {
  const { isAuthenticated, isLoading: authLoading } = useAuth()
  const { 
    availableWheels, 
    isLoading: wheelsLoading, 
    hasAvailableSpins, 
    totalAvailableSpins,
    refresh 
  } = useSpinWheels()

  const [isOpen, setIsOpen] = useState(false)
  const [selectedWheel, setSelectedWheel] = useState<AggregatedSpinWheel | null>(null)
  const [showResultPopup, setShowResultPopup] = useState(false)
  const [spinResult, setSpinResult] = useState<{ result: SpinResult; wedge: SpinWheelWedge } | null>(null)
  
  // Track if auto-show has been triggered this session
  const autoShowTriggeredRef = useRef(false)
  // Track if popup was manually triggered (bypass cooldown)
  const bypassCooldownRef = useRef(false)

  // Check if cooldown is active
  const isCooldownActive = useCallback((): boolean => {
    if (bypassCooldownRef.current) {
      return false
    }
    
    const lastClosed = Cookies.get(COOLDOWN_COOKIE)
    if (!lastClosed) {
      return false
    }
    
    const lastClosedTime = new Date(lastClosed).getTime()
    const now = Date.now()
    return now - lastClosedTime < COOLDOWN_MS
  }, [])

  // Set cooldown cookie
  const setCooldown = useCallback(() => {
    Cookies.set(COOLDOWN_COOKIE, new Date().toISOString(), { 
      expires: 1, // 1 day
      path: "/" 
    })
  }, [])

  // Clear cooldown (after spin completion)
  const clearCooldown = useCallback(() => {
    Cookies.remove(COOLDOWN_COOKIE, { path: "/" })
  }, [])

  // Emit custom event
  const emitEvent = useCallback((eventName: string, detail?: Record<string, unknown>) => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent(eventName, { detail }))
    }
  }, [])

  // Open popup with a specific wheel
  const openPopup = useCallback((wheel: AggregatedSpinWheel, bypass = false) => {
    bypassCooldownRef.current = bypass
    setSelectedWheel(wheel)
    setIsOpen(true)
    emitEvent("zunado:spin-wheel-opened", { spinWheelId: wheel.spinWheelId })
  }, [emitEvent])

  // Close popup
  const closePopup = useCallback((didSpin = false) => {
    setIsOpen(false)
    setSelectedWheel(null)
    setShowResultPopup(false)
    setSpinResult(null)
    bypassCooldownRef.current = false

    if (!didSpin) {
      // Set cooldown if user closed without spinning
      setCooldown()
    } else {
      // Clear cooldown and refresh if user spun
      clearCooldown()
      refresh()
    }

    emitEvent("zunado:spin-wheel-closed")
  }, [setCooldown, clearCooldown, refresh, emitEvent])

  // Handle spin result
  const handleSpinResult = useCallback((result: SpinResult, wedge: SpinWheelWedge) => {
    setSpinResult({ result, wedge })
    setShowResultPopup(true)
    
    // Update remaining spins in selected wheel
    if (selectedWheel) {
      setSelectedWheel({
        ...selectedWheel,
        remainingSpins: result.remainingSpins,
        spinsUsed: selectedWheel.spinsUsed + 1,
      })
    }
  }, [selectedWheel])

  // Handle result popup close
  const handleResultClose = useCallback(() => {
    setShowResultPopup(false)
    setSpinResult(null)
    
    // Emit completed event
    if (selectedWheel) {
      emitEvent("zunado:spin-wheel-completed", { spinWheelId: selectedWheel.spinWheelId })
    }
    
    // If no more spins, close the wheel popup
    if (selectedWheel && selectedWheel.remainingSpins <= 1) {
      closePopup(true)
    }
  }, [selectedWheel, closePopup, emitEvent])

  // Handle spin again
  const handleSpinAgain = useCallback(() => {
    setShowResultPopup(false)
    setSpinResult(null)
  }, [])

  // Auto-show popup after authentication
  useEffect(() => {
    // Skip if already triggered, loading, or not authenticated
    if (autoShowTriggeredRef.current || authLoading || wheelsLoading) {
      return
    }

    if (!isAuthenticated || !hasAvailableSpins || availableWheels.length === 0) {
      return
    }

    // Check cooldown
    if (isCooldownActive()) {
      console.log("[SpinWheelPopupManager] Cooldown active, skipping auto-show")
      return
    }

    // Mark as triggered
    autoShowTriggeredRef.current = true

    // Show after delay
    const timer = setTimeout(() => {
      const firstWheel = availableWheels[0]
      if (firstWheel) {
        console.log("[SpinWheelPopupManager] Auto-showing spin wheel popup")
        openPopup(firstWheel, false)
      }
    }, AUTO_SHOW_DELAY_MS)

    return () => clearTimeout(timer)
  }, [isAuthenticated, authLoading, wheelsLoading, hasAvailableSpins, availableWheels, isCooldownActive, openPopup])

  // Reset auto-show trigger when user logs out
  useEffect(() => {
    if (!isAuthenticated) {
      autoShowTriggeredRef.current = false
    }
  }, [isAuthenticated])

  // Listen for external trigger events
  useEffect(() => {
    if (typeof window === "undefined") return

    const handleExternalTrigger = (event: Event) => {
      const customEvent = event as SpinWheelCheckEvent
      const { spinWheelId, bypassCooldown } = customEvent.detail || {}

      console.log("[SpinWheelPopupManager] External trigger received:", customEvent.detail)

      if (!hasAvailableSpins || availableWheels.length === 0) {
        console.log("[SpinWheelPopupManager] No available spins")
        return
      }

      // Find specific wheel or use first available
      let targetWheel: AggregatedSpinWheel | undefined
      if (spinWheelId) {
        targetWheel = availableWheels.find((w) => w.spinWheelId === spinWheelId)
      }
      targetWheel = targetWheel || availableWheels[0]

      if (targetWheel) {
        openPopup(targetWheel, bypassCooldown ?? true)
      }
    }

    window.addEventListener("zunado:spin-wheel-check", handleExternalTrigger)
    
    return () => {
      window.removeEventListener("zunado:spin-wheel-check", handleExternalTrigger)
    }
  }, [availableWheels, hasAvailableSpins, openPopup])

  // Don't render anything if not authenticated or no wheels
  if (!isAuthenticated || !selectedWheel) {
    return null
  }

  return (
    <>
      <Dialog open={isOpen && !showResultPopup} onOpenChange={(open) => !open && closePopup(false)}>
        <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto p-0 bg-transparent border-none">
          <AnimatePresence mode="wait">
            {isOpen && selectedWheel && (
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                <Card className="relative overflow-hidden bg-gradient-to-br from-card/95 via-card/90 to-primary/10 backdrop-blur-xl border-2 border-primary/30">
                  {/* Close button */}
                  <button
                    onClick={() => closePopup(false)}
                    className="absolute top-4 right-4 z-50 p-2 rounded-full bg-black/40 hover:bg-black/60 transition-colors"
                  >
                    <X className="w-5 h-5 text-white" />
                  </button>

                  {/* Header */}
                  <div className="p-6 pb-0 text-center">
                    <motion.div
                      initial={{ y: -20, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ delay: 0.1 }}
                    >
                      <Badge variant="secondary" className="mb-3 px-4 py-2">
                        <Gift className="w-4 h-4 mr-2" />
                        {selectedWheel.remainingSpins} Spin{selectedWheel.remainingSpins !== 1 ? 's' : ''} Available!
                      </Badge>
                      <h2 className="text-2xl md:text-3xl font-bold font-display tracking-tight">
                        <span className="bg-gradient-to-r from-primary via-purple-400 to-secondary bg-clip-text text-transparent">
                          {selectedWheel.spinWheelName || "Spin & Win!"}
                        </span>
                      </h2>
                      {selectedWheel.description && (
                        <p className="text-muted-foreground mt-2 text-sm">
                          {selectedWheel.description}
                        </p>
                      )}
                    </motion.div>
                  </div>

                  {/* Wheel */}
                  <div className="p-4">
                    <SpinWheelPlayer
                      spinWheelId={selectedWheel.spinWheelId}
                      remainingSpins={selectedWheel.remainingSpins}
                      onSpinResult={handleSpinResult}
                      onSpinFinished={() => {}}
                      onError={(err) => console.error("[SpinWheelPopupManager] Error:", err)}
                    />
                  </div>

                  {/* Source info */}
                  {selectedWheel.sourceTitles.length > 0 && (
                    <div className="px-6 pb-4 text-center">
                      <p className="text-xs text-muted-foreground">
                        <Sparkles className="w-3 h-3 inline mr-1" />
                        From: {selectedWheel.sourceTitles.join(", ")}
                      </p>
                    </div>
                  )}
                </Card>
              </motion.div>
            )}
          </AnimatePresence>
        </DialogContent>
      </Dialog>

      {/* Result popup */}
      <SpinResultPopup
        isOpen={showResultPopup}
        onClose={handleResultClose}
        wedge={spinResult?.wedge || null}
        remainingSpins={selectedWheel?.remainingSpins ? selectedWheel.remainingSpins - 1 : 0}
        onSpinAgain={handleSpinAgain}
      />
    </>
  )
}
