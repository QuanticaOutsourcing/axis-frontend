"use client"

import { useState, useEffect, useRef, useCallback, useMemo } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Loader2, Sparkles, Gift, Star, Zap } from "lucide-react"
import { SpinWheelsApi, DetailedSpinWheelResponseDto, SpinResult, SpinWheelWedge } from "corebridge"

interface SpinWheelPlayerProps {
  spinWheelId: string
  remainingSpins: number
  className?: string
  onSpinResult?: (result: SpinResult, winningWedge: SpinWheelWedge) => void
  onSpinFinished?: () => void
  onError?: (error: Error) => void
}

// Ease-out quintic easing function
const easeOutQuintic = (t: number): number => {
  return 1 - Math.pow(1 - t, 5)
}

export function SpinWheelPlayer({
  spinWheelId,
  remainingSpins,
  className = "",
  onSpinResult,
  onSpinFinished,
  onError,
}: SpinWheelPlayerProps) {
  const [wheelDetails, setWheelDetails] = useState<DetailedSpinWheelResponseDto | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSpinning, setIsSpinning] = useState(false)
  const [rotation, setRotation] = useState(0)
  const [showConfetti, setShowConfetti] = useState(false)
  const [showLed1, setShowLed1] = useState(true)
  const [currentRemainingSpins, setCurrentRemainingSpins] = useState(remainingSpins)
  
  const animationRef = useRef<number | null>(null)
  const startTimeRef = useRef<number>(0)
  const startRotationRef = useRef<number>(0)
  const targetRotationRef = useRef<number>(0)

  // Fetch wheel details on mount
  useEffect(() => {
    const fetchDetails = async () => {
      try {
        setIsLoading(true)
        console.log('[SpinWheelPlayer] Fetching wheel details for:', spinWheelId)
        const details = await SpinWheelsApi.getSpinWheelById(spinWheelId)
        setWheelDetails(details)
        console.log('[SpinWheelPlayer] Loaded wheel with', details.wedges?.wedges?.length || 0, 'wedges')
      } catch (error: any) {
        console.error('[SpinWheelPlayer] Failed to load wheel:', error)
        onError?.(error)
      } finally {
        setIsLoading(false)
      }
    }
    fetchDetails()
  }, [spinWheelId, onError])

  // LED alternation effect
  useEffect(() => {
    if (!wheelDetails) return
    
    const ledSpeed = wheelDetails.ledAlternationSpeed || 500
    const interval = setInterval(() => {
      setShowLed1((prev) => !prev)
    }, ledSpeed)
    
    return () => clearInterval(interval)
  }, [wheelDetails])

  // Extract wedges
  const wedges = useMemo(() => {
    return wheelDetails?.wedges?.wedges || []
  }, [wheelDetails])

  // Animation config
  const animConfig = useMemo(() => ({
    startSpeed: wheelDetails?.startSpeed || 360,
    duration: wheelDetails?.duration || 3000,
    congratulationsDelay: wheelDetails?.congratulationsDelay || 500,
  }), [wheelDetails])

  // Animation loop
  const animate = useCallback((timestamp: number) => {
    if (!startTimeRef.current) {
      startTimeRef.current = timestamp
    }
    
    const elapsed = timestamp - startTimeRef.current
    const duration = animConfig.duration
    const progress = Math.min(elapsed / duration, 1)
    
    // Apply ease-out quintic
    const eased = easeOutQuintic(progress)
    
    // Calculate current rotation
    const totalRotation = targetRotationRef.current - startRotationRef.current
    const currentRotation = startRotationRef.current + totalRotation * eased
    
    setRotation(currentRotation)
    
    if (progress < 1) {
      animationRef.current = requestAnimationFrame(animate)
    } else {
      // Animation complete
      setIsSpinning(false)
      setShowConfetti(true)
      
      // Hide confetti after a delay
      setTimeout(() => {
        setShowConfetti(false)
        onSpinFinished?.()
      }, 3000)
    }
  }, [animConfig.duration, onSpinFinished])

  // Perform spin
  const performSpin = useCallback(async () => {
    if (isSpinning || currentRemainingSpins <= 0 || wedges.length === 0) {
      return
    }
    
    try {
      setIsSpinning(true)
      setShowConfetti(false)
      
      console.log('[SpinWheelPlayer] Performing spin on wheel:', spinWheelId)
      
      // 1. Call API to get server-authoritative result
      const result = await SpinWheelsApi.spinWheel(spinWheelId)
      console.log('[SpinWheelPlayer] Spin result:', result)
      
      // 2. Update remaining spins
      setCurrentRemainingSpins(result.remainingSpins)
      
      // 3. Calculate target rotation
      const wedgeCount = wedges.length
      const wedgeAngle = 360 / wedgeCount
      
      // Validate wedge index
      const finalWedgeIndex = Math.max(0, Math.min(wedgeCount - 1, result.wedgeIndex))
      const winningWedge = wedges[finalWedgeIndex]
      
      // Calculate angle for the winning wedge
      // Pointer is at top (-90 degrees)
      // We need to rotate so the winning wedge is at the pointer
      const targetWedgeStartAngle = -90 + finalWedgeIndex * wedgeAngle
      const randomAngleWithinWedge = Math.random() * wedgeAngle * 0.6 + wedgeAngle * 0.2 // Stay in middle 60%
      const targetAngleOnWheel = targetWedgeStartAngle + randomAngleWithinWedge
      
      // Calculate total rotation (7 full spins + angle to wedge)
      const pointerAngle = -90
      const destinationAngle = pointerAngle - targetAngleOnWheel
      const currentAngle = rotation % 360
      const forwardDistance = (destinationAngle - currentAngle + 360) % 360
      const baseSpins = 7
      const totalRotation = baseSpins * 360 + forwardDistance
      
      // 4. Start animation
      startRotationRef.current = rotation
      targetRotationRef.current = rotation + totalRotation
      startTimeRef.current = 0
      
      animationRef.current = requestAnimationFrame(animate)
      
      // 5. Show result after congratulations delay
      setTimeout(() => {
        onSpinResult?.(result, winningWedge)
      }, animConfig.duration + animConfig.congratulationsDelay)
      
    } catch (error: any) {
      console.error('[SpinWheelPlayer] Spin error:', error)
      setIsSpinning(false)
      onError?.(error)
    }
  }, [
    isSpinning,
    currentRemainingSpins,
    wedges,
    spinWheelId,
    rotation,
    animate,
    animConfig,
    onSpinResult,
    onError,
  ])

  // Cleanup animation on unmount
  useEffect(() => {
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [])

  // Loading state
  if (isLoading) {
    return (
      <div className={`flex items-center justify-center min-h-[400px] ${className}`}>
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
      </div>
    )
  }

  // Error state (no wheel details)
  if (!wheelDetails) {
    return (
      <div className={`flex flex-col items-center justify-center min-h-[400px] ${className}`}>
        <p className="text-muted-foreground">Failed to load spin wheel</p>
        <Button onClick={() => window.location.reload()} className="mt-4">
          Retry
        </Button>
      </div>
    )
  }

  const hasAssets = wheelDetails.middlePartUrl || wedges.length > 0

  return (
    <div className={`relative ${className}`}>
      {/* Background image if provided */}
      {wheelDetails.backgroundUrl && (
        <div 
          className="absolute inset-0 bg-cover bg-center z-0 rounded-lg opacity-30"
          style={{ backgroundImage: `url(${wheelDetails.backgroundUrl})` }}
        />
      )}

      <div className="relative z-10 p-4">
        {/* Wheel container */}
        <div className="relative w-full aspect-square max-w-[500px] mx-auto">
          {/* Triangle pointer at top */}
          {wheelDetails.trianglePointerUrl ? (
            <img
              src={wheelDetails.trianglePointerUrl}
              alt="Pointer"
              className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 z-30 w-12 h-16 object-contain"
              style={{ top: `calc(0% + ${wheelDetails.trianglePointerOffset || 0}px)` }}
            />
          ) : (
            <motion.div
              animate={{ y: [0, 10, 0] }}
              transition={{ duration: 1, repeat: Infinity, ease: "easeInOut" }}
              className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 z-30"
            >
              <div className="w-0 h-0 border-l-[20px] border-l-transparent border-r-[20px] border-r-transparent border-t-[40px] border-t-primary drop-shadow-[0_4px_12px_rgba(254,19,156,0.6)]" />
            </motion.div>
          )}

          {/* Wheel base (static) */}
          {wheelDetails.wheelBaseUrl && (
            <img
              src={wheelDetails.wheelBaseUrl}
              alt="Wheel Base"
              className="absolute inset-0 w-full h-full object-contain z-0"
            />
          )}

          {/* LED patterns (alternating) */}
          {wheelDetails.ledPattern1Url && wheelDetails.ledPattern2Url && (
            <div className="absolute inset-0 pointer-events-none z-10">
              <img
                src={showLed1 ? wheelDetails.ledPattern1Url : wheelDetails.ledPattern2Url}
                alt="LED Pattern"
                className="w-full h-full object-contain opacity-70"
                style={{ mixBlendMode: 'screen' }}
              />
            </div>
          )}

          {/* Rotating wheel part */}
          <motion.div
            className="absolute inset-0 z-5"
            style={{ 
              rotate: rotation,
              transformOrigin: 'center center',
            }}
          >
            {wheelDetails.middlePartUrl ? (
              <img
                src={wheelDetails.middlePartUrl}
                alt="Wheel"
                className="w-full h-full object-contain"
                style={{
                  width: wheelDetails.middleImageSize || '100%',
                  height: wheelDetails.middleImageSize || '100%',
                }}
              />
            ) : wedges.length > 0 ? (
              // Fallback: render SVG wheel from wedges
              <svg viewBox="0 0 200 200" className="w-full h-full">
                <defs>
                  <radialGradient id="wheelDepth">
                    <stop offset="0%" stopColor="rgba(255,255,255,0.3)" />
                    <stop offset="70%" stopColor="rgba(255,255,255,0)" />
                    <stop offset="100%" stopColor="rgba(0,0,0,0.4)" />
                  </radialGradient>
                </defs>
                
                {/* Outer ring */}
                <circle cx="100" cy="100" r="98" fill="url(#metalRim)" />
                
                {wedges.map((wedge, index) => {
                  const wedgeAngle = 360 / wedges.length
                  const angle = wedgeAngle * index
                  const nextAngle = wedgeAngle * (index + 1)
                  const startAngle = (angle - 90) * (Math.PI / 180)
                  const endAngle = (nextAngle - 90) * (Math.PI / 180)
                  
                  const x1 = 100 + 90 * Math.cos(startAngle)
                  const y1 = 100 + 90 * Math.sin(startAngle)
                  const x2 = 100 + 90 * Math.cos(endAngle)
                  const y2 = 100 + 90 * Math.sin(endAngle)
                  
                  const textAngle = angle + wedgeAngle / 2
                  const textRadius = 65
                  const textX = 100 + textRadius * Math.cos((textAngle - 90) * (Math.PI / 180))
                  const textY = 100 + textRadius * Math.sin((textAngle - 90) * (Math.PI / 180))
                  
                  const wedgeColor = wedge.color || (index % 2 === 0 ? '#fe139c' : '#b810e0')
                  
                  return (
                    <g key={wedge.id || index}>
                      <defs>
                        <radialGradient id={`wedgeGrad${index}`}>
                          <stop offset="0%" stopColor={wedgeColor} stopOpacity="1" />
                          <stop offset="100%" stopColor={wedgeColor} stopOpacity="0.7" />
                        </radialGradient>
                      </defs>
                      
                      <path
                        d={`M 100 100 L ${x1} ${y1} A 90 90 0 0 1 ${x2} ${y2} Z`}
                        fill={`url(#wedgeGrad${index})`}
                        stroke="rgba(0,0,0,0.5)"
                        strokeWidth="2"
                      />
                      
                      <path
                        d={`M 100 100 L ${x1} ${y1} A 90 90 0 0 1 ${x2} ${y2} Z`}
                        fill="url(#wheelDepth)"
                      />
                      
                      {wedge.imageUrl ? (
                        <image
                          href={wedge.imageUrl}
                          x={textX - 15}
                          y={textY - 15}
                          width="30"
                          height="30"
                          transform={`rotate(${textAngle}, ${textX}, ${textY})`}
                        />
                      ) : (
                        <text
                          x={textX}
                          y={textY}
                          fill="white"
                          fontSize="10"
                          fontWeight="bold"
                          textAnchor="middle"
                          dominantBaseline="middle"
                          transform={`rotate(${textAngle}, ${textX}, ${textY})`}
                          filter="drop-shadow(0 2px 4px rgba(0,0,0,0.8))"
                        >
                          {wedge.label || wedge.reward?.display_text || ''}
                        </text>
                      )}
                    </g>
                  )
                })}
                
                {/* Center circle */}
                <circle cx="100" cy="100" r="25" fill="#1a1a2e" />
                <circle cx="100" cy="100" r="22" fill="url(#centerGlow)" />
                
                <defs>
                  <radialGradient id="centerGlow">
                    <stop offset="0%" stopColor="#ff4db8" />
                    <stop offset="50%" stopColor="#fe139c" />
                    <stop offset="100%" stopColor="#d01080" />
                  </radialGradient>
                  <linearGradient id="metalRim" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#ffd4f0" />
                    <stop offset="50%" stopColor="#fe139c" />
                    <stop offset="100%" stopColor="#8b0fb8" />
                  </linearGradient>
                </defs>
              </svg>
            ) : null}
          </motion.div>

          {/* Center image overlay */}
          {wheelDetails.centerImageUrl && (
            <img
              src={wheelDetails.centerImageUrl}
              alt="Center"
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 pointer-events-none"
              style={{
                width: wheelDetails.centerImageSize || 80,
                height: wheelDetails.centerImageSize || 80,
                marginLeft: wheelDetails.centerOffsetX || 0,
                marginTop: wheelDetails.centerOffsetY || 0,
              }}
            />
          )}

          {/* Confetti effect */}
          <AnimatePresence>
            {showConfetti && (
              <>
                {[...Array(20)].map((_, i) => (
                  <motion.div
                    key={`sparkle-${i}`}
                    className="absolute top-1/2 left-1/2 pointer-events-none"
                    initial={{ scale: 0, x: 0, y: 0, opacity: 1 }}
                    animate={{
                      scale: [0, 1.5, 0],
                      x: Math.cos((i * 18 * Math.PI) / 180) * (150 + Math.random() * 100),
                      y: Math.sin((i * 18 * Math.PI) / 180) * (150 + Math.random() * 100),
                      opacity: [1, 1, 0],
                    }}
                    transition={{ duration: 1.2, delay: i * 0.03, ease: "easeOut" }}
                    exit={{ opacity: 0 }}
                  >
                    <Sparkles className="w-6 h-6 text-primary" fill="currentColor" />
                  </motion.div>
                ))}
                
                {[...Array(15)].map((_, i) => (
                  <motion.div
                    key={`star-${i}`}
                    className="absolute top-1/2 left-1/2 pointer-events-none"
                    initial={{ scale: 0, x: 0, y: 0, rotate: 0 }}
                    animate={{
                      scale: [0, 1, 0.5, 0],
                      x: Math.cos((i * 24 * Math.PI) / 180) * (100 + Math.random() * 150),
                      y: Math.sin((i * 24 * Math.PI) / 180) * (100 + Math.random() * 150),
                      rotate: [0, 180, 360],
                      opacity: [1, 1, 0],
                    }}
                    transition={{ duration: 1.5, delay: i * 0.04, ease: "easeOut" }}
                    exit={{ opacity: 0 }}
                  >
                    <Star className="w-5 h-5 text-secondary" fill="currentColor" />
                  </motion.div>
                ))}

                {[...Array(8)].map((_, i) => (
                  <motion.div
                    key={`zap-${i}`}
                    className="absolute top-1/2 left-1/2 pointer-events-none"
                    initial={{ scale: 0, x: 0, y: 0, rotate: 0 }}
                    animate={{
                      scale: [0, 1.2, 0],
                      x: Math.cos((i * 45 * Math.PI) / 180) * 180,
                      y: Math.sin((i * 45 * Math.PI) / 180) * 180,
                      rotate: i * 45,
                      opacity: [0, 1, 0],
                    }}
                    transition={{ duration: 0.8, delay: 0.2 + i * 0.05, ease: "easeOut" }}
                    exit={{ opacity: 0 }}
                  >
                    <Zap className="w-8 h-8 text-yellow-400" fill="currentColor" />
                  </motion.div>
                ))}

                {[...Array(3)].map((_, i) => (
                  <motion.div
                    key={`ring-${i}`}
                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-primary pointer-events-none"
                    initial={{ scale: 0, opacity: 1 }}
                    animate={{
                      scale: [0, 2.5],
                      opacity: [1, 0],
                    }}
                    transition={{ duration: 1.5, delay: i * 0.2, ease: "easeOut" }}
                    style={{ width: "100%", height: "100%", aspectRatio: "1" }}
                  />
                ))}
              </>
            )}
          </AnimatePresence>
        </div>

        {/* Spin button */}
        <div className="mt-8 text-center">
          <Button
            size="lg"
            onClick={performSpin}
            disabled={isSpinning || currentRemainingSpins <= 0 || !hasAssets}
            className="px-8 py-6 text-lg font-bold bg-gradient-to-r from-purple-500 to-primary/60 hover:from-primary hover:to-purple-600 disabled:opacity-50 cursor-pointer"
          >
            {isSpinning ? (
              <>
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  className="mr-2"
                >
                  <Sparkles className="w-5 h-5" />
                </motion.div>
                Spinning...
              </>
            ) : currentRemainingSpins <= 0 ? (
              <>
                <Gift className="w-5 h-5 mr-2" />
                No Spins Left
              </>
            ) : (
              <>
                <Gift className="w-5 h-5 mr-2" />
                Spin the Wheel ({currentRemainingSpins} left)
              </>
            )}
          </Button>
        </div>

        {/* Logo display (alternating lit/unlit) */}
        {(wheelDetails.logoLitUrl || wheelDetails.logoUnlitUrl) && (
          <div className="mt-4 flex justify-center">
            <img
              src={showLed1 ? wheelDetails.logoLitUrl : wheelDetails.logoUnlitUrl}
              alt="Wheel Logo"
              className="h-16 object-contain transition-opacity"
              style={{
                transitionDuration: wheelDetails.logoAlternationIsInstant ? '0ms' : '200ms',
              }}
            />
          </div>
        )}
      </div>
    </div>
  )
}

export default SpinWheelPlayer
