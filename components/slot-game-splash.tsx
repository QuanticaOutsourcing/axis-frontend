"use client"

import { motion } from "framer-motion"
import { Play } from "lucide-react"
import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"

interface SlotGameSplashProps {
  gameTitle: string
  gameImage: string
  provider?: string
  onPlay: () => void
}

export default function SlotGameSplash({ gameTitle, gameImage, provider, onPlay }: SlotGameSplashProps) {
  const { isAuthenticated } = useAuth()
  const router = useRouter()

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className={`relative w-full h-[600px] rounded-2xl rounded-b-none overflow-hidden group ${isAuthenticated ? 'cursor-pointer' : ''}`}
      onClick={isAuthenticated ? onPlay : undefined}
    >
      {/* Background Image */}
      <div 
        className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
        style={{ backgroundImage: `url(${gameImage})` }}
      />
      
      {/* Gradient Overlays */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/90" />
      
      {/* Content */}
      <div className="relative h-full flex flex-col items-center justify-center p-8 text-center">
        {isAuthenticated ? (
          <>
            {/* Play Button - only show when authenticated */}
            <motion.div
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              className="mb-8"
            >
              <div className="relative">
                {/* Pulsing ring */}
                <motion.div
                  animate={{
                    scale: [1, 1.3, 1],
                    opacity: [0.5, 0, 0.5],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="absolute inset-0 rounded-full bg-primary"
                />
                
                {/* Play button */}
                <button className="relative bg-gradient-to-br from-[#fe139c] to-[#c71cb8] hover:from-[#ff1fa8] hover:to-[#d525c4] text-white rounded-full p-8 shadow-2xl border-4 border-white/20 transition-all">
                  <Play className="w-16 h-16 fill-current" />
                </button>
              </div>
            </motion.div>

            {/* Game Info */}
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="space-y-4"
            >
              <h1 className="text-5xl font-bold text-white drop-shadow-lg">
                {gameTitle}
              </h1>
              {provider && (
                <p className="text-xl text-white/90 font-medium">{provider}</p>
              )}
              <div className="flex items-center justify-center gap-3 pt-4">
                <span className="px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full text-white text-sm font-medium border border-white/20">
                  Play Now
                </span>
                <span className="px-4 py-2 bg-gradient-to-r from-[#fe139c] to-[#c71cb8] rounded-full text-white text-sm font-bold">
                  Free to Play
                </span>
              </div>
            </motion.div>

            {/* Bottom Hint */}
            <motion.div
              animate={{ y: [0, 10, 0] }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="absolute bottom-8 text-white/70 text-sm font-medium"
            >
              Click anywhere to play
            </motion.div>
          </>
        ) : (
          /* Login required content */
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="space-y-6"
          >
            <h1 className="text-5xl font-bold text-white drop-shadow-lg">
              {gameTitle}
            </h1>
            {provider && (
              <p className="text-xl text-white/90 font-medium">{provider}</p>
            )}
            
            <div className="space-y-4">
              <div className="text-center space-y-2">
                <h3 className="text-lg font-semibold text-white">Please Login to Play</h3>
                <p className="text-sm text-white/80">You need to be logged in to play this game</p>
              </div>
              <div className="space-y-3">
                <Button  
                  size="lg" 
                  className="w-full h-12 text-lg"
                  onClick={() => {
                    // Redirect back to current page after login
                    const currentPath = window.location.pathname
                    router.push(`/login?redirect=${encodeURIComponent(currentPath)}`)
                  }}
                >
                  Login
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
  )
}

