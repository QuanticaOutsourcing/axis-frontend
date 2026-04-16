"use client"

import { useState, useCallback, useRef, useEffect } from "react"
import { getGameUrl, GameLaunchError, mapCurrency, getBrowserLocale } from "@/lib/aggregator"
import { useAuth } from "@/lib/auth-context"
import { useCoinType } from "@/hooks/use-coin-type"
import { UserRewardsApi } from "corebridge"
import { Button } from "@/components/ui/button"
import { 
  Loader2, 
  AlertCircle, 
  Maximize2, 
  Minimize2, 
  X, 
  RefreshCw,
  LogIn
} from "lucide-react"
import { cn } from "@/lib/utils"

export interface GameLauncherProps {
  /** Game ID / code from the backend */
  gameId: string
  /** Game title for display */
  gameTitle?: string
  /** Optional callback when game closes */
  onClose?: () => void
  /** Optional callback when game loads successfully */
  onGameLoaded?: () => void
  /** Optional callback on error */
  onError?: (error: Error) => void
  /** Called when free spins are detected and user should switch to SC */
  onFreeSpinsDetected?: (gameName: string, onConfirm: () => void) => void
  /** Custom class name */
  className?: string
  /** Whether to auto-launch the game on mount */
  autoLaunch?: boolean
  /** Aspect ratio (default: "16/9") */
  aspectRatio?: string
}

type GameState = 'idle' | 'loading' | 'playing' | 'error'

export function GameLauncher({
  gameId,
  gameTitle,
  onClose,
  onGameLoaded,
  onError,
  onFreeSpinsDetected,
  className,
  autoLaunch = false,
  aspectRatio = "16/9",
}: GameLauncherProps) {
  const { isAuthenticated, user } = useAuth()
  const [coinType, setCoinType] = useCoinType()
  
  const [state, setState] = useState<GameState>('idle')
  const [gameUrl, setGameUrl] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isFullscreen, setIsFullscreen] = useState(false)
  
  const containerRef = useRef<HTMLDivElement>(null)
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const launchedRef = useRef(false)

  const fetchGameUrl = useCallback(async (currencyOverride?: string) => {
    const currency = currencyOverride || mapCurrency(coinType)
    const language = getBrowserLocale()

    const response = await getGameUrl({
      game_code: gameId,
      currency,
      language,
    })

    setGameUrl(response.url)
    setState('playing')
    onGameLoaded?.()
  }, [coinType, gameId, onGameLoaded])

  // Launch the game with free spins check
  const launchGame = useCallback(async () => {
    if (!isAuthenticated) {
      setError("Please log in to play this game")
      setState('error')
      return
    }

    setState('loading')
    setError(null)

    try {
      // Free spins check: if user is on GC, check if they have free spins for this game
      if (isAuthenticated && user && coinType !== "SC" && coinType !== "FC") {
        try {
          const freeSpinsRewards = await UserRewardsApi.getMyAvailableFreeSpins()
          const matchingFs = freeSpinsRewards?.find(
            (reward) =>
              (reward.remaining_spins || 0) > 0 &&
              (reward.game_guid === gameId || reward.reward_data?.game_id === gameId)
          )

          if (matchingFs && onFreeSpinsDetected) {
            setState('idle')
            onFreeSpinsDetected(
              gameTitle || matchingFs.game_name || 'this game',
              () => {
                setCoinType("SC")
                setState('loading')
                fetchGameUrl("FC").catch((err) => {
                  console.error('[GameLauncher] Failed after free spins switch:', err)
                  setError('Failed to launch game. Please try again.')
                  setState('error')
                })
              }
            )
            return
          }
        } catch (err) {
          console.error('[GameLauncher] Free spins check failed, continuing:', err)
        }
      }

      await fetchGameUrl()
    } catch (err) {
      console.error('[GameLauncher] Failed to launch game:', err)
      
      let errorMessage = 'Failed to launch game. Please try again.'
      
      if (err instanceof GameLaunchError) {
        if (err.isAuthError) {
          errorMessage = 'Session expired. Please log in again.'
        } else if (err.isBlockedError) {
          errorMessage = 'Your account is restricted from playing games.'
        } else if (err.isNotFoundError) {
          errorMessage = 'Game not available. Please try another game.'
        } else {
          errorMessage = err.message
        }
      } else if (err instanceof Error) {
        errorMessage = err.message
      }
      
      setError(errorMessage)
      setState('error')
      onError?.(err instanceof Error ? err : new Error(errorMessage))
    }
  }, [isAuthenticated, user, coinType, gameId, gameTitle, onGameLoaded, onError, onFreeSpinsDetected, fetchGameUrl, setCoinType])

  // Handle close
  const handleClose = useCallback(() => {
    setGameUrl(null)
    setState('idle')
    setIsFullscreen(false)
    onClose?.()
  }, [onClose])

  // Toggle fullscreen
  const toggleFullscreen = useCallback(async () => {
    if (!containerRef.current) return

    try {
      if (!document.fullscreenElement) {
        await containerRef.current.requestFullscreen()
        setIsFullscreen(true)
      } else {
        await document.exitFullscreen()
        setIsFullscreen(false)
      }
    } catch (err) {
      console.error('[GameLauncher] Fullscreen error:', err)
    }
  }, [])

  // Listen for fullscreen changes
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement)
    }

    document.addEventListener('fullscreenchange', handleFullscreenChange)
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange)
  }, [])

  // Auto-launch on mount if requested
  useEffect(() => {
    if (autoLaunch && !launchedRef.current && isAuthenticated) {
      launchedRef.current = true
      launchGame()
    }
  }, [autoLaunch, isAuthenticated, launchGame])

  // Idle state - show launch button
  if (state === 'idle') {
    if (!isAuthenticated) {
      return (
        <div 
          className={cn(
            "relative bg-gradient-to-br from-muted/30 via-muted/20 to-background rounded-2xl flex items-center justify-center border border-border",
            className
          )}
          style={{ aspectRatio }}
        >
          <div className="text-center p-6">
            <LogIn className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">Login Required</h3>
            <p className="text-muted-foreground text-sm mb-4">
              Please log in to play {gameTitle || 'this game'}
            </p>
          </div>
        </div>
      )
    }

    return (
      <div 
        className={cn(
          "relative bg-gradient-to-br from-muted/30 via-muted/20 to-background rounded-2xl flex items-center justify-center border border-border",
          className
        )}
        style={{ aspectRatio }}
      >
        <div className="text-center p-6">
          <Button
            onClick={launchGame}
            size="lg"
            className="bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 text-primary-foreground font-bold px-8 py-6 text-lg"
          >
            Play {gameTitle || 'Game'}
          </Button>
        </div>
      </div>
    )
  }

  // Loading state
  if (state === 'loading') {
    return (
      <div 
        className={cn(
          "relative bg-gradient-to-br from-muted/30 via-muted/20 to-background rounded-2xl flex items-center justify-center border border-border",
          className
        )}
        style={{ aspectRatio }}
      >
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading {gameTitle || 'game'}...</p>
        </div>
      </div>
    )
  }

  // Error state
  if (state === 'error') {
    return (
      <div 
        className={cn(
          "relative bg-gradient-to-br from-destructive/10 via-muted/20 to-background rounded-2xl flex items-center justify-center border border-destructive/30",
          className
        )}
        style={{ aspectRatio }}
      >
        <div className="text-center p-6">
          <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">Unable to Load Game</h3>
          <p className="text-muted-foreground text-sm mb-4">{error}</p>
          <div className="flex gap-2 justify-center">
            <Button 
              variant="outline" 
              onClick={launchGame}
              className="gap-2"
            >
              <RefreshCw className="h-4 w-4" />
              Try Again
            </Button>
            {onClose && (
              <Button variant="ghost" onClick={handleClose}>
                Close
              </Button>
            )}
          </div>
        </div>
      </div>
    )
  }

  // Playing state - show iframe
  return (
    <div 
      ref={containerRef}
      className={cn(
        "relative bg-black rounded-2xl overflow-hidden",
        isFullscreen && "fixed inset-0 z-50 rounded-none",
        className
      )}
      style={{ aspectRatio: isFullscreen ? undefined : aspectRatio }}
    >
      {/* Game iframe */}
      {gameUrl && (
        <iframe
          ref={iframeRef}
          src={gameUrl}
          className="absolute inset-0 w-full h-full border-0"
          allow="autoplay; fullscreen; payment"
          sandbox="allow-scripts allow-same-origin allow-popups allow-forms allow-modals"
          title={gameTitle || 'Game'}
        />
      )}

      {/* Controls overlay */}
      <div className="absolute top-2 right-2 flex gap-2 z-10">
        <Button
          variant="secondary"
          size="icon"
          onClick={toggleFullscreen}
          className="bg-black/50 hover:bg-black/70 text-white border-0"
        >
          {isFullscreen ? (
            <Minimize2 className="h-4 w-4" />
          ) : (
            <Maximize2 className="h-4 w-4" />
          )}
        </Button>
        <Button
          variant="secondary"
          size="icon"
          onClick={handleClose}
          className="bg-black/50 hover:bg-black/70 text-white border-0"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}

/** Programmatic hook to fetch a game URL without rendering GameLauncher */
export function useGameUrl() {
  const { isAuthenticated } = useAuth()
  const [coinType] = useCoinType()
  const [loading, setLoading] = useState(false)

  const fetchUrl = useCallback(async (
    gameCode: string
  ): Promise<string | null> => {
    if (!isAuthenticated) {
      throw new GameLaunchError('Please log in to play', 401)
    }

    setLoading(true)
    try {
      const currency = mapCurrency(coinType)
      const language = getBrowserLocale()

      const response = await getGameUrl({
        game_code: gameCode,
        currency,
        language,
      })

      return response.url
    } finally {
      setLoading(false)
    }
  }, [isAuthenticated, coinType])

  return { fetchUrl, loading, isAuthenticated }
}

export default GameLauncher
