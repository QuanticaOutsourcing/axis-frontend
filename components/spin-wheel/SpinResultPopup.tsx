"use client"

import { useMemo } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { SpinWheelWedge, WedgeReward } from "corebridge"
import { 
  Coins, 
  Gift, 
  Sparkles, 
  Star, 
  RefreshCw, 
  Trophy,
  Percent,
  Gamepad2,
  Award,
  X
} from "lucide-react"
import Link from "next/link"

// Enum matching backend WedgeType
enum WedgeType {
  CURRENCY = 'CURRENCY',
  VIP_POINTS = 'VIP_POINTS',
  MULTIPLIER = 'MULTIPLIER',
  TRY_AGAIN = 'TRY_AGAIN',
  NO_PRIZE = 'NO_PRIZE',
  BADGES = 'BADGES',
  FREE_SPINS = 'FREE_SPINS',
  GAMES = 'GAMES',
  COIN_PACKAGES = 'COIN_PACKAGES',
}

interface SpinResultPopupProps {
  isOpen: boolean
  onClose: () => void
  wedge: SpinWheelWedge | null
  remainingSpins?: number
  onSpinAgain?: () => void
}

// Get icon based on reward type
function getRewardIcon(type: string | undefined) {
  switch (type) {
    case WedgeType.CURRENCY:
      return Coins
    case WedgeType.VIP_POINTS:
      return Star
    case WedgeType.MULTIPLIER:
      return Percent
    case WedgeType.FREE_SPINS:
      return RefreshCw
    case WedgeType.GAMES:
      return Gamepad2
    case WedgeType.BADGES:
      return Award
    case WedgeType.TRY_AGAIN:
    case WedgeType.NO_PRIZE:
      return RefreshCw
    case WedgeType.COIN_PACKAGES:
      return Gift
    default:
      return Gift
  }
}

// Check if it's a winning result
function isWinningResult(type: string | undefined): boolean {
  return type !== WedgeType.TRY_AGAIN && type !== WedgeType.NO_PRIZE
}

export function SpinResultPopup({
  isOpen,
  onClose,
  wedge,
  remainingSpins = 0,
  onSpinAgain,
}: SpinResultPopupProps) {
  const reward = wedge?.reward as WedgeReward | undefined
  const rewardType = reward?.type as string | undefined
  const isWin = useMemo(() => isWinningResult(rewardType), [rewardType])
  const RewardIcon = useMemo(() => getRewardIcon(rewardType), [rewardType])

  // Format reward display text
  const rewardDisplay = useMemo(() => {
    if (!reward) return { title: "No Prize", subtitle: "" }
    
    switch (rewardType) {
      case WedgeType.CURRENCY:
        const sc = reward.currencies?.currency_1 || 0
        const gc = reward.currencies?.currency_2 || 0
        const parts = []
        if (sc > 0) parts.push(`${sc.toLocaleString()} SC`)
        if (gc > 0) parts.push(`${gc.toLocaleString()} GC`)
        return {
          title: parts.length > 0 ? parts.join(" + ") : reward.display_text || "Coins",
          subtitle: "Added to your balance!",
        }
        
      case WedgeType.VIP_POINTS:
        return {
          title: `${reward.vip_points?.amount || 0} VIP Points`,
          subtitle: "Added to your VIP status!",
        }
        
      case WedgeType.MULTIPLIER:
        return {
          title: `${reward.multiplier?.value || 2}x Multiplier`,
          subtitle: reward.multiplier?.applies_to || "Applied to next purchase!",
        }
        
      case WedgeType.FREE_SPINS:
        return {
          title: `${reward.free_spins?.spins || 0} Free Spins`,
          subtitle: reward.free_spins?.game_id 
            ? "Available in selected game!" 
            : "Available now!",
        }
        
      case WedgeType.BADGES:
        return {
          title: "New Badge Unlocked!",
          subtitle: reward.badges?.[0]?.name || "Check your profile!",
        }
        
      case WedgeType.GAMES:
        return {
          title: "Game Access Unlocked!",
          subtitle: "New game available to play!",
        }
        
      case WedgeType.COIN_PACKAGES:
        return {
          title: "Coin Package Won!",
          subtitle: "Check your rewards!",
        }
        
      case WedgeType.TRY_AGAIN:
        return {
          title: "Try Again!",
          subtitle: "Better luck next time!",
        }
        
      case WedgeType.NO_PRIZE:
        return {
          title: "No Prize",
          subtitle: "Better luck next time!",
        }
        
      default:
        return {
          title: reward.display_text || "Prize Won!",
          subtitle: reward.description || "",
        }
    }
  }, [reward, rewardType])

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md overflow-hidden p-0 bg-transparent border-none">
        <AnimatePresence mode="wait">
          {isOpen && (
            <motion.div
              initial={{ scale: 0.8, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.8, opacity: 0, y: 20 }}
              transition={{ duration: 0.3, type: "spring", stiffness: 200 }}
            >
              <Card className={`relative overflow-hidden ${
                isWin 
                  ? "bg-gradient-to-br from-primary/20 via-purple-600/20 to-secondary/20" 
                  : "bg-gradient-to-br from-gray-800/80 to-gray-900/80"
              } backdrop-blur-xl border-2 ${isWin ? "border-primary/40" : "border-gray-700"}`}>
                
                {/* Top image from reward config */}
                {reward?.top_image_url && (
                  <div className="w-full h-32 overflow-hidden">
                    <img 
                      src={reward.top_image_url} 
                      alt="Result"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}

                {/* Close button */}
                <button
                  onClick={onClose}
                  className="absolute top-4 right-4 z-10 p-2 rounded-full bg-black/40 hover:bg-black/60 transition-colors"
                >
                  <X className="w-4 h-4 text-white" />
                </button>

                <div className="p-6 text-center">
                  {/* Animated icon */}
                  <motion.div
                    initial={{ scale: 0, rotate: -180 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ delay: 0.1, type: "spring", stiffness: 200, damping: 10 }}
                    className="mb-4"
                  >
                    <motion.div
                      animate={isWin ? {
                        y: [0, -10, 0],
                        rotate: [0, 5, -5, 0],
                      } : {}}
                      transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                      className={`inline-flex items-center justify-center w-20 h-20 rounded-full ${
                        isWin ? "bg-gradient-to-br from-primary to-purple-600" : "bg-gray-700"
                      }`}
                    >
                      <RewardIcon className="w-10 h-10 text-white" />
                    </motion.div>
                  </motion.div>

                  {/* Title */}
                  <motion.h2
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="text-2xl font-bold font-display tracking-tight mb-2"
                  >
                    {isWin ? "Congratulations!" : "Oops!"}
                  </motion.h2>

                  {/* Prize display */}
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.3, type: "spring", stiffness: 150 }}
                    className={`text-3xl font-bold font-display tracking-tight mb-2 ${
                      isWin 
                        ? "bg-gradient-to-r from-primary via-purple-400 to-secondary bg-clip-text text-transparent" 
                        : "text-gray-400"
                    }`}
                  >
                    {rewardDisplay.title}
                  </motion.div>

                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4 }}
                    className="text-muted-foreground mb-6"
                  >
                    {rewardDisplay.subtitle}
                  </motion.p>

                  {/* Currency breakdown for CURRENCY type */}
                  {rewardType === WedgeType.CURRENCY && reward?.currencies && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.5 }}
                      className="flex justify-center gap-4 mb-6"
                    >
                      {reward.currencies.currency_1 && reward.currencies.currency_1 > 0 && (
                        <Badge variant="secondary" className="px-4 py-2 text-lg">
                          <Coins className="w-5 h-5 mr-2 text-green-400" />
                          {reward.currencies.currency_1.toLocaleString()} SC
                        </Badge>
                      )}
                      {reward.currencies.currency_2 && reward.currencies.currency_2 > 0 && (
                        <Badge variant="secondary" className="px-4 py-2 text-lg">
                          <Coins className="w-5 h-5 mr-2 text-yellow-400" />
                          {reward.currencies.currency_2.toLocaleString()} GC
                        </Badge>
                      )}
                    </motion.div>
                  )}

                  {/* Sparkle decorations for wins */}
                  {isWin && (
                    <>
                      {[...Array(6)].map((_, i) => (
                        <motion.div
                          key={`sparkle-${i}`}
                          className="absolute"
                          style={{
                            left: `${10 + i * 15}%`,
                            top: "30%",
                          }}
                          animate={{
                            y: [0, -15, 0],
                            opacity: [0, 1, 0],
                            scale: [0, 1, 0],
                          }}
                          transition={{
                            duration: 2,
                            delay: 0.5 + i * 0.1,
                            repeat: Infinity,
                            repeatDelay: 1,
                          }}
                        >
                          <Sparkles className="w-4 h-4 text-primary" />
                        </motion.div>
                      ))}
                    </>
                  )}

                  {/* Action buttons */}
                  <div className="flex flex-col gap-3">
                    {/* CTA button from reward config */}
                    {reward?.cta_link && reward?.cta_text && (
                      <Link href={reward.cta_link}>
                        <Button 
                          className="w-full bg-gradient-to-r from-primary to-purple-600 hover:from-primary/90 hover:to-purple-600/90"
                          size="lg"
                        >
                          {reward.cta_text}
                        </Button>
                      </Link>
                    )}

                    {/* Spin again button */}
                    {remainingSpins > 0 && onSpinAgain && (
                      <Button
                        onClick={() => {
                          onClose()
                          onSpinAgain()
                        }}
                        variant="outline"
                        size="lg"
                        className="w-full"
                      >
                        <RefreshCw className="w-5 h-5 mr-2" />
                        Spin Again ({remainingSpins} left)
                      </Button>
                    )}

                    {/* Close button */}
                    {(!reward?.cta_link || !reward?.cta_text) && (
                      <Button
                        onClick={onClose}
                        variant={isWin ? "outline" : "default"}
                        size="lg"
                        className="w-full"
                      >
                        {isWin ? "Claim Reward" : "Close"}
                      </Button>
                    )}
                  </div>

                  {/* Terms and conditions */}
                  {reward?.terms_and_conditions && (
                    <motion.p
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.6 }}
                      className="mt-4 text-xs text-muted-foreground"
                    >
                      {reward.terms_and_conditions}
                    </motion.p>
                  )}
                </div>

                {/* Pulsing border effect for wins */}
                {isWin && (
                  <motion.div
                    className="absolute inset-0 rounded-lg pointer-events-none"
                    animate={{
                      boxShadow: [
                        "0 0 20px rgba(254,19,156,0.2)",
                        "0 0 40px rgba(254,19,156,0.4)",
                        "0 0 20px rgba(254,19,156,0.2)",
                      ],
                    }}
                    transition={{ duration: 2, repeat: Infinity }}
                  />
                )}
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  )
}

export default SpinResultPopup
