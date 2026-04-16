"use client"

import { useState, useEffect, useCallback } from "react"
import {
  DisplayOrderType,
  LobbyRowType,
  EnhancedDisplayOrderResponseDto,
  GamesApi,
  Games
} from "corebridge"
import { getLobbyPrefetch, clearUserDataCache } from "@/lib/lobby-prefetch"

export interface LobbySection {
  id: string
  title: string
  games: Games[]
  lobbyRowType: LobbyRowType
  order: number
  type: 'GAMES' | 'CAROUSEL_LISTS'
  carouselListId?: string
  slug?: string  // For deeplinks
}

interface UseLobbyDataProps {
  currentPath?: string
}

interface UseLobbyDataReturn {
  lobbySections: LobbySection[]
  allGames: Games[]
  isLoading: boolean
  error: string | null
  shouldRedirect: boolean
  refetch: (clearUserData?: boolean) => Promise<void>
}

/**
 * Hook to fetch and manage lobby data (display orders, games)
 */
export function useLobbyData({ currentPath }: UseLobbyDataProps = {}): UseLobbyDataReturn {
  const [lobbySections, setLobbySections] = useState<LobbySection[]>([])
  const [allGames, setAllGames] = useState<Games[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [shouldRedirect, setShouldRedirect] = useState(false)

  const fetchLobbyData = useCallback(async (clearUserData?: boolean) => {
    setIsLoading(true)
    setError(null)
    setShouldRedirect(false)

    if (clearUserData) {
      clearUserDataCache()
    }

    try {
      // Get prefetched data (started early in useLayoutEffect)
      const prefetch = getLobbyPrefetch(currentPath)

      console.log(`[useLobbyData] Fetching lobby data for: ${currentPath || 'default'}`)

      // 🚀 PHASE 1: Load critical lobby items first
      const lobbyItems = await prefetch.lobbyItems

      console.log(`[useLobbyData] Received ${lobbyItems?.length || 0} lobby items`)

      if (!lobbyItems || lobbyItems.length === 0) {
        console.log('[useLobbyData] No lobby items found, setting shouldRedirect')
        setShouldRedirect(true)
        setIsLoading(false)
        return
      }

      // Process each display order
      const sections = await Promise.all(
        lobbyItems.map(async (item): Promise<LobbySection | null> => {
          const displayName = item.custom_name || item.entity_name || "Unknown"
          const lobbyRowType = item.lobby_row_type || LobbyRowType.SINGLE
          const slug = generateSlug(displayName)

          // Handle CAROUSEL_LISTS - render as special carousel
          if (item.type === DisplayOrderType.CAROUSEL_LISTS) {
            return {
              id: item.id,
              title: displayName,
              games: [],
              lobbyRowType,
              order: item.order,
              type: 'CAROUSEL_LISTS',
              carouselListId: item.entity_id,
              slug
            }
          }

          // Handle GAMES_LISTS - games already embedded
          if (item.type === DisplayOrderType.GAMES_LISTS) {
            const games = item.games_list_data?.items
              ?.filter(i => i.enabled && i.game_data)
              .map(i => i.game_data as Games) || []

            return games.length > 0 ? {
              id: item.id,
              title: displayName,
              games,
              lobbyRowType,
              order: item.order,
              type: 'GAMES',
              slug
            } : null
          }

          // Handle GAME_TYPES
          if (item.type === DisplayOrderType.GAME_TYPES) {
            try {
              const entityName = item.entity_name || ''
              const games = await GamesApi.getGamesByType(entityName)
              return games.length > 0 ? {
                id: item.id,
                title: displayName,
                games,
                lobbyRowType,
                order: item.order,
                type: 'GAMES',
                slug
              } : null
            } catch (err) {
              console.error(`[useLobbyData] Failed to fetch games by type: ${item.entity_name}`, err)
              return null
            }
          }

          // Handle CATEGORIES
          if (item.type === DisplayOrderType.CATEGORIES) {
            try {
              const entityName = item.entity_name || ''
              const games = await GamesApi.getGamesByCategory(entityName)
              return games.length > 0 ? {
                id: item.id,
                title: displayName,
                games,
                lobbyRowType,
                order: item.order,
                type: 'GAMES',
                slug
              } : null
            } catch (err) {
              console.error(`[useLobbyData] Failed to fetch games by category: ${item.entity_name}`, err)
              return null
            }
          }

          // Skip CUSTOM_PAGES type (navigation links, not game sections)
          return null
        })
      )

      const validSections = sections
        .filter((s): s is LobbySection => s !== null)
        .sort((a, b) => a.order - b.order)

      // Collect all games for search/filtering
      const allGamesList = validSections
        .filter(s => s.type === 'GAMES')
        .flatMap(s => s.games)

      // Remove duplicates by ID
      const uniqueGames = Array.from(
        new Map(allGamesList.map(g => [g.id, g])).values()
      )

      setLobbySections(validSections)
      setAllGames(uniqueGames)
      setIsLoading(false)

      // 🚀 PHASE 2: Load non-critical data in background
      Promise.allSettled([
        prefetch.bookmarks,
        prefetch.recentlyPlayed
      ]).then(([bookmarksResult, recentlyPlayedResult]) => {
        const bookmarkedGames = bookmarksResult.status === 'fulfilled' 
          ? bookmarksResult.value as Games[]
          : []
        const recentlyPlayedGames = recentlyPlayedResult.status === 'fulfilled'
          ? recentlyPlayedResult.value as Games[]
          : []

        // Add bookmarks section if has data
        if (bookmarkedGames.length > 0) {
          setLobbySections(prev => {
            const hasBookmarks = prev.some(s => s.id === 'bookmarks')
            if (hasBookmarks) return prev
            return [{
              id: 'bookmarks',
              title: 'My Favorites',
              games: bookmarkedGames,
              lobbyRowType: LobbyRowType.SINGLE,
              order: -2,
              type: 'GAMES',
              slug: 'my-favorites'
            }, ...prev]
          })
        }

        // Add recently played section if has data
        if (recentlyPlayedGames.length > 0) {
          setLobbySections(prev => {
            const hasRecentlyPlayed = prev.some(s => s.id === 'recently-played')
            if (hasRecentlyPlayed) return prev
            return [{
              id: 'recently-played',
              title: 'Recently Played',
              games: recentlyPlayedGames,
              lobbyRowType: LobbyRowType.SINGLE,
              order: -1,
              type: 'GAMES',
              slug: 'recently-played'
            }, ...prev]
          })
        }
      })

    } catch (err) {
      console.error('[useLobbyData] Error fetching lobby data:', err)
      setError(err instanceof Error ? err.message : 'Failed to load lobby data')
      setIsLoading(false)
    }
  }, [currentPath])

  useEffect(() => {
    fetchLobbyData()
  }, [fetchLobbyData])

  return {
    lobbySections,
    allGames,
    isLoading,
    error,
    shouldRedirect,
    refetch: fetchLobbyData
  }
}

/**
 * Generate URL-friendly slug from title
 */
function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}
