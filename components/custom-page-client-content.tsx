"use client"

import { useEffect, useLayoutEffect } from "react"
import { useRouter } from "next/navigation"
import { useLobbyData } from "@/hooks/use-lobby-data"
import { startLobbyPrefetch } from "@/lib/lobby-prefetch"
import LobbySections from "./lobby-sections"
import { FeaturedGamesSection } from "./featured-games-section"
import { Game } from "@/lib/data"
import { Games } from "corebridge"

interface CustomPageClientContentProps {
  currentPath: string
  hasCustomHero?: boolean
}

/**
 * Convert CoreBridge Games to frontend Game type
 */
function convertToFrontendGame(game: Games): Game {
  let gameType: "slots" | "table" | "arcade" = "slots"
  
  const typeNames = game.types?.map(t => t.name.toLowerCase()) || []
  const categoryNames = game.categories?.map(c => c.name.toLowerCase()) || []
  
  if (typeNames.some(t => t.includes('table')) || categoryNames.some(c => c.includes('table') || c.includes('blackjack') || c.includes('roulette'))) {
    gameType = "table"
  } else if (typeNames.some(t => t.includes('arcade')) || categoryNames.some(c => c.includes('arcade') || c.includes('crash'))) {
    gameType = "arcade"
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
  }
}

/**
 * Client component for custom page content
 * Handles lobby data fetching and rendering
 */
export function CustomPageClientContent({ 
  currentPath, 
  hasCustomHero = false 
}: CustomPageClientContentProps) {
  const router = useRouter()
  
  // 🚀 CRITICAL PERFORMANCE: Start prefetching before paint
  useLayoutEffect(() => {
    startLobbyPrefetch(currentPath)
  }, [currentPath])

  // Fetch lobby data
  const { 
    lobbySections, 
    isLoading, 
    error, 
    shouldRedirect 
  } = useLobbyData({ currentPath })

  // Redirect to home if no display orders found (and no hero)
  useEffect(() => {
    if (shouldRedirect && !isLoading) {
      if (hasCustomHero) {
        // If there's a hero, don't redirect - page can still be valid
        console.log(`[CustomPageClientContent] Hero present for /${currentPath}. Skipping redirect.`)
        return
      }
      console.log(`[CustomPageClientContent] No content for /${currentPath}. Redirecting to home.`)
      router.replace('/home')
    }
  }, [shouldRedirect, isLoading, hasCustomHero, currentPath, router])

  // Extract special sections
  const recentlyPlayedSection = lobbySections.find(s => s.id === 'recently-played')
  const bookmarksSection = lobbySections.find(s => s.id === 'bookmarks')
  
  // Filter main lobby sections (exclude special sections)
  const mainLobbySections = lobbySections.filter(
    section => section.id !== 'recently-played' && section.id !== 'bookmarks'
  )

  const hasFeaturedGames = 
    (recentlyPlayedSection?.games?.length || 0) > 0 || 
    (bookmarksSection?.games?.length || 0) > 0

  return (
    <div className="space-y-6 mt-4 sm:mt-10">
      <section className="px-2 md:px-16 space-y-6 md:space-y-8">
        
        {/* Featured Games Section - Recently Played & My Favorites */}
        {!isLoading && hasFeaturedGames && (
          <FeaturedGamesSection
            recentlyPlayedGames={recentlyPlayedSection?.games.map(convertToFrontendGame) || []}
            bookmarkedGames={bookmarksSection?.games.map(convertToFrontendGame) || []}
          />
        )}

        {/* Lobby sections - Main game grids */}
        <LobbySections
          lobbySections={mainLobbySections}
          isLoading={isLoading}
          error={error}
          highlightedSlug={null}
        />
        
      </section>
    </div>
  )
}

export default CustomPageClientContent
