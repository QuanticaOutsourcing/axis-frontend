"use client"

import {
  DisplayOrderApi,
  DisplayOrderDestination,
  EnhancedDisplayOrderResponseDto,
  BookmarksApi,
  DetailedBookmarkResponseDto,
  RecentlyPlayedResponseDto
} from "corebridge"

export interface LobbyPrefetchData {
  bookmarks: Promise<DetailedBookmarkResponseDto[]>
  recentlyPlayed: Promise<RecentlyPlayedResponseDto[]>
  lobbyItems: Promise<EnhancedDisplayOrderResponseDto[]>
}

// 🔒 IN-MEMORY CACHE (cleared on logout/login)
const lobbyItemsCacheMap = new Map<string, Promise<EnhancedDisplayOrderResponseDto[]>>()
let cachedBookmarksPromise: Promise<DetailedBookmarkResponseDto[]> | null = null
let cachedRecentlyPlayedPromise: Promise<RecentlyPlayedResponseDto[]> | null = null

/**
 * Normalize slug for cache key consistency
 */
function normalizeSlug(slug?: string): string {
  if (!slug || slug === '/') return 'default'
  return slug.replace(/^\/+|\/+$/g, '').toLowerCase()
}

/**
 * Start prefetching lobby data as early as possible
 * Called in useLayoutEffect (before paint)
 */
export function startLobbyPrefetch(slug?: string): LobbyPrefetchData {
  if (typeof window === 'undefined') {
    // SSR: return empty promises
    return {
      bookmarks: Promise.resolve([]),
      recentlyPlayed: Promise.resolve([]),
      lobbyItems: Promise.resolve([])
    }
  }

  const cacheKey = normalizeSlug(slug)

  // 🚀 USER-SPECIFIC DATA: Cache globally (reuse across all pages)
  if (!cachedBookmarksPromise) {
    cachedBookmarksPromise = BookmarksApi.getDetailedBookmarks('high').catch(() => [])
  }

  if (!cachedRecentlyPlayedPromise) {
    cachedRecentlyPlayedPromise = BookmarksApi.getRecentlyPlayed('high').catch(() => [])
  }

  // 🚀 PAGE-SPECIFIC DATA: Cache per slug
  let lobbyItemsPromise: Promise<EnhancedDisplayOrderResponseDto[]>

  if (lobbyItemsCacheMap.has(cacheKey)) {
    lobbyItemsPromise = lobbyItemsCacheMap.get(cacheKey)!
  } else {
    console.log(`[LobbyPrefetch] Fetching lobby items for: ${cacheKey}`)
    
    lobbyItemsPromise = (slug && slug !== '/' && cacheKey !== 'default')
      ? DisplayOrderApi.findByPageSlugAndDestination(slug, DisplayOrderDestination.LOBBY, 'high')
      : DisplayOrderApi.findByDefaultPageAndDestination(DisplayOrderDestination.LOBBY, 'high')

    lobbyItemsCacheMap.set(cacheKey, lobbyItemsPromise)
  }

  return {
    bookmarks: cachedBookmarksPromise,
    recentlyPlayed: cachedRecentlyPlayedPromise,
    lobbyItems: lobbyItemsPromise
  }
}

/**
 * Get prefetched data (started earlier)
 */
export function getLobbyPrefetch(slug?: string): LobbyPrefetchData {
  return startLobbyPrefetch(slug)
}

/**
 * Clear all caches - CRITICAL for security on logout/login
 * Called by AuthProvider on user change
 */
export function clearAllLobbyCache(): void {
  lobbyItemsCacheMap.clear()
  cachedBookmarksPromise = null
  cachedRecentlyPlayedPromise = null
  console.log('[LobbyPrefetch] 🔒 ALL cache cleared for security')
}

/**
 * Clear only page-specific cache (useful for manual refresh)
 */
export function clearPageCache(slug?: string): void {
  const cacheKey = normalizeSlug(slug)
  lobbyItemsCacheMap.delete(cacheKey)
  console.log(`[LobbyPrefetch] Page cache cleared for: ${cacheKey}`)
}

/**
 * Clear user-specific data cache (bookmarks, recently played)
 */
export function clearUserDataCache(): void {
  cachedBookmarksPromise = null
  cachedRecentlyPlayedPromise = null
  console.log('[LobbyPrefetch] User data cache cleared')
}
