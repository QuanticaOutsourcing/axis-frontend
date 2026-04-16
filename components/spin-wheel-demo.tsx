"use client"

import { useState, useEffect, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Sparkles, Gift, Trophy, Coins, Clock, Star, Zap, Loader2 } from "lucide-react"
import { useAuth } from "@/lib/auth-context"
import { useSpinWheels } from "@/hooks/useSpinWheels"
import { SpinWheelPlayer } from "@/components/spin-wheel/SpinWheelPlayer"
import { SpinResultPopup } from "@/components/spin-wheel/SpinResultPopup"
import { SpinResult, SpinWheelWedge } from "corebridge"

interface WheelSegment {
    id: number
    label: string
    value: number
    color: string
}

const segments: WheelSegment[] = [
    { id: 0, label: "100", value: 100, color: "#fe139c" },
    { id: 1, label: "50", value: 50, color: "#b810e0" },
    { id: 2, label: "MYSTERY", value: 0, color: "#8b0fb8" },
    { id: 3, label: "200", value: 200, color: "#fe139c" },
    { id: 4, label: "75", value: 75, color: "#b810e0" },
    { id: 5, label: "150", value: 150, color: "#fe139c" },
    { id: 6, label: "50", value: 50, color: "#b810e0" },
    { id: 7, label: "100", value: 100, color: "#fe139c" },
]

// Backend-integrated spin wheel that falls back to mock when no backend spins available
export function SpinWheel() {
    const { isAuthenticated, isLoading: authLoading } = useAuth()
    const { availableWheels, isLoading: wheelsLoading, hasAvailableSpins, totalAvailableSpins } = useSpinWheels()
    
    // If authenticated and has backend spins, use integrated wheel
    // Otherwise fall back to mock demo wheel
    const useBackendWheel = isAuthenticated && hasAvailableSpins && availableWheels.length > 0
    
    // State for integrated mode
    const [showResultPopup, setShowResultPopup] = useState(false)
    const [spinResult, setSpinResult] = useState<{ result: SpinResult; wedge: SpinWheelWedge } | null>(null)
    
    // State for mock mode
    const [rotation, setRotation] = useState(0)
    const [targetRotation, setTargetRotation] = useState(0)
    const [isSpinning, setIsSpinning] = useState(false)
    const [spinsUsed, setSpinsUsed] = useState(0)
    const [prize, setPrize] = useState<WheelSegment | null>(null)
    const [showConfetti, setShowConfetti] = useState(false)

    useEffect(() => {
        // Only use localStorage mock if not using backend
        if (useBackendWheel) return
        
        const lastSpinDate = localStorage.getItem("lastSpinDate")
        const spinsCount = localStorage.getItem("spinsUsed")
        const today = new Date().toDateString()

        if (lastSpinDate === today && spinsCount) {
            setSpinsUsed(Number.parseInt(spinsCount))
        } else if (lastSpinDate !== today) {
            localStorage.setItem("lastSpinDate", today)
            localStorage.setItem("spinsUsed", "0")
            setSpinsUsed(0)
        }
    }, [useBackendWheel])

    // Handlers for integrated mode
    const handleSpinResult = useCallback((result: SpinResult, wedge: SpinWheelWedge) => {
        setSpinResult({ result, wedge })
        setShowResultPopup(true)
    }, [])

    const handleCloseResult = useCallback(() => {
        setShowResultPopup(false)
        setSpinResult(null)
    }, [])

    // Mock wheel spin handler
    const spinWheel = () => {
        if (isSpinning || spinsUsed >= 3) return

        setIsSpinning(true)
        setPrize(null)
        setShowConfetti(false)

        const segmentAngle = 360 / segments.length
        const randomSegment = Math.floor(Math.random() * segments.length)
        const spinRotations = 360 * 5 // 5 full rotations
        const targetAngle = 360 - randomSegment * segmentAngle + segmentAngle / 2
        const newTargetRotation = rotation + spinRotations + targetAngle

        setTargetRotation(newTargetRotation)

        setTimeout(() => {
            setIsSpinning(false)
            setPrize(segments[randomSegment])
            setShowConfetti(true)
            const newSpinsUsed = spinsUsed + 1
            setSpinsUsed(newSpinsUsed)
            localStorage.setItem("spinsUsed", newSpinsUsed.toString())
            localStorage.setItem("lastSpinDate", new Date().toDateString())
            setRotation(newTargetRotation)
        }, 4000)
    }

    const resetSpin = () => {
        localStorage.removeItem("lastSpinDate")
        localStorage.removeItem("spinsUsed")
        setSpinsUsed(0)
        setPrize(null)
        setShowConfetti(false)
        setRotation(0)
        setTargetRotation(0)
    }

    const spinsRemaining = 3 - spinsUsed

    // Loading state
    if (authLoading || (isAuthenticated && wheelsLoading)) {
        return (
            <div className="w-full max-w-6xl mx-auto flex items-center justify-center min-h-[400px]">
                <Loader2 className="w-12 h-12 animate-spin text-primary" />
            </div>
        )
    }

    // Use backend-integrated wheel if available
    if (useBackendWheel) {
        const selectedWheel = availableWheels[0]
        
        return (
            <div className="w-full max-w-6xl mx-auto">
                <div className="text-center mb-8">
                    <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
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
                            Spin the wheel and discover exciting rewards!
                        </p>
                    </motion.div>
                </div>

                <Card className="p-4 md:p-8 bg-card/50 backdrop-blur-sm border-2 border-primary/20 max-w-[600px] mx-auto">
                    <SpinWheelPlayer
                        spinWheelId={selectedWheel.spinWheelId}
                        remainingSpins={selectedWheel.remainingSpins}
                        onSpinResult={handleSpinResult}
                        onSpinFinished={() => {}}
                    />
                </Card>

                <SpinResultPopup
                    isOpen={showResultPopup}
                    onClose={handleCloseResult}
                    wedge={spinResult?.wedge || null}
                    remainingSpins={selectedWheel.remainingSpins}
                    onSpinAgain={handleCloseResult}
                />
            </div>
        )
    }

    // Fall back to mock demo wheel
    return (
        <div className="w-full max-w-6xl mx-auto">
            <div className="text-center mb-8">
                <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
                    <Badge variant="secondary" className="mb-4 px-4 py-2 text-sm font-inter">
                        <Clock className="w-4 h-4 mr-2" />
                        {spinsRemaining} {spinsRemaining === 1 ? "Spin" : "Spins"} Remaining Today
                    </Badge>
                    <h1 className="text-5xl md:text-6xl font-bold mb-2 text-balance">
                        <span className="bg-gradient-to-r from-primary font-display tracking-tighter via-primary/80 to-purple-500 bg-clip-text text-transparent">
                            Win Bonus Coins!
                        </span>
                    </h1>
                    <p className="text-lg text-muted-foreground max-w-2xl mx-auto text-pretty">
                        Exciting rewards, bonus coins, and surprises are just one spin away.
                    </p>
                </motion.div>
            </div>

            <div className="grid xl:grid-cols-[1fr_400px] gap-8 items-start">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.6, delay: 0.2 }}
                    className="relative"
                >
                    <Card className="p-8 bg-card/50 backdrop-blur-sm border-2 border-primary/20">
                        <div className="relative w-full aspect-square max-w-[500px] mx-auto">
                            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20">
                                <motion.div
                                    animate={{ y: [0, 10, 0] }}
                                    transition={{ duration: 1, repeat: Number.POSITIVE_INFINITY, ease: "easeInOut" }}
                                    className="w-0 h-0 border-l-[20px] border-l-transparent border-r-[20px] border-r-transparent border-t-[40px] border-t-[#fe139c] drop-shadow-[0_4px_12px_rgba(254,19,156,0.6)]"
                                />
                            </div>

                            <motion.div
                                className="relative w-full h-full rounded-full"
                                animate={{ rotate: targetRotation }}
                                transition={{
                                    duration: 4,
                                    ease: [0.17, 0.67, 0.35, 0.96],
                                }}
                            >
                                <div className="absolute inset-0 rounded-full bg-gradient-to-br from-[#fe139c]/60 via-[#b810e0]/60 to-[#8b0fb8]/60 blur-3xl animate-pulse" />

                                <div className="absolute inset-0 rounded-full shadow-[inset_0_0_60px_rgba(254,19,156,0.4),0_0_80px_rgba(254,19,156,0.3)]" />

                                <svg viewBox="0 0 200 200" className="relative w-full h-full drop-shadow-2xl">
                                    <defs>
                                        <pattern id="noise" x="0" y="0" width="100" height="100" patternUnits="userSpaceOnUse">
                                            <filter id="noiseFilter">
                                                <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="4" stitchTiles="stitch" />
                                            </filter>
                                            <rect width="100" height="100" filter="url(#noiseFilter)" opacity="0.15" />
                                        </pattern>

                                        <radialGradient id="wheelDepth">
                                            <stop offset="0%" stopColor="rgba(255,255,255,0.3)" />
                                            <stop offset="70%" stopColor="rgba(255,255,255,0)" />
                                            <stop offset="100%" stopColor="rgba(0,0,0,0.4)" />
                                        </radialGradient>

                                        <linearGradient id="metalRim" x1="0%" y1="0%" x2="0%" y2="100%">
                                            <stop offset="0%" stopColor="#ffd4f0" />
                                            <stop offset="50%" stopColor="#fe139c" />
                                            <stop offset="100%" stopColor="#8b0fb8" />
                                        </linearGradient>
                                    </defs>

                                    <circle cx="100" cy="100" r="98" fill="url(#metalRim)" />
                                    <circle cx="100" cy="100" r="95" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="2" />
                                    <circle cx="100" cy="100" r="92" fill="none" stroke="rgba(0,0,0,0.3)" strokeWidth="1" />

                                    {segments.map((segment, index) => {
                                        const angle = (360 / segments.length) * index
                                        const nextAngle = (360 / segments.length) * (index + 1)
                                        const startAngle = (angle - 90) * (Math.PI / 180)
                                        const endAngle = (nextAngle - 90) * (Math.PI / 180)

                                        const x1 = 100 + 90 * Math.cos(startAngle)
                                        const y1 = 100 + 90 * Math.sin(startAngle)
                                        const x2 = 100 + 90 * Math.cos(endAngle)
                                        const y2 = 100 + 90 * Math.sin(endAngle)

                                        const textAngle = angle + 360 / segments.length / 2
                                        const textRadius = 65
                                        const textX = 100 + textRadius * Math.cos((textAngle - 90) * (Math.PI / 180))
                                        const textY = 100 + textRadius * Math.sin((textAngle - 90) * (Math.PI / 180))

                                        return (
                                            <g key={segment.id}>
                                                <defs>
                                                    <radialGradient id={`segmentGrad${index}`}>
                                                        <stop offset="0%" stopColor={segment.color} stopOpacity="1" />
                                                        <stop offset="100%" stopColor={segment.color} stopOpacity="0.7" />
                                                    </radialGradient>
                                                </defs>

                                                <path
                                                    d={`M 100 100 L ${x1} ${y1} A 90 90 0 0 1 ${x2} ${y2} Z`}
                                                    fill={`url(#segmentGrad${index})`}
                                                    stroke="rgba(0,0,0,0.5)"
                                                    strokeWidth="2"
                                                />

                                                <path d={`M 100 100 L ${x1} ${y1} A 90 90 0 0 1 ${x2} ${y2} Z`} fill="url(#noise)" />

                                                <path d={`M 100 100 L ${x1} ${y1} A 90 90 0 0 1 ${x2} ${y2} Z`} fill="url(#wheelDepth)" />

                                                <text
                                                    x={textX}
                                                    y={textY}
                                                    fill="white"
                                                    fontSize="14"
                                                    fontWeight="bold"
                                                    textAnchor="middle"
                                                    dominantBaseline="middle"
                                                    transform={`rotate(${textAngle}, ${textX}, ${textY})`}
                                                    filter="drop-shadow(0 2px 4px rgba(0,0,0,0.8))"
                                                >
                                                    {segment.label}
                                                </text>
                                            </g>
                                        )
                                    })}

                                    <defs>
                                        <radialGradient id="centerGlow">
                                            <stop offset="0%" stopColor="#ff4db8" />
                                            <stop offset="50%" stopColor="#fe139c" />
                                            <stop offset="100%" stopColor="#d01080" />
                                        </radialGradient>
                                        <filter id="innerShadow">
                                            <feGaussianBlur in="SourceAlpha" stdDeviation="3" />
                                            <feOffset dx="0" dy="2" result="offsetblur" />
                                            <feComponentTransfer>
                                                <feFuncA type="linear" slope="0.5" />
                                            </feComponentTransfer>
                                            <feMerge>
                                                <feMergeNode />
                                                <feMergeNode in="SourceGraphic" />
                                            </feMerge>
                                        </filter>
                                    </defs>

                                    <circle cx="100" cy="100" r="38" fill="rgba(0,0,0,0.4)" />

                                    <circle cx="100" cy="100" r="35" fill="url(#centerGlow)" filter="url(#innerShadow)" />

                                    <circle cx="100" cy="100" r="32" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="2" />

                                    <circle cx="100" cy="100" r="28" fill="rgba(255,255,255,0.1)" />

                                    <ellipse cx="100" cy="92" rx="20" ry="12" fill="rgba(255,255,255,0.3)" />

                                    <text
                                        x="100"
                                        y="103"
                                        fill="white"
                                        fontSize="18"
                                        fontWeight="bold"
                                        textAnchor="middle"
                                        dominantBaseline="middle"
                                        filter="drop-shadow(0 2px 4px rgba(0,0,0,0.6))"
                                    >
                                        SPIN
                                    </text>
                                </svg>
                            </motion.div>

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
                                        >
                                            <Sparkles className="w-6 h-6 text-[#fe139c]" fill="#fe139c" />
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
                                        >
                                            <Star className="w-5 h-5 text-[#b810e0]" fill="#b810e0" />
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
                                        >
                                            <Zap className="w-8 h-8 text-yellow-400" fill="yellow" />
                                        </motion.div>
                                    ))}

                                    {[...Array(3)].map((_, i) => (
                                        <motion.div
                                            key={`ring-${i}`}
                                            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-[#fe139c] pointer-events-none"
                                            initial={{ scale: 0, opacity: 1 }}
                                            animate={{
                                                scale: [0, 2.5],
                                                opacity: [1, 0],
                                            }}
                                            transition={{ duration: 1.5, delay: i * 0.2, ease: "easeOut" }}
                                            style={{ width: "100%", height: "100%", aspectRatio: "1" }}
                                        />
                                    ))}

                                    {[...Array(12)].map((_, i) => (
                                        <motion.div
                                            key={`orb-${i}`}
                                            className="absolute top-1/2 left-1/2 pointer-events-none"
                                            initial={{ scale: 0, x: 0, y: 0 }}
                                            animate={{
                                                scale: [0, 1, 1, 0],
                                                x: [0, Math.cos((i * 30 * Math.PI) / 180) * 120, Math.cos((i * 30 * Math.PI) / 180) * 200],
                                                y: [0, Math.sin((i * 30 * Math.PI) / 180) * 120, Math.sin((i * 30 * Math.PI) / 180) * 200],
                                                opacity: [0, 1, 1, 0],
                                            }}
                                            transition={{ duration: 1.8, delay: i * 0.06, ease: "easeOut" }}
                                        >
                                            <div
                                                className="w-4 h-4 rounded-full blur-sm"
                                                style={{
                                                    background: i % 2 === 0 ? "#fe139c" : "#b810e0",
                                                    boxShadow: `0 0 20px ${i % 2 === 0 ? "#fe139c" : "#b810e0"}`,
                                                }}
                                            />
                                        </motion.div>
                                    ))}
                                </>
                            )}
                        </div>

                        <div className="mt-8 text-center">
                            <Button
                                size="lg"
                                onClick={spinWheel}
                                disabled={isSpinning || spinsUsed >= 3}
                                className="px-8 py-6 text-lg font-bold bg-gradient-to-r from-purple-500 to-primary/60 hover:from-primary hover:to-purple-600 disabled:opacity-50 cursor-pointer"
                            >
                                {isSpinning ? (
                                    <>
                                        <motion.div
                                            animate={{ rotate: 360 }}
                                            transition={{ duration: 1, repeat: Number.POSITIVE_INFINITY, ease: "linear" }}
                                            className="mr-2"
                                        >
                                            <Sparkles className="w-5 h-5" />
                                        </motion.div>
                                        Spinning...
                                    </>
                                ) : spinsUsed >= 3 ? (
                                    <>
                                        <Clock className="w-5 h-5 mr-2" />
                                        Come Back Tomorrow
                                    </>
                                ) : (
                                    <>
                                        <Gift className="w-5 h-5 mr-2" />
                                        Spin the Wheel ({spinsRemaining} left)
                                    </>
                                )}
                            </Button>

                            {spinsUsed > 0 && (
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={resetSpin}
                                    className="mt-2 text-xs relative z-50 pointer-events-auto"
                                >
                                    Reset (Debug)
                                </Button>
                            )}
                        </div>
                    </Card>
                </motion.div>

                <div className="space-y-6">
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.6, delay: 0.4 }}
                    >
                        <Card className="p-6 bg-card/50 backdrop-blur-sm border-2 border-primary/20 gap-0">
                            <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                                <Trophy className="w-5 h-5 text-primary/50" />
                                Ready to spin?
                            </h3>
                            <p className="text-muted-foreground text-sm leading-relaxed mb-3">
                                Step up and try your luck at the Fortune Wheel! Exciting rewards, bonus coins, and surprises are just
                                one spin away.
                            </p>
                            <div className="bg-muted/50 rounded-lg p-4 border border-border">
                                <div className="flex items-start gap-2">
                                    <Clock className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                                    <div>
                                        <p className="text-sm font-semibold mb-1">3 SPINS PER DAY</p>
                                        <p className="text-xs text-muted-foreground">
                                            You get 3 chances to spin each day. Come back tomorrow for more spins!
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </Card>
                    </motion.div>

                    <AnimatePresence>
                        {prize && (
                            <motion.div
                                initial={{ opacity: 0, y: 20, scale: 0.9 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: -20, scale: 0.9 }}
                                transition={{ duration: 0.5 }}
                            >
                                <motion.div
                                    className="rounded-4xl"
                                    animate={{
                                        boxShadow: [
                                            "0 0 20px rgba(254,19,156,0.3)",
                                            "0 0 40px rgba(254,19,156,0.6)",
                                            "0 0 20px rgba(254,19,156,0.3)",
                                        ],
                                    }}
                                    transition={{ duration: 1.5, repeat: Number.POSITIVE_INFINITY }}
                                >
                                    <Card className="p-6 bg-gradient-to-br overflow-hidden rounded-2xl from-primary/20 to-secondary/20 backdrop-blur-sm border-2 border-accent">
                                        <div className="text-center relative">
                                            <motion.div
                                                initial={{ scale: 0, rotate: -180 }}
                                                animate={{ scale: 1, rotate: 0 }}
                                                transition={{ delay: 0.2, type: "spring", stiffness: 200, damping: 10 }}
                                            >
                                                <motion.div
                                                    animate={{
                                                        y: [0, -10, 0],
                                                        rotate: [0, 5, -5, 0],
                                                    }}
                                                    transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY, ease: "easeInOut" }}
                                                >
                                                    <Coins className="w-16 h-16 text-accent mx-auto mb-4" />
                                                </motion.div>
                                            </motion.div>
                                            <motion.h3
                                                className="text-2xl font-bold font-display tracking-tight mb-2"
                                                initial={{ opacity: 0 }}
                                                animate={{ opacity: 1 }}
                                                transition={{ delay: 0.3 }}
                                            >
                                                Congratulations!
                                            </motion.h3>
                                            <motion.p
                                                className="text-muted-foreground font-inter mb-4"
                                                initial={{ opacity: 0 }}
                                                animate={{ opacity: 1 }}
                                                transition={{ delay: 0.4 }}
                                            >
                                                You won
                                            </motion.p>
                                            <motion.div
                                                className="text-4xl font-bold font-display tracking-tight bg-gradient-to-r from-purple-500/60 to-primary bg-clip-text text-transparent"
                                                initial={{ scale: 0 }}
                                                animate={{ scale: 1 }}
                                                transition={{ delay: 0.5, type: "spring", stiffness: 150, damping: 10 }}
                                            >
                                                {prize.label === "MYSTERY" ? "🎁 MYSTERY BOX" : `${prize.value} COINS`}
                                            </motion.div>

                                            {[...Array(6)].map((_, i) => (
                                                <motion.div
                                                    key={`prize-sparkle-${i}`}
                                                    className="absolute"
                                                    style={{
                                                        left: `${20 + i * 15}%`,
                                                        top: "50%",
                                                    }}
                                                    animate={{
                                                        y: [0, -20, 0],
                                                        opacity: [0, 1, 0],
                                                        scale: [0, 1, 0],
                                                    }}
                                                    transition={{
                                                        duration: 2,
                                                        delay: 0.6 + i * 0.1,
                                                        repeat: Number.POSITIVE_INFINITY,
                                                        repeatDelay: 1,
                                                    }}
                                                >
                                                    <Sparkles className="w-4 h-4 text-accent" />
                                                </motion.div>
                                            ))}
                                        </div>
                                    </Card>
                                </motion.div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.6, delay: 0.6 }}
                    >
                        <Card className="p-6 bg-card/50 backdrop-blur-sm border-2 border-primary/20">
                            <h3 className="text-lg font-bold mb-4">Possible Rewards</h3>
                            <div className="space-y-2">
                                {[
                                    { icon: Coins, label: "50-200 Coins", color: "text-primary" },
                                    { icon: Gift, label: "Mystery Box", color: "text-secondary" },
                                    { icon: Sparkles, label: "Bonus Multipliers", color: "text-accent" },
                                ].map((reward, index) => (
                                    <motion.div
                                        key={index}
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: 0.8 + index * 0.1 }}
                                        className="flex items-center gap-3 p-3 rounded-lg bg-muted/30 border border-border"
                                    >
                                        <reward.icon className={`w-5 h-5 ${reward.color}`} />
                                        <span className="text-sm font-medium">{reward.label}</span>
                                    </motion.div>
                                ))}
                            </div>
                        </Card>
                    </motion.div>
                </div>
            </div>
        </div>
    )
}

