"use client"

import { useState, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { SpinWheelPlayer, SpinResultPopup } from "@/components/spin-wheel"
import { useSpinWheels, AggregatedSpinWheel } from "@/hooks/useSpinWheels"
import { SpinResult, SpinWheelWedge } from "corebridge"
import { 
  Clock, 
  Gift, 
  Sparkles, 
  Trophy, 
  ChevronLeft,
  ChevronRight,
  Loader2,
  RefreshCw,
  AlertCircle
} from "lucide-react"
import { formatDistanceToNow } from "date-fns"

export function WheelPageClient() {
  const { 
    availableWheels, 
    isLoading, 
    error, 
    refresh, 
    hasAvailableSpins, 
    totalAvailableSpins 
  } = useSpinWheels()
  
  const [selectedWheelIndex, setSelectedWheelIndex] = useState(0)
  const [showResultPopup, setShowResultPopup] = useState(false)
  const [spinResult, setSpinResult] = useState<{ result: SpinResult; wedge: SpinWheelWedge } | null>(null)
  
  // Get currently selected wheel
  const selectedWheel = availableWheels[selectedWheelIndex] as AggregatedSpinWheel | undefined

  // Handle spin result callback
  const handleSpinResult = useCallback((result: SpinResult, wedge: SpinWheelWedge) => {
    console.log('[WheelPageClient] Spin result received:', result, wedge)
    setSpinResult({ result, wedge })
    setShowResultPopup(true)
  }, [])

  // Handle spin finished callback
  const handleSpinFinished = useCallback(() => {
    console.log('[WheelPageClient] Spin animation finished')
  }, [])

  // Handle spin again
  const handleSpinAgain = useCallback(() => {
    setShowResultPopup(false)
    setSpinResult(null)
  }, [])

  // Handle close result popup
  const handleCloseResult = useCallback(() => {
    setShowResultPopup(false)
    setSpinResult(null)
    // Refresh to get updated spin counts
    refresh()
  }, [refresh])

  // Handle wheel navigation
  const goToPreviousWheel = useCallback(() => {
    setSelectedWheelIndex((prev) => Math.max(0, prev - 1))
  }, [])

  const goToNextWheel = useCallback(() => {
    setSelectedWheelIndex((prev) => Math.min(availableWheels.length - 1, prev + 1))
  }, [availableWheels.length])

  // Loading state
  if (isLoading) {
    return (
      <div className="w-full max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <Skeleton className="h-8 w-48 mx-auto mb-4" />
          <Skeleton className="h-12 w-80 mx-auto mb-2" />
          <Skeleton className="h-6 w-64 mx-auto" />
        </div>
        <div className="flex justify-center">
          <Skeleton className="w-full max-w-[500px] aspect-square rounded-full" />
        </div>
      </div>
    )
  }

  // Error state
  if (error) {
    return (
      <div className="w-full max-w-6xl mx-auto">
        <Card className="p-8 text-center">
          <AlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
          <h2 className="text-xl font-bold mb-2">Failed to Load Spin Wheels</h2>
          <p className="text-muted-foreground mb-4">{error}</p>
          <Button onClick={refresh}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Try Again
          </Button>
        </Card>
      </div>
    )
  }

  // No available spins state
  if (!hasAvailableSpins || availableWheels.length === 0) {
    return (
      <div className="w-full max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <Card className="p-8 text-center bg-card/50 backdrop-blur-sm border-2 border-primary/20">
            <Gift className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-2xl font-bold font-display tracking-tight mb-2">
              No Spins Available
            </h2>
            <p className="text-muted-foreground max-w-md mx-auto mb-6">
              You don't have any spin wheel rewards available right now. 
              Check back later or complete activities to earn spins!
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button onClick={refresh} variant="outline">
                <RefreshCw className="w-4 h-4 mr-2" />
                Refresh
              </Button>
              <Button asChild>
                <a href="/promotions">
                  <Trophy className="w-4 h-4 mr-2" />
                  View Promotions
                </a>
              </Button>
            </div>
          </Card>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="w-full max-w-6xl mx-auto">
      {/* Header */}
      <div className="text-center mb-8">
        <motion.div 
          initial={{ opacity: 0, y: -20 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ duration: 0.6 }}
        >
          <Badge variant="secondary" className="mb-4 px-4 py-2 text-sm font-inter">
            <Gift className="w-4 h-4 mr-2" />
            {totalAvailableSpins} {totalAvailableSpins === 1 ? "Spin" : "Spins"} Available
          </Badge>
          <h1 className="text-5xl md:text-6xl font-bold mb-2 text-balance">
            <span className="bg-gradient-to-r from-primary font-display tracking-tighter via-primary/80 to-purple-500 bg-clip-text text-transparent">
              Win Amazing Prizes!
            </span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto text-pretty">
            {selectedWheel?.description || "Spin the wheel and discover exciting rewards waiting for you!"}
          </p>
        </motion.div>
      </div>

      {/* Wheel selector (if multiple wheels) */}
      {availableWheels.length > 1 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="flex items-center justify-center gap-4 mb-6"
        >
          <Button
            variant="outline"
            size="icon"
            onClick={goToPreviousWheel}
            disabled={selectedWheelIndex === 0}
          >
            <ChevronLeft className="w-5 h-5" />
          </Button>
          
          <div className="flex gap-2">
            {availableWheels.map((wheel, index) => (
              <button
                key={wheel.spinWheelId}
                onClick={() => setSelectedWheelIndex(index)}
                className={`w-3 h-3 rounded-full transition-all ${
                  index === selectedWheelIndex 
                    ? "bg-primary scale-125" 
                    : "bg-muted-foreground/30 hover:bg-muted-foreground/50"
                }`}
              />
            ))}
          </div>
          
          <Button
            variant="outline"
            size="icon"
            onClick={goToNextWheel}
            disabled={selectedWheelIndex === availableWheels.length - 1}
          >
            <ChevronRight className="w-5 h-5" />
          </Button>
        </motion.div>
      )}

      <div className="grid xl:grid-cols-[1fr_400px] gap-8 items-start">
        {/* Main wheel area */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <Card className="p-4 md:p-8 bg-card/50 backdrop-blur-sm border-2 border-primary/20">
            <AnimatePresence mode="wait">
              {selectedWheel && (
                <motion.div
                  key={selectedWheel.spinWheelId}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  <SpinWheelPlayer
                    spinWheelId={selectedWheel.spinWheelId}
                    remainingSpins={selectedWheel.remainingSpins}
                    onSpinResult={handleSpinResult}
                    onSpinFinished={handleSpinFinished}
                    onError={(err) => console.error('[WheelPageClient] Error:', err)}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </Card>
        </motion.div>

        {/* Sidebar info */}
        <div className="space-y-6">
          {/* Current wheel info */}
          {selectedWheel && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
            >
              <Card className="p-6 bg-card/50 backdrop-blur-sm border-2 border-primary/20 gap-0">
                <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-primary/50" />
                  {selectedWheel.spinWheelName || "Spin Wheel"}
                </h3>
                
                <div className="space-y-3">
                  <div className="bg-muted/50 rounded-lg p-4 border border-border">
                    <div className="flex items-start gap-2">
                      <Gift className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-sm font-semibold mb-1">
                          {selectedWheel.remainingSpins} SPIN{selectedWheel.remainingSpins !== 1 ? 'S' : ''} REMAINING
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {selectedWheel.sourceTitles.length > 0 
                            ? `From: ${selectedWheel.sourceTitles.join(', ')}`
                            : "Spin to win amazing prizes!"
                          }
                        </p>
                      </div>
                    </div>
                  </div>

                  {selectedWheel.earliestExpiresAt && (
                    <div className="bg-muted/50 rounded-lg p-4 border border-border">
                      <div className="flex items-start gap-2">
                        <Clock className="w-4 h-4 text-yellow-500 mt-0.5 flex-shrink-0" />
                        <div>
                          <p className="text-sm font-semibold mb-1">EXPIRES SOON</p>
                          <p className="text-xs text-muted-foreground">
                            {formatDistanceToNow(new Date(selectedWheel.earliestExpiresAt), { addSuffix: true })}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </Card>
            </motion.div>
          )}

          {/* All wheels overview */}
          {availableWheels.length > 1 && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.5 }}
            >
              <Card className="p-6 bg-card/50 backdrop-blur-sm border-2 border-primary/20">
                <h3 className="text-lg font-bold mb-4">Your Spin Wheels</h3>
                <div className="space-y-2">
                  {availableWheels.map((wheel, index) => (
                    <button
                      key={wheel.spinWheelId}
                      onClick={() => setSelectedWheelIndex(index)}
                      className={`w-full text-left p-3 rounded-lg border transition-all ${
                        index === selectedWheelIndex
                          ? "bg-primary/10 border-primary"
                          : "bg-muted/30 border-border hover:bg-muted/50"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-sm">
                          {wheel.spinWheelName || `Wheel ${index + 1}`}
                        </span>
                        <Badge variant="secondary" className="text-xs">
                          {wheel.remainingSpins} spin{wheel.remainingSpins !== 1 ? 's' : ''}
                        </Badge>
                      </div>
                    </button>
                  ))}
                </div>
              </Card>
            </motion.div>
          )}

          {/* Tips section */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.6 }}
          >
            <Card className="p-6 bg-card/50 backdrop-blur-sm border-2 border-primary/20">
              <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-primary" />
                How It Works
              </h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <span className="text-primary font-bold">1.</span>
                  Click "Spin the Wheel" to start
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary font-bold">2.</span>
                  Watch the wheel spin and land on your prize
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary font-bold">3.</span>
                  Claim your reward instantly!
                </li>
              </ul>
            </Card>
          </motion.div>
        </div>
      </div>

      {/* Result popup */}
      <SpinResultPopup
        isOpen={showResultPopup}
        onClose={handleCloseResult}
        wedge={spinResult?.wedge || null}
        remainingSpins={selectedWheel?.remainingSpins || 0}
        onSpinAgain={handleSpinAgain}
      />
    </div>
  )
}

export default WheelPageClient
