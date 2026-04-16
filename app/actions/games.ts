'use server'

import { Game } from '@/lib/data'

// Backend URL configuration - can be overridden via environment variables
const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'
const API_SECRET_KEY = process.env.API_SECRET_KEY || process.env.NEXT_PUBLIC_API_SECRET_KEY || ''

// Helper function to create headers with API key
function getHeaders(includeAuth?: string): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  }
  
  // Add API key if available
  if (API_SECRET_KEY) {
    headers['X-API-Key'] = API_SECRET_KEY
  }
  
  // Add authorization token if provided
  if (includeAuth) {
    headers['Authorization'] = `Bearer ${includeAuth}`
  }
  
  return headers
}

export interface BackendGame {
  id: string
  title: string
  image_url: string
  exclusive: boolean
  new_game: boolean
  slug: string
  provider: string
  game_type: string
}

export interface BackendCategoryResponse {
  title: string
  slug: string
  url: string
  category: boolean
  pagination: {
    total_games: number
    page: number
    limit: number
    total_pages: number
  }
  games: BackendGame[]
}

export interface BackendCategory {
  icon?: string
  title: string
  file?: string | null
  type: string
  total_games: number
  category: boolean
  url?: string
  slug: string
}

/**
 * Fetch games by category
 */
export async function getGamesByCategory(
  categorySlug: string, 
  limit: number = 12
): Promise<Game[]> {
  try {
    const response = await fetch(
      `${BACKEND_URL}/api/games/category/${categorySlug}?limit=${limit}`,
      {
        method: 'GET',
        headers: getHeaders(),
        // Add cache control for better performance
        next: { revalidate: 300 } // Cache for 5 minutes
      }
    )

    if (!response.ok) {
      console.error(`Failed to fetch games for category ${categorySlug}:`, response.statusText)
      return []
    }

    // console.log('response.json', await response.json())

    const data: BackendCategoryResponse = await response.json()
    
    // Convert backend game format to frontend Game format
    const convertedGames: Game[] = data.games.map((game: BackendGame) => ({
      id: game.id,
      slug: game.slug || game.title.toLowerCase().replace(/\s+/g, '-'),
      title: game.title,
      subtitle: game.title,
      type: "slots" as const, // Default to slots, could be determined by category
      provider: game.provider || "unknown",
      categories: [],
      imageUrl: game.image_url,
      tags: [
        ...(game.exclusive ? ['exclusive' as const] : []),
        ...(game.new_game ? ['new' as const] : [])
      ],
      playingCount: Math.floor(Math.random() * 5000) + 100 // Random playing count
    }))

    return convertedGames
  } catch (error) {
    console.error(`Error fetching games for category ${categorySlug}:`, error)
    return []
  }
}

/**
 * Fetch all games
 */
export async function getAllGames(
  limit: number = 20,
  page: number = 1
): Promise<Game[]> {
  try {
    const response = await fetch(
      `${BACKEND_URL}/api/games?limit=${limit}&page=${page}`,
      {
        method: 'GET',
        headers: getHeaders(),
        next: { revalidate: 300 } // Cache for 5 minutes
      }
    )

    if (!response.ok) {
      console.error('Failed to fetch all games:', response.statusText)
      return []
    }

    const data: BackendCategoryResponse = await response.json()
    
    // Convert backend game format to frontend Game format
    const convertedGames: Game[] = data.games.map((game: BackendGame) => ({
      id: game.id,
      slug: game.slug || game.title.toLowerCase().replace(/\s+/g, '-'),
      title: game.title,
      subtitle: game.title,
      type: "slots" as const,
      provider: game.provider || "unknown",
      categories: [],
      imageUrl: game.image_url,
      tags: [
        ...(game.exclusive ? ['exclusive' as const] : []),
        ...(game.new_game ? ['new' as const] : [])
      ],
      playingCount: Math.floor(Math.random() * 5000) + 100
    }))

    return convertedGames
  } catch (error) {
    console.error('Error fetching all games:', error)
    return []
  }
}

/**
 * Fetch categories
 */
export async function getCategories(): Promise<BackendCategory[]> {
  try {
    const response = await fetch(
      `${BACKEND_URL}/api/categories`,
      {
        method: 'GET',
        headers: getHeaders(),
        next: { revalidate: 600 } // Cache for 10 minutes
      }
    )

    if (!response.ok) {
      console.error('Failed to fetch categories:', response.statusText)
      return []
    }

    const categories = await response.json()
    return categories
  } catch (error) {
    console.error('Error fetching categories:', error)
    return []
  }
}

/**
 * Fetch providers
 */
export async function getProviders() {
  try {
    const response = await fetch(
      `${BACKEND_URL}/api/providers`,
      {
        method: 'GET',
        headers: getHeaders(),
        next: { revalidate: 600 } // Cache for 10 minutes
      }
    )

    if (!response.ok) {
      console.error('Failed to fetch providers:', response.statusText)
      return []
    }

    const data = await response.json()
    // Map backend provider format to frontend format
    const mappedProviders = (data.providers || []).map((provider: any) => ({
      id: provider.id,
      title: provider.title,
      image_url: provider.image_url,
      slug: provider.slug,
      gameCount: provider.game_count || Math.floor(Math.random() * 200) + 10 // Use backend game count or random number between 10-210
    }))
    return mappedProviders
  } catch (error) {
    console.error('Error fetching providers:', error)
    return []
  }
}

/**
 * Fetch games by provider
 */
export async function getGamesByProvider(
  providerId: string, 
  limit: number = 20,
  page: number = 1
): Promise<{ games: Game[]; pagination: BackendCategoryResponse['pagination']; provider: { title: string; slug: string } }> {
  try {
    const response = await fetch(
      `${BACKEND_URL}/api/games/provider/${providerId}?limit=${limit}&page=${page}`,
      {
        method: 'GET',
        headers: getHeaders(),
        next: { revalidate: 300 } // Cache for 5 minutes
      }
    )

    if (!response.ok) {
      console.error(`Failed to fetch games for provider ${providerId}:`, response.statusText)
      return { games: [], pagination: { total_games: 0, page: 1, limit: 20, total_pages: 0 }, provider: { title: '', slug: '' } }
    }

    const data: BackendCategoryResponse & { title: string; slug: string } = await response.json()
    
    // Convert backend game format to frontend Game format
    const convertedGames: Game[] = data.games.map((game: BackendGame) => ({
      id: game.id,
      slug: game.slug || game.title.toLowerCase().replace(/\s+/g, '-'),
      title: game.title,
      subtitle: game.title,
      type: (game.game_type === 'slots' || game.game_type === 'slot') ? 'slots' as const : 
            game.game_type === 'table' ? 'table' as const : 'arcade' as const,
      provider: game.provider || "unknown",
      categories: [],
      imageUrl: game.image_url,
      tags: [
        ...(game.exclusive ? ['exclusive' as const] : []),
        ...(game.new_game ? ['new' as const] : [])
      ],
      playingCount: Math.floor(Math.random() * 5000) + 100
    }))

    return { 
      games: convertedGames, 
      pagination: data.pagination,
      provider: { title: data.title, slug: data.slug }
    }
  } catch (error) {
    console.error(`Error fetching games for provider ${providerId}:`, error)
    return { games: [], pagination: { total_games: 0, page: 1, limit: 20, total_pages: 0 }, provider: { title: '', slug: '' } }
  }
}

/**
 * Fetch games for the slots page (all slot games)
 */
export async function getSlotsGames(
  limit: number = 100, 
  page: number = 1
): Promise<{ games: Game[]; pagination: BackendCategoryResponse['pagination'] }> {
  try {
    const response = await fetch(
      `${BACKEND_URL}/api/games?limit=${limit}&page=${page}`,
      {
        method: 'GET',
        headers: getHeaders(),
        next: { revalidate: 300 } // Cache for 5 minutes
      }
    )

    if (!response.ok) {
      console.error('Failed to fetch slots games:', response.statusText)
      return { games: [], pagination: { total_games: 0, page: 1, limit: 100, total_pages: 0 } }
    }

    const data: BackendCategoryResponse = await response.json()
    
    // Convert backend game format to frontend Game format
    const convertedGames: Game[] = data.games.map((game: BackendGame) => ({
      id: game.id,
      slug: game.slug || game.title.toLowerCase().replace(/\s+/g, '-'),
      title: game.title,
      subtitle: game.title,
      type: "slots" as const,
      provider: game.provider || "unknown",
      categories: [],
      imageUrl: game.image_url,
      tags: [
        ...(game.exclusive ? ['exclusive' as const] : []),
        ...(game.new_game ? ['new' as const] : [])
      ],
      playingCount: Math.floor(Math.random() * 5000) + 100
    }))

    return { games: convertedGames, pagination: data.pagination }
  } catch (error) {
    console.error('Error fetching slots games:', error)
    return { games: [], pagination: { total_games: 0, page: 1, limit: 100, total_pages: 0 } }
  }
}

/**
 * Fetch table games specifically
 */
export async function getTableGames(limit: number = 100): Promise<Game[]> {
  try {
    // Define the specific table game IDs from the original data
    const tableGameIds = [
      'ClassicMultihandBlackjack',
      'evo_5553', 
      'classic-mines',
      'classic-dice',
      'classic-hilo'
    ]
    
    // Fetch all games and filter for table games
    const response = await fetch(
      `${BACKEND_URL}/api/games?limit=1000`, // Get more games to filter
      {
        method: 'GET',
        headers: getHeaders(),
        next: { revalidate: 300 } // Cache for 5 minutes
      }
    )

    if (!response.ok) {
      console.error('Failed to fetch games for filtering:', response.statusText)
      return []
    }

    const data: BackendCategoryResponse = await response.json()
    
    // Filter for the specific table games
    const tableGames = data.games.filter(game => tableGameIds.includes(game.id))
    
    // Convert backend game format to frontend Game format
    const convertedGames: Game[] = tableGames.map((game: BackendGame) => ({
      id: game.id,
      slug: game.slug || game.title.toLowerCase().replace(/\s+/g, '-'),
      title: game.title,
      subtitle: game.title,
      type: "table" as const, // Mark as table games
      provider: game.provider || "unknown",
      categories: [],
      imageUrl: game.image_url,
      tags: [
        ...(game.exclusive ? ['exclusive' as const] : []),
        ...(game.new_game ? ['new' as const] : [])
      ],
      playingCount: Math.floor(Math.random() * 5000) + 100
    }))

    return convertedGames
  } catch (error) {
    console.error('Error fetching table games:', error)
    return []
  }
}

/**
 * Fetch arcade games specifically
 */
export async function getArcadeGames(limit: number = 100): Promise<Game[]> {
  try {
    // Define the specific arcade game IDs from the original data
    const arcadeGameIds = [
      'classic-mines',
      'classic-dice', 
      'classic-hilo',
      'hilo-deluxe'
    ]
    
    // Fetch all games and filter for arcade games
    const response = await fetch(
      `${BACKEND_URL}/api/games?limit=1000`, // Get more games to filter
      {
        method: 'GET',
        headers: getHeaders(),
        next: { revalidate: 300 } // Cache for 5 minutes
      }
    )

    if (!response.ok) {
      console.error('Failed to fetch games for filtering:', response.statusText)
      return []
    }

    const data: BackendCategoryResponse = await response.json()
    
    // Filter for the specific arcade games
    const arcadeGames = data.games.filter(game => arcadeGameIds.includes(game.id))
    
    // Convert backend game format to frontend Game format
    const convertedGames: Game[] = arcadeGames.map((game: BackendGame) => ({
      id: game.id,
      slug: game.slug || game.title.toLowerCase().replace(/\s+/g, '-'),
      title: game.title,
      subtitle: game.title,
      type: "arcade" as const, // Mark as arcade games
      provider: game.provider || "unknown",
      categories: [],
      imageUrl: game.image_url,
      tags: [
        ...(game.exclusive ? ['exclusive' as const] : []),
        ...(game.new_game ? ['new' as const] : [])
      ],
      playingCount: Math.floor(Math.random() * 5000) + 100
    }))

    return convertedGames
  } catch (error) {
    console.error('Error fetching arcade games:', error)
    return []
  }
}

// Favorites server actions
export async function toggleFavorite(gameId: string, token?: string): Promise<{ success: boolean; is_favorite: boolean; message: string }> {
  try {
    // Check if token is provided
    if (!token) {
      return {
        success: false,
        is_favorite: false,
        message: 'Please log in to add favorites'
      }
    }

    const response = await fetch(`${BACKEND_URL}/api/favorites/toggle`, {
      method: 'POST',
      headers: getHeaders(token),
      body: JSON.stringify({ game_id: gameId }),
    })

    if (!response.ok) {
      // Handle specific error cases
      if (response.status === 401) {
        return {
          success: false,
          is_favorite: false,
          message: 'Please log in to add favorites'
        }
      }
      throw new Error('Failed to toggle favorite')
    }

    const data = await response.json()
    
    // Note: We don't revalidate paths here because favorites are managed client-side
    // with optimistic updates. This prevents unnecessary page rerenders.
    // If you need to revalidate, only do it for the favorites page:
    // const { revalidatePath } = await import('next/cache')
    // revalidatePath('/favorites')
    
    return {
      success: true,
      is_favorite: data.is_favorite,
      message: data.message
    }
  } catch (error) {
    console.error('Error toggling favorite:', error)
    return {
      success: false,
      is_favorite: false,
      message: 'Failed to toggle favorite'
    }
  }
}

export async function getFavorites(page: number = 1, limit: number = 20, token?: string): Promise<{ games: Game[]; pagination: BackendCategoryResponse['pagination'] }> {
  try {
    const response = await fetch(
      `${BACKEND_URL}/api/favorites?page=${page}&limit=${limit}`,
      {
        method: 'GET',
        headers: getHeaders(token),
        cache: 'no-store' // Don't cache - favorites need to be fresh
      }
    )

    if (!response.ok) {
      console.error('Failed to fetch favorites:', response.statusText)
      return { games: [], pagination: { total_games: 0, page: 1, limit: 20, total_pages: 0 } }
    }

    const data = await response.json()
    
    // Convert backend game format to frontend Game format
    const convertedGames: Game[] = data.games.map((game: BackendGame) => ({
      id: game.id,
      slug: game.slug || game.title.toLowerCase().replace(/\s+/g, '-'),
      title: game.title,
      subtitle: game.title,
      type: (game.game_type === 'slots' || game.game_type === 'slot') ? 'slots' as const : 
            game.game_type === 'table' ? 'table' as const : 'arcade' as const,
      provider: game.provider || "unknown",
      categories: [],
      imageUrl: game.image_url,
      tags: [
        ...(game.exclusive ? ['exclusive' as const] : []),
        ...(game.new_game ? ['new' as const] : [])
      ],
      playingCount: Math.floor(Math.random() * 5000) + 100
    }))

    return {
      games: convertedGames,
      pagination: data.pagination
    }
  } catch (error) {
    console.error('Error fetching favorites:', error)
    return { games: [], pagination: { total_games: 0, page: 1, limit: 20, total_pages: 0 } }
  }
}

export async function getFavoriteStatus(gameIds: string[], token?: string): Promise<Record<string, boolean>> {
  try {
    const response = await fetch(`${BACKEND_URL}/api/favorites/status`, {
      method: 'POST',
      headers: getHeaders(token),
      body: JSON.stringify({ game_ids: gameIds }),
    })

    if (!response.ok) {
      console.error('Failed to fetch favorite status:', response.statusText)
      return {}
    }

    const data = await response.json()
    return data.favorites || {}
  } catch (error) {
    console.error('Error fetching favorite status:', error)
    return {}
  }
}

/**
 * Search games by query
 */
export async function searchGames(query: string, limit: number = 20): Promise<Game[]> {
  try {
    if (!query || query.trim() === '') {
      return []
    }

    const response = await fetch(
      `${BACKEND_URL}/api/games/search?q=${encodeURIComponent(query)}&limit=${limit}`,
      {
        method: 'GET',
        headers: getHeaders(),
        cache: 'no-store' // Don't cache search results
      }
    )

    if (!response.ok) {
      console.error('Failed to search games:', response.statusText)
      return []
    }

    const data = await response.json()
    
    // Convert backend game format to frontend Game format
    const convertedGames: Game[] = data.results.map((game: BackendGame) => ({
      id: game.id,
      slug: game.slug || game.title.toLowerCase().replace(/\s+/g, '-'),
      title: game.title,
      subtitle: game.title,
      type: (game.game_type === 'slots' || game.game_type === 'slot') ? 'slots' as const : 
            game.game_type === 'table' ? 'table' as const : 'arcade' as const,
      provider: game.provider || "unknown",
      categories: [],
      imageUrl: game.image_url,
      tags: [
        ...(game.exclusive ? ['exclusive' as const] : []),
        ...(game.new_game ? ['new' as const] : [])
      ],
      playingCount: Math.floor(Math.random() * 5000) + 100
    }))

    return convertedGames
  } catch (error) {
    console.error('Error searching games:', error)
    return []
  }
}

/**
 * Add a game to recently played
 */
export async function addToRecentlyPlayed(gameId: string, token: string): Promise<{ success: boolean; error?: string }> {
  try {
    const response = await fetch(`${BACKEND_URL}/api/user/recently-played`, {
      method: 'POST',
      headers: getHeaders(token),
      body: JSON.stringify({ gameId }),
      cache: 'no-store'
    })

    if (!response.ok) {
      const errorData = await response.json()
      return { success: false, error: errorData.error || 'Failed to add game to recently played' }
    }

    return { success: true }
  } catch (error) {
    console.error('Error adding to recently played:', error)
    return { success: false, error: 'Network error' }
  }
}

/**
 * Get recently played games
 */
export async function getRecentlyPlayedGames(token: string, limit: number = 12): Promise<Game[]> {
  try {
    const response = await fetch(`${BACKEND_URL}/api/user/recently-played?limit=${limit}`, {
      headers: getHeaders(token),
      cache: 'no-store',
      // next: { revalidate: 0 }
    })

    if (!response.ok) {
      console.error('Failed to fetch recently played games')
      return []
    }

    const data = await response.json()
    
    // Convert backend games to frontend Game format
    const convertedGames: Game[] = (data.games || []).map((game: any) => ({
      id: game.id,
      slug: game.slug || game.title.toLowerCase().replace(/\s+/g, '-'),
      title: game.title,
      subtitle: game.title,
      type: (game.game_type === 'slots' || game.game_type === 'slot') ? 'slots' as const : 
            game.game_type === 'table' ? 'table' as const : 'arcade' as const,
      provider: game.provider || "unknown",
      categories: [],
      imageUrl: game.image_url,
      tags: [
        ...(game.exclusive ? ['exclusive' as const] : []),
        ...(game.new_game ? ['new' as const] : [])
      ],
      playingCount: Math.floor(Math.random() * 5000) + 100
    }))

    return convertedGames
  } catch (error) {
    console.error('Error fetching recently played games:', error)
    return []
  }
}
