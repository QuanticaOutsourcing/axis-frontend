"use client"

import type React from "react"
import { useEffect, useMemo } from "react"
import type { Game } from "@/lib/data"
import GameGrid from "./game-grid"
import { useFavorites } from "./favorites-provider"
import { getCategoryIcon } from "@/lib/category-icons"

interface GameGridWithFavoritesProps {
  title?: string
  games: Game[]
  categorySlug?: string
  showAllUrl?: string
}

const GameGridWithFavorites: React.FC<GameGridWithFavoritesProps> = ({ 
  title, 
  games, 
  categorySlug, 
  showAllUrl 
}) => {
  const icon = categorySlug ? getCategoryIcon(categorySlug, title) : undefined
  const { favoriteStatusMap, registerGameIds } = useFavorites()

  // Get game IDs for this grid
  const gameIds = useMemo(() => {
    return games.filter(game => game.id).map(game => game.id!)
  }, [games])

  // Register game IDs with the favorites provider (will be batched)
  useEffect(() => {
    if (gameIds.length > 0) {
      registerGameIds(gameIds)
    }
  }, [gameIds, registerGameIds])

  return (
    <GameGrid 
      title={title} 
      games={games}
      icon={icon}
      showAllUrl={showAllUrl}
      favoriteStatusMap={favoriteStatusMap}
    />
  )
}

export default GameGridWithFavorites

