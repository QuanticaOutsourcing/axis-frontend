"use client"

import React from "react"
import { LobbySection } from "@/hooks/use-lobby-data"
import { LobbyRowType, Games } from "corebridge"
import GameGrid from "./game-grid"
import { Game } from "@/lib/data"
import { Loader2 } from "lucide-react"

interface LobbySectionsProps {
  lobbySections: LobbySection[]
  isLoading: boolean
  error: string | null
  highlightedSlug?: string | null
}

/**
 * Convert CoreBridge Games type to frontend Game type
 */
function convertToFrontendGame(game: Games): Game {
  // Determine game type based on categories or types
  let gameType: "slots" | "table" | "arcade" = "slots"
  
  const typeNames = game.types?.map(t => t.name.toLowerCase()) || []
  const categoryNames = game.categories?.map(c => c.name.toLowerCase()) || []
  
  if (typeNames.some(t => t.includes('table')) || categoryNames.some(c => c.includes('table') || c.includes('blackjack') || c.includes('roulette') || c.includes('poker'))) {
    gameType = "table"
  } else if (typeNames.some(t => t.includes('arcade')) || categoryNames.some(c => c.includes('arcade') || c.includes('crash') || c.includes('instant'))) {
    gameType = "arcade"
  }

  // Check for badges/tags
  const tags: ('new' | 'exclusive')[] = []
  const topBadges = game.customData?.top_badges || []
  
  if (topBadges.some(b => b.TEXT?.toLowerCase().includes('new'))) {
    tags.push('new')
  }
  if (topBadges.some(b => b.TEXT?.toLowerCase().includes('exclusive'))) {
    tags.push('exclusive')
  }

  return {
    id: game.id,
    slug: game.guid || game.id,
    title: game.customData?.name || game.name,
    subtitle: game.name,
    type: gameType,
    provider: game.providerDetails?.name || game.provider,
    categories: categoryNames,
    imageUrl: game.customData?.tileUrl || game.image,
    tags: tags.length > 0 ? tags : undefined,
    playingCount: undefined
  }
}

/**
 * Render lobby sections with game grids
 */
export function LobbySections({ 
  lobbySections, 
  isLoading, 
  error,
  highlightedSlug
}: LobbySectionsProps) {
  
  // Loading state
  if (isLoading) {
    return (
      <div className="space-y-8">
        {/* Skeleton loaders */}
        {[1, 2, 3].map((i) => (
          <div key={i} className="space-y-4">
            <div className="h-8 w-48 bg-muted animate-pulse rounded-lg" />
            <div className="flex gap-4 overflow-hidden">
              {[1, 2, 3, 4, 5, 6].map((j) => (
                <div 
                  key={j} 
                  className="w-[95px] md:w-[135px] aspect-[2/3] bg-muted animate-pulse rounded-xl flex-shrink-0" 
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    )
  }

  // Error state
  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <p className="text-destructive mb-4">{error}</p>
        <button 
          onClick={() => window.location.reload()}
          className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90"
        >
          Try Again
        </button>
      </div>
    )
  }

  // Empty state
  if (lobbySections.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <p className="text-muted-foreground">No games available at the moment.</p>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {lobbySections.map((section) => {
        // Skip carousel lists for now (can be implemented separately)
        if (section.type === 'CAROUSEL_LISTS') {
          return null
        }

        // Convert games to frontend format
        const frontendGames = section.games.map(convertToFrontendGame)

        // Check if this section should be highlighted (for deeplinks)
        const isHighlighted = highlightedSlug === section.slug

        return (
          <div 
            key={section.id}
            id={section.slug}
            className={`scroll-mt-20 ${isHighlighted ? 'ring-2 ring-primary ring-offset-4 ring-offset-background rounded-xl' : ''}`}
          >
            <GameGrid
              title={section.title}
              games={frontendGames}
              showAllUrl={section.slug ? `#${section.slug}` : undefined}
            />
          </div>
        )
      })}
    </div>
  )
}

export default LobbySections
