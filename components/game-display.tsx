"use client"

import { useState, useCallback, useEffect } from "react"
import SlotGameSplash from "./slot-game-splash"
import GameLauncher from "./game-launcher"
import { Heart, Share2, Maximize2, Coins, Banknote, X } from "lucide-react"
import { addToRecentlyPlayed } from "@/app/actions/games"
import { useAuth } from "@/lib/auth-context"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { useCoinType } from "@/hooks/use-coin-type"
import { Button } from "@/components/ui/button"
import { useAppSelector } from "@/lib/redux/hooks"
import { selectActiveGame } from "@/lib/redux/slices/gameSlice"
import { GamesApi } from "corebridge"

interface GameDisplayProps {
  game: {
    id: string
    title: string
    imageUrl?: string
    provider?: string
    subtitle?: string
    type?: string
  }
  gameType: "slots" | "table" | "arcade"
}

export default function GameDisplay({ game: gameProp, gameType }: GameDisplayProps) {
  const activeGame = useAppSelector(selectActiveGame)
  const initialGame = activeGame
    ? { ...gameProp, ...activeGame }
    : gameProp

  const [game, setGame] = useState(initialGame)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isFavorite, setIsFavorite] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [coinType, setCoinType] = useCoinType()
  const isSweepsCoins = coinType === "SC"
  const { user } = useAuth()

  useEffect(() => {
    if (!gameProp.id) return

    let cancelled = false

    GamesApi.getGamesByIds({ gameIds: [gameProp.id] })
      .then((results) => {
        if (cancelled || !results || results.length === 0) return
        const fetched = results[0]
        setGame((prev) => ({
          ...prev,
          title: fetched.customData?.name || fetched.name || prev.title,
          imageUrl: fetched.customData?.tileUrl || fetched.image || prev.imageUrl,
          provider: fetched.providerDetails?.name || fetched.provider || prev.provider,
        }))
      })
      .catch((err) => {
        console.error('[GameDisplay] Failed to fetch game metadata:', err)
      })

    return () => { cancelled = true }
  }, [gameProp.id])

  const getGameTypeLabel = () => {
    switch (gameType) {
      case "slots":
        return "Slots"
      case "table":
        return "Table Games"
      case "arcade":
        return "Arcade"
      default:
        return "Game"
    }
  }

  const getGameDescription = () => {
    switch (gameType) {
      case "slots":
        return `${game.title} is an exciting slot game with a 5x3 reel layout, 25 paylines, and massive wins up to 15,000x your bets!`
      case "table":
        return `${game.title} is a classic table game featuring authentic casino gameplay and real-time betting action.`
      case "arcade":
        return `${game.title} is an exciting arcade game with fast-paced action and incredible winning potential!`
      default:
        return `Experience the thrill of ${game.title}.`
    }
  }

  const getGameplayDescription = () => {
    switch (gameType) {
      case "slots":
        return "This 5x3 reel slot game features an exciting bonus round offering green, red, and purple coins that can reveal big winnings."
      case "table":
        return "Master the rules and strategy of this classic table game. Place your bets, make your moves, and watch your winnings grow."
      case "arcade":
        return "Quick reflexes and smart decisions lead to big wins. This arcade game combines skill and luck for an unforgettable gaming experience."
      default:
        return "Experience engaging gameplay with exciting features and bonus rounds."
    }
  }

  const handlePlayGame = async () => {
    setIsPlaying(true)
    
    // Track recently played if user is logged in
    const token = localStorage.getItem('accessToken')
    
    if (token && game.id) {
      try {
        await addToRecentlyPlayed(game.id, token)
      } catch (error) {
        console.error('Failed to track recently played:', error)
        // Don't block gameplay if tracking fails
      }
    }
  }

  // Handle closing the game
  const handleCloseGame = useCallback(() => {
    setIsPlaying(false)
    setIsFullscreen(false)
  }, [])

  if (!isPlaying) {
    return (
      <div className="space-y-6 mt-3">
        {/* Game and Actions Card */}
        <div className="bg-card p-0 rounded-2xl border border-border overflow-hidden">
          {/* Game Content */}
          <div className="p-0">
            <SlotGameSplash
              gameTitle={game.title}
              gameImage={game.imageUrl || "/placeholder.jpg"}
              provider={game.provider}
              onPlay={handlePlayGame}
            />
          </div>

          {/* Action Toolbar */}
          <div className="border-t border-border bg-muted/30 px-2.5 py-2.5">
            <div className="flex gap-2 justify-between items-center">
             
              <div className="flex gap-2 justify-end items-center">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button 
                      onClick={() => setIsFavorite(!isFavorite)}
                      className={`p-2 rounded-lg transition-all ${
                        isFavorite 
                          ? "bg-gradient-to-r from-[#fe139c] to-[#c71cb8] text-white" 
                          : "bg-background border border-border hover:bg-accent text-foreground"
                      }`}
                    >
                      <Heart className={`w-4 h-4 ${isFavorite ? "fill-current" : ""}`} />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent>
                    {isFavorite ? "Remove from Favorites" : "Add to Favorites"}
                  </TooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <button className="p-2 bg-background border border-border hover:bg-accent rounded-lg transition-colors">
                      <Share2 className="w-4 h-4" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent>
                    Share Game
                  </TooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <button 
                      onClick={() => setIsFullscreen(!isFullscreen)}
                      className="p-2 bg-background border border-border hover:bg-accent rounded-lg transition-colors"
                    >
                      <Maximize2 className="w-4 h-4" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent>
                    {isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen"}
                  </TooltipContent>
                </Tooltip>
              </div>
               {/* Coin Type Tabs */}
               <div className="flex items-center gap-0.5 mr-2 sm:mr-4 bg-muted/50 border border-border/50 rounded-full p-1">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      onClick={() => setCoinType("GC")}
                      className={`flex items-center gap-1 sm:gap-1.5 px-3 py-1.5 rounded-full transition-all cursor-pointer ${
                        !isSweepsCoins 
                          ? "bg-background border border-border/50 text-foreground font-bold" 
                          : "text-muted-foreground hover:text-foreground hover:bg-background/50"
                      }`}
                    >
                      <Coins className={`h-3 w-3 text-amber-500 ${!isSweepsCoins ? "" : "opacity-30"}`} />
                      <span className="text-xs sm:hidden">GC</span>
                      <span className="text-xs hidden sm:inline">Gold Coins</span>
                    </button>
                  </TooltipTrigger>
                  <TooltipContent className="sm:hidden">Gold Coins</TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      onClick={() => setCoinType("SC")}
                      className={`flex items-center gap-1 sm:gap-1.5 px-3 py-1.5 rounded-full transition-all cursor-pointer ${
                        isSweepsCoins 
                          ? "bg-background border border-border/50 text-foreground font-bold" 
                          : "text-muted-foreground hover:text-foreground hover:bg-background/50"
                      }`}
                    >
                      <Banknote className={`h-3 w-3 text-emerald-500 ${isSweepsCoins ? "" : "opacity-30"}`} />
                      <span className="text-xs sm:hidden">SC</span>
                      <span className="text-xs hidden sm:inline">Sweepstake Coins</span>
                    </button>
                  </TooltipTrigger>
                  <TooltipContent className="sm:hidden">Sweepstake Coins</TooltipContent>
                </Tooltip>
              </div>
            </div>
          </div>
        </div>

        {/* Game Details Section */}
        <div className="bg-card rounded-lg p-4 sm:p-6 border border-border">
          <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 mb-6">
            <div className="flex-shrink-0 mx-auto sm:mx-0">
              {game.imageUrl && (
                <img
                  src={game.imageUrl}
                  alt={game.title}
                  className="w-32 h-32 rounded-lg object-cover shadow-lg"
                />
              )}
            </div>
            <div className="flex-1 gap-1 justify-between flex flex-col text-center sm:text-left">
              <div>
                <h2 className="text-2xl font-bold mb-0">{game.title}</h2>
                {(game.provider && game.provider!=='unknown') && (
                  <p className="text-muted-foreground mb-0">{game.provider}</p>
                )}
                {game.subtitle && (
                  <p className="text-muted-foreground mb-0">{game.subtitle}</p>
                )}
              </div>
              <div className="flex gap-2 flex-wrap mt-3 justify-center sm:justify-start">
                <span className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm font-medium">
                  {getGameTypeLabel()}
                </span>
                <span className="px-3 py-1 bg-accent text-accent-foreground rounded-full text-sm font-medium">
                  New Release
                </span>
                <span className="px-3 py-1 bg-muted text-muted-foreground rounded-full text-sm font-medium">
                  {game.provider || "Pragmatic Play"}
                </span>
              </div>
            </div>
          </div>

          {/* Description Content */}
          <div className="text-muted-foreground">
            <p>{getGameDescription()}</p>
            <p>
              Try this {game.provider || "Pragmatic Play"} video {gameType} game and enjoy the exciting features today.
            </p>
            
            <div className="mt-6">
              <h3 className="text-lg font-bold text-foreground mb-3">How to Play {game.title} & Gameplay</h3>
              <p>{getGameplayDescription()}</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 mt-3">
      {/* Game and Actions Card */}
      <div className="bg-card rounded-lg border border-border overflow-hidden">
        {/* Game Content - Use Real Game Launcher */}
        <div className="p-1 md:p-2">
          <GameLauncher
            gameId={game.id}
            gameTitle={game.title}
            onClose={handleCloseGame}
            autoLaunch={true}
            aspectRatio="16/9"
            className="min-h-[400px] md:min-h-[500px]"
          />
        </div>

        {/* Action Toolbar */}
        <div className="border-t border-border bg-muted/30 px-2.5 py-2.5">
          <div className="flex gap-2 justify-between items-center">
            
            <div className="flex gap-2 justify-end items-center">
              {/* Close game button */}
              <Tooltip>
                <TooltipTrigger asChild>
                  <button 
                    onClick={handleCloseGame}
                    className="p-2 bg-background border border-border hover:bg-accent rounded-lg transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </TooltipTrigger>
                <TooltipContent>Close Game</TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <button 
                    onClick={() => setIsFavorite(!isFavorite)}
                    className={`p-2 rounded-lg transition-all ${
                      isFavorite 
                        ? "bg-gradient-to-r from-[#fe139c] to-[#c71cb8] text-white" 
                        : "bg-background border border-border hover:bg-accent text-foreground"
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${isFavorite ? "fill-current" : ""}`} />
                  </button>
                </TooltipTrigger>
                <TooltipContent>
                  {isFavorite ? "Remove from Favorites" : "Add to Favorites"}
                </TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <button className="p-2 bg-background border border-border hover:bg-accent rounded-lg transition-colors">
                    <Share2 className="w-4 h-4" />
                  </button>
                </TooltipTrigger>
                <TooltipContent>
                  Share Game
                </TooltipContent>
              </Tooltip>
            </div>
            
            {/* Coin Type Tabs */}
            <div className="flex items-center gap-0.5 mr-2 sm:mr-4 bg-muted/50 border border-border/50 rounded-full p-1">
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    onClick={() => setCoinType("GC")}
                    className={`flex items-center gap-1 sm:gap-1.5 px-3 py-1.5 rounded-full transition-all cursor-pointer ${
                      !isSweepsCoins 
                        ? "bg-background border border-border/50 text-foreground font-bold" 
                        : "text-muted-foreground hover:text-foreground hover:bg-background/50"
                    }`}
                  >
                    <Coins className={`h-3 w-3 text-amber-500 ${!isSweepsCoins ? "" : "opacity-30"}`} />
                    <span className="text-xs sm:hidden">GC</span>
                    <span className="text-xs hidden sm:inline">Gold Coins</span>
                  </button>
                </TooltipTrigger>
                <TooltipContent className="sm:hidden">Gold Coins</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    onClick={() => setCoinType("SC")}
                    className={`flex items-center gap-1 sm:gap-1.5 px-3 py-1.5 rounded-full transition-all cursor-pointer ${
                      isSweepsCoins 
                        ? "bg-background border border-border/50 text-foreground font-bold" 
                        : "text-muted-foreground hover:text-foreground hover:bg-background/50"
                    }`}
                  >
                    <Banknote className={`h-3 w-3 text-emerald-500 ${isSweepsCoins ? "" : "opacity-30"}`} />
                    <span className="text-xs sm:hidden">SC</span>
                    <span className="text-xs hidden sm:inline">Sweepstake Coins</span>
                  </button>
                </TooltipTrigger>
                <TooltipContent className="sm:hidden">Sweepstake Coins</TooltipContent>
              </Tooltip>
            </div>
          </div>
        </div>
      </div>

      {/* Game Details Section */}
      <div className="bg-card rounded-lg p-4 sm:p-6 border border-border">
        <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 mb-6">
          <div className="flex-shrink-0 mx-auto sm:mx-0">
            {game.imageUrl && (
              <img
                src={game.imageUrl}
                alt={game.title}
                className="w-32 h-32 rounded-lg object-cover shadow-lg"
              />
            )}
          </div>
          <div className="flex-1 text-center sm:text-left">
            <h2 className="text-2xl font-bold mb-0">{game.title}</h2>
            {game.provider && (
              <p className="text-muted-foreground mb-0">{game.provider}</p>
            )}
            {game.subtitle && (
              <p className="text-muted-foreground mb-0">{game.subtitle}</p>
            )}
            <div className="flex gap-2 flex-wrap justify-center sm:justify-start">
              <span className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm font-medium">
                {getGameTypeLabel()}
              </span>
              <span className="px-3 py-1 bg-accent text-accent-foreground rounded-full text-sm font-medium">
                New Release
              </span>
              <span className="px-3 py-1 bg-muted text-muted-foreground rounded-full text-sm font-medium">
                {game.provider || "Pragmatic Play"}
              </span>
            </div>
          </div>
        </div>

        {/* Description Content */}
        <div className="space-y-4 text-muted-foreground">
          <p>{getGameDescription()}</p>
          <p>
            Try this {game.provider || "Pragmatic Play"} video {gameType} game and enjoy the exciting features today.
          </p>
          
          <div className="mt-6">
            <h3 className="text-lg font-bold text-foreground mb-3">How to Play {game.title} & Gameplay</h3>
            <p>{getGameplayDescription()}</p>
          </div>
        </div>
      </div>
    </div>
  )
}

