"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import type { Game } from "@/lib/data"
import { Info, Zap, Smartphone, Monitor, Coins, Banknote } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogClose } from "@/components/ui/dialog"
import { X } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { useCoinType } from "@/hooks/use-coin-type"
import { useAuth } from "@/lib/auth-context"
import { LoginRequiredScreen } from "@/components/login-required-screen"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useGameLauncher } from "@/hooks/use-game-launcher"

interface GameDetailModalProps {
  game: Game
  open: boolean
  onOpenChange: (open: boolean) => void
}

const InfoDetail: React.FC<{ label: string; value: string | React.ReactNode; info?: boolean }> = ({ label, value, info = false }) => (
    <div className="bg-muted/50 p-3 rounded-lg text-center">
        <div className="flex items-center justify-center space-x-1">
            <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">{label}</h4>
            {info && <Info className="w-3 h-3 text-muted-foreground" />}
        </div>
        <p className="text-sm sm:text-base font-bold text-foreground mt-1">{value}</p>
    </div>
)

const GameDetailModal: React.FC<GameDetailModalProps> = ({ game, open, onOpenChange }) => {
    const [coinType, setCoinType] = useCoinType()
    const [isImageLoaded, setIsImageLoaded] = useState(false)
    const router = useRouter()
    const { isAuthenticated } = useAuth()
    const { launchGame } = useGameLauncher()

    useEffect(() => {
        if (open && game.slug) {
            const route = game.type === 'table' ? `/table-games/${game.slug}` 
                        : game.type === 'arcade' ? `/arcade/${game.slug}` 
                        : `/slots/${game.slug}`
            router.prefetch(route)
        }
    }, [open, game.slug, game.type, router])

    const handlePlayClick = () => {
        onOpenChange(false)
        const gameId = game.id || game.slug
        launchGame(gameId, game.title, game.provider, game.imageUrl, game.type)
    }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[100vh] p-0 overflow-hidden bg-card rounded-2xl shadow-2xl border-none flex flex-col !top-[50%] !left-[50%] !translate-x-[-50%] !translate-y-[-50%] gap-09">
        {/* Close button - always visible */}
        <DialogClose asChild>
          <button className="absolute top-4 right-4 z-50 rounded-full p-2 bg-background/95 backdrop-blur-sm border-2 border-border/80 hover:bg-background hover:scale-105 transition-all shadow-lg hover:shadow-xl">
            <X className="h-4 w-4" />
            <span className="sr-only">Close</span>
          </button>
        </DialogClose>

        <div className="relative w-full h-48 sm:h-64 bg-muted flex-shrink-0">
          {!isImageLoaded && <div className="absolute inset-0 animate-pulse"></div>}
          <img
            src={game.imageUrl || "/placeholder.svg"}
            alt={game.title}
            className={`w-full h-full object-cover transition-opacity duration-500 ${isImageLoaded ? 'opacity-100' : 'opacity-0'}`}
            onLoad={() => setIsImageLoaded(true)}
          />
        </div>

        <div className="flex flex-col flex-1 min-h-0">
          <div className="flex-1 mx-1">
            <ScrollArea className="h-[40vh] xl:h-auto">
              <div className="px-4 space-y-6">
                <div className="p-2 sm:pt-1 sm:p-8 md:pt-6">
                  <div className="text-center">
                    <DialogTitle className="text-2xl sm:text-3xl font-bold font-display tracking-tight text-foreground">{game.title}</DialogTitle>
                    <p className="mt-2 mb-3 text-muted-foreground">Play this awesome game and win great prizes!</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <InfoDetail label="Top Prize" value="GC 8,373,000,000" />
                    <InfoDetail label="Min / Max" value="GC 50 / GC 500,000" info />
                    <InfoDetail label="Volatility" info value={
                      <span className="flex justify-center items-center text-orange-400 gap-0.5">
                        <Zap className="w-5 h-5" />
                        <Zap className="w-5 h-5" />
                        <Zap className="w-5 h-5" />
                      </span>
                    } />
                    <InfoDetail label="Orientation" value={
                      <span className="flex justify-center items-center text-orange-400 gap-2">
                        <Smartphone className="w-5 h-5" />
                        <Monitor className="w-5 h-5" />
                      </span>
                    } />
                  </div>
                </div>
              </div>
            </ScrollArea>
          </div>

          {/* Fixed bottom section */}
          <div className="p-6 pt-4 border-t border-border/50 bg-background">
            {!isAuthenticated ? (
              <div className="space-y-4">
                <div className="text-center space-y-2">
                  <h3 className="text-lg font-semibold text-foreground">Please Login to Play</h3>
                  <p className="text-sm text-muted-foreground">You need to be logged in to play this game</p>
                </div>
                <div className="space-y-3">
                  <Button  
                    size="lg" 
                    className="w-full h-12 text-lg"
                    onClick={() => {
                      onOpenChange(false)
                      // Redirect back to current page after login
                      const currentPath = window.location.pathname
                      router.push(`/login?redirect=${encodeURIComponent(currentPath)}`)
                    }}
                  >
                    Login
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="bg-muted rounded-full p-1 flex">
                  <button 
                    onClick={() => setCoinType('GC')}
                    className={`w-1/2 py-2 text-sm font-display font-bold tracking-tight rounded-full transition-colors flex items-center justify-center gap-2 cursor-pointer ${coinType === 'GC' ? 'bg-background text-foreground shadow' : 'text-muted-foreground'}`}
                  >
                    <Coins className={`h-4 w-4 ${coinType === 'GC' ? 'text-amber-500' : ''}`} />
                    <span className="inline sm:hidden">GC</span>
                    <span className="hidden sm:inline">Gold Coins</span>
                  </button>
                  <button 
                    onClick={() => setCoinType('SC')}
                    className={`w-1/2 py-2 text-sm font-display font-bold tracking-tight rounded-full transition-colors flex items-center justify-center gap-2 cursor-pointer ${coinType === 'SC' ? 'bg-background text-foreground shadow' : 'text-muted-foreground'}`}
                  >
                    <Banknote className={`h-4 w-4 ${coinType === 'SC' ? 'text-emerald-500' : ''}`} />
                    <span className="inline sm:hidden">SC</span>
                    <span className="hidden sm:inline">Sweepstakes Coins</span>
                  </button>
                </div>
                
                <div className="relative h-16">
                  <AnimatePresence>
                    {coinType === 'GC' ? (
                      <motion.button 
                        key="gc-button"
                        initial={{ opacity: 0, scale: 0.9, y: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: -10 }}
                        transition={{ 
                          type: "spring", 
                          stiffness: 500, 
                          damping: 20,
                          opacity: { duration: 0.2 }
                        }}
                        className="w-full cursor-pointer bg-gradient-to-b from-amber-400 to-amber-600 text-white font-display font-bold tracking-tight rounded-xl py-3 text-center hover:opacity-90 transition-opacity border-none border-none shadow-[inset_0_0_0_1px_rgba(0,0,0,0.1)] dark:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.25)]"
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        style={{ position: 'absolute', top: 0, left: 0, right: 0 }}
                        onClick={handlePlayClick}
                      >
                        <span className="block text-xl font-bold tracking-wider">PLAY</span>
                        <span className="block text-xs font-semibold opacity-80">WITH GOLD COINS</span>
                      </motion.button>
                    ) : (
                      <motion.button 
                        key="sc-button"
                        initial={{ opacity: 0, scale: 0.9, y: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: -10 }}
                        transition={{ 
                          type: "spring", 
                          stiffness: 500, 
                          damping: 20,
                          opacity: { duration: 0.2 }
                        }}
                        className="w-full cursor-pointer bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-display font-bold tracking-tight rounded-xl py-3 text-center hover:opacity-90 transition-opacity border-none border-none shadow-[inset_0_0_0_1px_rgba(0,0,0,0.1)] dark:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.25)]"
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        style={{ position: 'absolute', top: 0, left: 0, right: 0 }}
                        onClick={handlePlayClick}
                      >
                        <span className="block text-xl font-bold tracking-wider">PLAY</span>
                        <span className="block text-xs font-semibold opacity-80">WITH SWEEPSTAKES COINS</span>
                      </motion.button>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default GameDetailModal
