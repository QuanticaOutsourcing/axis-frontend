"use client"

import React from "react"
import { Game } from "@/lib/data"
import GameGrid from "./game-grid"
import { Clock, Heart } from "lucide-react"

interface FeaturedGamesSectionProps {
  recentlyPlayedGames: Game[]
  bookmarkedGames: Game[]
}

/**
 * Featured games section showing recently played and bookmarked games
 */
export function FeaturedGamesSection({ 
  recentlyPlayedGames, 
  bookmarkedGames 
}: FeaturedGamesSectionProps) {
  
  if (recentlyPlayedGames.length === 0 && bookmarkedGames.length === 0) {
    return null
  }

  return (
    <div className="space-y-6">
      {/* Recently Played */}
      {recentlyPlayedGames.length > 0 && (
        <GameGrid
          title="Recently Played"
          games={recentlyPlayedGames}
          icon={Clock}
          showAllUrl="/previously-played"
        />
      )}

      {/* My Favorites */}
      {bookmarkedGames.length > 0 && (
        <GameGrid
          title="My Favorites"
          games={bookmarkedGames}
          icon={Heart}
          showAllUrl="/favorites"
        />
      )}
    </div>
  )
}

export default FeaturedGamesSection
