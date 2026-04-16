"use client"
import { CardBody, CardContainer, CardItem } from "@/components/ui/shadcn-io/3d-card";

import type React from "react"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import type { Game } from "@/lib/data"
import { Heart, Zap, Info } from "lucide-react"
import { toggleFavorite } from "@/app/actions/games"
import { useFavorites } from "./favorites-provider"
import { toast } from "sonner"

interface GameCardProps {
  game: Game
  onClick: () => void
  initialIsFavorite?: boolean
  useFixedWidth?: boolean
}

const GameCard: React.FC<GameCardProps> = ({ game, onClick, initialIsFavorite = false, useFixedWidth = false }) => {
  const hasNew = game.tags?.includes('new') ?? false
  const hasExclusive = game.tags?.includes('exclusive') ?? false
  const router = useRouter()
  const { updateFavoriteStatus } = useFavorites()
  const [isFavorite, setIsFavorite] = useState(initialIsFavorite)
  const [isToggling, setIsToggling] = useState(false)
  const [justClicked, setJustClicked] = useState(false)

  // Update favorite state when initialIsFavorite prop changes
  useEffect(() => {
    setIsFavorite(initialIsFavorite)
  }, [initialIsFavorite])

  // Get the route for this game
  const getGameRoute = () => {
    switch (game.type) {
      case 'slots':
        return `/slots/${game.slug}`
      case 'table':
        return `/table-games/${game.slug}`
      case 'arcade':
        return `/arcade/${game.slug}`
      default:
        return `/slots/${game.slug}`
    }
  }

  // Prefetch on hover for faster navigation
  const handleMouseEnter = () => {
    const route = getGameRoute()
    router.prefetch(route)
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      onClick()
    }
  }

  const handleHeartClick = async (event: React.MouseEvent) => {
    event.stopPropagation() // Prevent triggering the card click

    if (!game.id || isToggling) return

    // Show immediate visual feedback with bounce effect
    setIsFavorite(!isFavorite)
    setIsToggling(true)
    setJustClicked(true)

    // Reset bounce effect after animation
    setTimeout(() => setJustClicked(false), 300)

    try {
      // Get token from localStorage
      const token = localStorage.getItem('accessToken')
      const result = await toggleFavorite(game.id, token || undefined)
      if (result.success) {
        setIsFavorite(result.is_favorite)
        // Update the favorites context to notify other components
        updateFavoriteStatus(game.id, result.is_favorite)

        // Show toast notification
        if (result.is_favorite) {
          toast.success('Added to Favorites', {
            description: `${game.title} has been added to your favorites`,
            position: 'top-center',
            duration: 10000,
            closeButton: true,
            className: '!border-1 !border-foreground/20 !shadow-lg',
            icon: (
              <div className="flex h-5 w-5 items-center justify-center rounded-full bg-primary">
                <Info className="h-3 w-3 text-primary-foreground" />
              </div>
            ),
          })
        } else {
          toast.success('Removed from Favorites', {
            description: `${game.title} has been removed from your favorites`,
            position: 'top-center',
            duration: 10000,
            closeButton: true,
            className: '!border-1 !border-foreground/20 !shadow-lg',
            icon: (
              <div className="flex h-5 w-5 items-center justify-center rounded-full bg-primary">
                <Info className="h-3 w-3 text-primary-foreground" />
              </div>
            ),
          })
        }
      } else {
        // Revert on failure
        setIsFavorite(!isFavorite)
        toast.error('Failed to update favorite', {
          description: result.message || 'Please try again',
          duration: 10000,
        })
      }
    } catch (error) {
      console.error('Error toggling favorite:', error)
      // Revert on error
      setIsFavorite(!isFavorite)
      toast.error('Failed to update favorite', {
        description: 'Please try again',
        duration: 2000,
      })
    } finally {
      setIsToggling(false)
    }
  }

  return (
    <div
      onClick={onClick}
      onKeyDown={handleKeyDown}
      onMouseEnter={handleMouseEnter}
      role="button"
      tabIndex={0}
      aria-label={`View details for ${game.title}`}
      className={`group cursor-pointer transition-all duration-300 hover:-translate-y-1 ${useFixedWidth ? 'w-[95px] md:w-[135px] flex-shrink-0' : 'w-full'} focus:outline-none rounded-lg`}
    >
      <CardContainer className="inter-var" containerClassName="pt-2 pb-2">
        <CardBody className="relative group/card dark:hover:shadow-xl dark:hover:shadow-pink-600/[0.1] dark:bg-black w-auto aspect-[2/3] h-auto rounded-xl">
          <CardItem
            translateZ="50"
            className="text-xl font-bold text-neutral-600 dark:text-white rounded-xl overflow-hidden hover:shadow-md"
          >
            <img
              src={game.imageUrl || "/placeholder.svg"}
              alt={game.title}
              className="w-full aspect-[2/3] h-full object-cover"
              loading="eager"
            />

            {/* Tags */}
            <div className="absolute top-2 right-2 flex flex-col items-end space-y-1">
              {hasNew && (
                <span className="bg-pink-600 shadow-xs text-white text-xs font-medium px-2 py-1 rounded-xl">New</span>
              )}
              {hasExclusive && (
                <div className="bg-card border border-border shadow-xs text-xs font-medium px-2 h-6 flex flex-col justify-center align-center rounded-xl">
                  <span className="leading-loose bg-gradient-to-r from-primary to-purple-500 bg-clip-text text-transparent">
                    Exclusive
                  </span>
                </div>
              )}
            </div>

            {/* Heart Button - Always visible on small screens, hover-only on larger screens when not favorited */}
            <button
              onClick={handleHeartClick}
              disabled={isToggling || !game.id}
              className={`absolute top-2 left-2 z-20 rounded-xl p-1.5 transition-all duration-200 ${isFavorite
                ? 'bg-primary text-white hover:bg-primary/90 hover:scale-110 opacity-100'
                : 'bg-black bg-opacity-70 text-white hover:bg-opacity-90 hover:scale-110 opacity-100 md:opacity-0 md:group-hover:opacity-100'
                } ${isToggling ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'} ${justClicked ? 'animate-bounce' : ''
                }`}
              aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
            >
              <Heart
                className={`w-4 h-4 transition-all duration-200 ${isFavorite ? 'fill-white' : ''
                  } ${isToggling ? 'animate-pulse' : ''}`}
              />
            </button>
          </CardItem>
          {/* <div className="pt-1.5 mx-auto">
            <div className="flex items-center space-x-1.5">
              <Zap className="w-4 h-4 text-primary" />
              <p className="text-xs text-muted-foreground font-medium">
                <span className="font-bold">{game.playingCount?.toLocaleString() ?? 0}</span> wins<span className="md:inline hidden"> today</span>
              </p>
            </div>
          </div> */}
        </CardBody>

      </CardContainer>


    </div>
  )
}

export default GameCard
