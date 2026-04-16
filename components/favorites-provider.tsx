"use client"

import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react'
import { getFavoriteStatus } from '@/app/actions/games'
import { useAuth } from '@/lib/auth-context'

interface FavoritesContextType {
  favoriteStatusMap: Record<string, boolean>
  isLoading: boolean
  registerGameIds: (gameIds: string[]) => void
  updateFavoriteStatus: (gameId: string, isFavorite: boolean) => void
  refreshCounter: number
}

const FavoritesContext = createContext<FavoritesContextType>({
  favoriteStatusMap: {},
  isLoading: true,
  registerGameIds: () => {},
  updateFavoriteStatus: () => {},
  refreshCounter: 0,
})

export const useFavorites = () => useContext(FavoritesContext)

interface FavoritesProviderProps {
  children: React.ReactNode
}

export function FavoritesProvider({ children }: FavoritesProviderProps) {
  const { user } = useAuth()
  const [favoriteStatusMap, setFavoriteStatusMap] = useState<Record<string, boolean>>({})
  const [isLoading, setIsLoading] = useState(true)
  const [hasFetched, setHasFetched] = useState(false)
  const [refreshCounter, setRefreshCounter] = useState(0)
  const [currentUserId, setCurrentUserId] = useState<number | null>(null)
  const pendingGameIdsRef = useRef<Set<string>>(new Set())
  const fetchTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  // Batch fetch favorites for all pending game IDs
  const batchFetchFavorites = useCallback(async () => {
    const gameIdsToFetch = Array.from(pendingGameIdsRef.current)
    
    if (gameIdsToFetch.length === 0) {
      setIsLoading(false)
      return
    }

    try {
      const token = localStorage.getItem('accessToken')
      console.log('Fetching favorites for', gameIdsToFetch.length, 'games (batched)')
      const status = await getFavoriteStatus(gameIdsToFetch, token || undefined)
      
      setFavoriteStatusMap(status)
      pendingGameIdsRef.current.clear()
      setHasFetched(true)
    } catch (error) {
      console.error('Error fetching favorite status:', error)
    } finally {
      setIsLoading(false)
    }
  }, [])

  // Register game IDs to be fetched (batched)
  const registerGameIds = useCallback((gameIds: string[]) => {
    // Don't register if we've already fetched
    if (hasFetched) return
    
    // Add new game IDs to pending set
    gameIds.forEach(id => pendingGameIdsRef.current.add(id))

    // Clear existing timeout
    if (fetchTimeoutRef.current) {
      clearTimeout(fetchTimeoutRef.current)
    }

    // Set a new timeout to batch multiple registrations
    fetchTimeoutRef.current = setTimeout(() => {
      batchFetchFavorites()
    }, 50) // Wait 50ms to collect all game IDs from different components
  }, [hasFetched, batchFetchFavorites])

  // Update favorite status (called when user toggles favorite)
  const updateFavoriteStatus = useCallback((gameId: string, isFavorite: boolean) => {
    setFavoriteStatusMap(prev => ({
      ...prev,
      [gameId]: isFavorite
    }))
    
    // Trigger a refresh for components listening to favorites changes
    setRefreshCounter(c => c + 1)
  }, [])

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (fetchTimeoutRef.current) {
        clearTimeout(fetchTimeoutRef.current)
      }
    }
  }, [])

  // Reset favorites when user changes
  useEffect(() => {
    const newUserId = user?.id ?? null
    
    // If user ID has changed (login/logout/switch user), reset everything
    if (newUserId !== currentUserId) {
      console.log('User changed, resetting favorites. Previous:', currentUserId, 'New:', newUserId)
      setCurrentUserId(newUserId)
      setFavoriteStatusMap({})
      setHasFetched(false)
      setIsLoading(true)
      pendingGameIdsRef.current.clear()
      
      // If there's a timeout pending, clear it
      if (fetchTimeoutRef.current) {
        clearTimeout(fetchTimeoutRef.current)
        fetchTimeoutRef.current = null
      }
      
      // Trigger refresh counter to notify components
      setRefreshCounter(c => c + 1)
    }
  }, [user?.id, currentUserId])

  return (
    <FavoritesContext.Provider value={{ 
      favoriteStatusMap, 
      isLoading, 
      registerGameIds,
      updateFavoriteStatus,
      refreshCounter
    }}>
      {children}
    </FavoritesContext.Provider>
  )
}

