"use client"

import { useState } from "react"
import { motion } from "framer-motion"

const SYMBOLS = ["🍒", "🍋", "🍊", "🍇", "💎", "7️⃣", "⭐", "🔔"]

interface SlotMachineProps {
  className?: string
  fullScreen?: boolean
}

export default function SlotMachine({ className = "", fullScreen = false }: SlotMachineProps) {
  const [spinning, setSpinning] = useState(false)
  const [reels, setReels] = useState([0, 1, 2])
  const [result, setResult] = useState<string>("")

  const getRandomIndex = () => Math.floor(Math.random() * SYMBOLS.length)

  const handleSpin = () => {
    if (spinning) return

    setSpinning(true)
    setResult("")

    // Spin for a random duration (2-4 seconds)
    const spinDuration = 2000 + Math.random() * 2000

    setTimeout(() => {
      const newReels = [getRandomIndex(), getRandomIndex(), getRandomIndex()]
      setReels(newReels)
      setSpinning(false)

      // Check for win
      if (newReels[0] === newReels[1] && newReels[1] === newReels[2]) {
        setResult("🎉 JACKPOT! 🎉")
      } else if (newReels[0] === newReels[1] || newReels[1] === newReels[2] || newReels[0] === newReels[2]) {
        setResult("✨ You Win! ✨")
      } else {
        setResult("Try Again!")
      }
    }, spinDuration)
  }

  if (fullScreen) {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className={`w-full h-[400px] sm:h-[500px] lg:h-[600px] rounded-2xl relative overflow-hidden ${className}`}
      >
        {/* Background - subtle gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-muted/30 via-muted/20 to-background">
          <div className="absolute inset-0 opacity-[0.02] dark:opacity-[0.05]">
            <div className="absolute inset-0" style={{
              backgroundImage: 'radial-gradient(circle at 20% 50%, hsl(var(--primary)) 0%, transparent 50%), radial-gradient(circle at 80% 50%, hsl(var(--primary)) 0%, transparent 50%)'
            }} />
          </div>
        </div>

        {/* Jackpot Display Bar */}
        <div className="absolute top-0 left-0 right-0 z-20 bg-card border-b border-border py-2 sm:py-3 px-2 sm:px-6 shadow-sm backdrop-blur-sm overflow-x-auto">
          <div className="flex justify-center gap-2 sm:gap-4 lg:gap-8 min-w-max mx-auto">
            <div className="flex flex-col items-center">
              <span className="text-[10px] sm:text-xs font-display font-bold tracking-tight text-muted-foreground uppercase">Mini</span>
              <span className="text-sm sm:text-base lg:text-lg font-display font-bold tracking-tight text-foreground">$25.00</span>
            </div>
            <div className="flex flex-col items-center">
              <span className="text-[10px] sm:text-xs font-display font-bold tracking-tight text-muted-foreground uppercase">Major</span>
              <span className="text-sm sm:text-base lg:text-lg font-display font-bold tracking-tight text-foreground">$375.00</span>
            </div>
            <div className="flex flex-col items-center bg-primary/10 dark:bg-primary/20 px-2 sm:px-4 py-0.5 sm:py-1 rounded-lg border border-primary/30">
              <span className="text-[10px] sm:text-xs font-display font-bold tracking-tight text-primary uppercase">Grand</span>
              <span className="text-base sm:text-lg lg:text-xl font-display font-bold tracking-tight text-primary">$12,500.00</span>
            </div>
            <div className="flex flex-col items-center">
              <span className="text-[10px] sm:text-xs font-display font-bold tracking-tight text-muted-foreground uppercase">Minor</span>
              <span className="text-sm sm:text-base lg:text-lg font-display font-bold tracking-tight text-foreground">$50.00</span>
            </div>
          </div>
        </div>

        {/* Main Game Area */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pt-3 sm:pt-16 lg:pt-20 pb-3 sm:pb-20 lg:pb-24 px-2 h-[300px] sm:h-auto">
          {/* Slot Machine Frame */}
          <div className="relative">
            {/* Decorative frame */}
            <div className="absolute -inset-2 sm:-inset-4 bg-gradient-to-br from-primary/20 via-primary/10 to-accent/20 dark:from-primary/30 dark:via-primary/20 dark:to-accent/30 rounded-2xl sm:rounded-3xl border border-border shadow-xl" />
            
            {/* Game Grid */}
            <div className="relative bg-card rounded-xl sm:rounded-2xl p-4 sm:p-6 lg:p-8 shadow-xl border border-border">
              {/* Result overlay */}
              {result && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="absolute inset-0 bg-background/90 backdrop-blur-sm rounded-xl sm:rounded-2xl flex items-center justify-center z-30"
                >
                  <motion.div
                    initial={{ scale: 0, rotate: -180 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: "spring", stiffness: 200, damping: 15 }}
                    className="text-3xl sm:text-4xl lg:text-6xl font-display font-bold tracking-tight text-primary px-2 text-center"
                  >
                    {result}
                  </motion.div>
                </motion.div>
              )}
              
              <div className="flex gap-2 sm:gap-3 lg:gap-4 justify-center items-center relative z-10">
                {reels.map((reelIndex, i) => (
                  <Reel
                    key={i}
                    symbol={SYMBOLS[reelIndex]}
                    spinning={spinning}
                    delay={i * 0.1}
                    large={true}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Control Panel */}
        <div className="absolute rounded-b-2xl overflow-hidden bottom-0 left-0 right-0 bg-card/95 backdrop-blur-sm border-t border-border py-2 sm:py-3 lg:py-4 px-2 sm:px-4 lg:px-6 z-20">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4 max-w-6xl mx-auto">
            {/* Left Side - Info */}
            <div className="flex items-center gap-3 sm:gap-4 lg:gap-6 order-2 sm:order-1">
              <div className="flex flex-col items-start">
                <span className="text-[10px] sm:text-xs text-muted-foreground font-display font-bold tracking-tight uppercase">Credit</span>
                <span className="text-sm sm:text-base lg:text-lg font-display font-bold tracking-tight text-foreground">$100,000.00</span>
              </div>
              <div className="flex flex-col items-start">
                <span className="text-[10px] sm:text-xs text-muted-foreground font-display font-bold tracking-tight uppercase">Bet</span>
                <span className="text-sm sm:text-base lg:text-lg font-display font-bold tracking-tight text-foreground">$2.50</span>
              </div>
            </div>

            {/* Center - Spin Button */}
            <motion.button
              onClick={handleSpin}
              disabled={spinning}
              whileHover={{ scale: spinning ? 1 : 1.05 }}
              whileTap={{ scale: spinning ? 1 : 0.95 }}
              className={`relative py-2 sm:py-3 lg:py-4 px-8 sm:px-10 lg:px-12 rounded-full font-display font-bold tracking-tight text-base sm:text-lg lg:text-xl transition-all shadow-lg order-1 sm:order-2 ${
                spinning
                  ? "bg-muted cursor-not-allowed text-muted-foreground"
                  : "bg-primary hover:bg-primary/90 text-primary-foreground"
              }`}
            >
              <span className="relative z-10 flex items-center gap-2 sm:gap-3">
                {spinning ? (
                  <>
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                      className="w-4 h-4 sm:w-5 sm:h-5 border-2 border-muted-foreground/30 border-t-muted-foreground rounded-full"
                    />
                    <span className="hidden sm:inline">SPINNING</span>
                    <span className="sm:hidden">...</span>
                  </>
                ) : (
                  "SPIN"
                )}
              </span>
            </motion.button>

            {/* Right Side - Controls */}
            <div className="flex items-center gap-2 sm:gap-3 order-3">
              <button className="p-2 sm:p-3 bg-muted hover:bg-muted/80 rounded-lg border border-border transition-colors">
                <svg className="w-4 h-4 sm:w-5 sm:h-5 text-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
              </button>
              <button className="p-2 sm:p-3 bg-muted hover:bg-muted/80 rounded-lg border border-border transition-colors">
                <svg className="w-4 h-4 sm:w-5 sm:h-5 text-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 12H6" />
                </svg>
              </button>
              <button className="px-3 sm:px-4 py-1.5 sm:py-2 bg-muted hover:bg-muted/80 rounded-lg border border-border text-xs sm:text-sm font-display font-bold tracking-tight text-foreground transition-colors">
                Auto
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    )
  }

  return (
    <div className={`flex flex-col items-center ${className}`}>
      <div className="w-full max-w-md bg-card rounded-b-3xl p-4 sm:p-6 md:p-8 shadow-xl relative border border-border">
        
        {/* Slot Machine Display */}
        <div className="bg-muted/50 rounded-xl sm:rounded-2xl p-4 sm:p-5 md:p-6 mb-4 sm:mb-5 md:mb-6 shadow-lg border border-border relative overflow-hidden">
          
          <div className="flex gap-2 sm:gap-2.5 md:gap-3 justify-center items-center relative z-10">
            {reels.map((reelIndex, i) => (
              <Reel
                key={i}
                symbol={SYMBOLS[reelIndex]}
                spinning={spinning}
                delay={i * 0.1}
              />
            ))}
          </div>
        </div>

        {/* Result Display */}
        <div className="h-12 sm:h-14 flex items-center justify-center mb-3 sm:mb-4">
          {result && (
            <motion.div
              initial={{ scale: 0, opacity: 0, y: -20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
              className="text-xl sm:text-2xl font-display font-bold tracking-tight text-primary text-center px-2"
            >
              {result}
            </motion.div>
          )}
        </div>

        {/* Spin Button */}
        <motion.button
          onClick={handleSpin}
          disabled={spinning}
          whileHover={{ scale: spinning ? 1 : 1.02 }}
          whileTap={{ scale: spinning ? 1 : 0.98 }}
          className={`w-full py-3 sm:py-4 px-6 sm:px-8 rounded-xl font-display font-bold tracking-tight text-lg sm:text-xl transition-all shadow-lg relative overflow-hidden ${
            spinning
              ? "bg-muted cursor-not-allowed text-muted-foreground"
              : "bg-primary hover:bg-primary/90 text-primary-foreground"
          }`}
        >
          <span className="relative z-10">{spinning ? "SPINNING..." : "SPIN"}</span>
        </motion.button>

        {/* Bottom decoration */}
        <div className="mt-3 sm:mt-4 text-center">
          <p className="text-muted-foreground text-xs font-display font-bold tracking-tight uppercase">Match 3 to Win</p>
        </div>
      </div>
    </div>
  )
}

interface ReelProps {
  symbol: string
  spinning: boolean
  delay: number
  large?: boolean
}

function Reel({ symbol, spinning, delay, large = false }: ReelProps) {
  const sizeClasses = large 
    ? "w-16 h-20 sm:w-24 sm:h-32 lg:w-32 lg:h-40" 
    : "w-16 h-20 sm:w-20 sm:h-24 md:w-24 md:h-32"
  
  const textSizeClasses = large
    ? "text-4xl sm:text-5xl lg:text-7xl"
    : "text-4xl sm:text-5xl md:text-6xl"
  
  return (
    <div className={`bg-background rounded-lg sm:rounded-xl shadow-inner overflow-hidden flex items-center justify-center border border-border relative ${sizeClasses}`}>
      {/* Inner shadow effect */}
      <div className="absolute inset-0 shadow-[inset_0_2px_8px_rgba(0,0,0,0.1)] dark:shadow-[inset_0_2px_8px_rgba(0,0,0,0.3)] pointer-events-none rounded-lg sm:rounded-xl" />
      
      <motion.div
        animate={
          spinning
            ? {
                y: [-500, 0],
                transition: {
                  duration: 0.2,
                  repeat: Infinity,
                  ease: "linear",
                  delay,
                },
              }
            : { y: 0 }
        }
        className={`relative z-10 ${textSizeClasses}`}
      >
        {spinning ? SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)] : symbol}
      </motion.div>
    </div>
  )
}

