"use client"

import { useEffect, useState } from 'react'
import { getFavorites } from '@/app/actions/games'
import GameGrid from '@/components/game-grid'
import { Game } from '@/lib/data'
import { useFavorites } from './favorites-provider'
import { getCategoryIcon } from '@/lib/category-icons'
import { useAuth } from '@/lib/auth-context'

interface FavoritesSectionProps {
  title: string
  showAllUrl?: string
  categorySlug?: string
}

export default function FavoritesSection({ title, showAllUrl, categorySlug }: FavoritesSectionProps) {
  const Icon = getCategoryIcon(categorySlug || 'favorites', title)
  const [games, setGames] = useState<Game[]>([])
  const [isInitialLoad, setIsInitialLoad] = useState(true)
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const { refreshCounter, favoriteStatusMap: globalFavoriteStatusMap } = useFavorites()
  const [lastRefreshCounter, setLastRefreshCounter] = useState(0)
  const { user, isLoading: authLoading } = useAuth()

  const fetchFavorites = async (showLoading = false) => {
    try {
      if (showLoading) {
        setIsInitialLoad(true)
      }
      
      // Don't fetch if auth is still loading
      if (authLoading) {
        return
      }
      
      // Get token from localStorage
      const token = localStorage.getItem('accessToken')
      
      // Check if user is logged in
      if (!token || !user) {
        setIsLoggedIn(false)
        setGames([])
        setIsInitialLoad(false)
        return
      }
      
      setIsLoggedIn(true)
      
      // Fetch favorites with token
      const favoritesData = await getFavorites(1, 12, token)
      setGames(favoritesData.games)
    } catch (error) {
      console.error('Failed to fetch favorites:', error)
      setGames([])
    } finally {
      if (showLoading) {
        setIsInitialLoad(false)
      }
    }
  }

  // Fetch on mount and when auth state changes
  useEffect(() => {
    if (!authLoading) {
      // Add a small delay to ensure auth state is fully settled
      const timeoutId = setTimeout(() => {
        fetchFavorites(true) // Show loading on initial load
        setLastRefreshCounter(refreshCounter)
      }, 100)
      
      return () => clearTimeout(timeoutId)
    }
  }, [user, authLoading])

  // Refetch when favorites change (via refreshCounter)
  useEffect(() => {
    if (refreshCounter > 0 && refreshCounter !== lastRefreshCounter && !authLoading) {
      // Add a small delay to ensure backend has committed the transaction
      setTimeout(() => {
        fetchFavorites(false) // Don't show loading skeleton on refetch
      }, 150)
      setLastRefreshCounter(refreshCounter)
    }
  }, [refreshCounter, authLoading])

  // Don't show anything if user is not logged in and not loading
  if (!user && !isInitialLoad && !authLoading) {
    return null
  }

  // Show loading skeleton on initial load or while auth is loading
  if (isInitialLoad || authLoading) {
    return (
      <section>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-1.5">
            <Icon className="h-5 w-5 text-muted-foreground" />
            <h2 className="text-xl font-bold font-display tracking-tight text-foreground">{title}</h2>
          </div>
        </div>
        <div className="relative mt-2">
          <div className="flex items-start space-x-4 overflow-x-auto pb-0 md:pb-1 pr-20 scrollbar-hide">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="group cursor-pointer transition-all duration-300 w-[95px] md:w-[135px] flex-shrink-0 focus:outline-none rounded-lg">
                <div className="relative group/card w-auto aspect-[2/3] h-auto rounded-xl">
                  <div className="text-xl font-bold text-neutral-600 dark:text-white rounded-xl overflow-hidden">
                    <div className="w-full aspect-[2/3] h-full bg-muted animate-pulse"></div>
                  </div>
                </div>
              </div>
            ))}
            <div className="group cursor-pointer transition-all duration-300 w-[95px] md:w-[135px] flex-shrink-0 focus:outline-none rounded-lg">
              <div className="relative group/card w-auto aspect-[2/3] h-auto rounded-xl">
                <div className="text-xl font-bold text-neutral-600 dark:text-white rounded-xl overflow-hidden">
                  <div className="w-full aspect-[2/3] h-full bg-muted animate-pulse"></div>
                </div>
              </div>
            </div>
          </div>
          <div className="absolute top-0 right-0 bottom-0 w-20 bg-gradient-to-l from-background to-transparent pointer-events-none"></div>
        </div>
      </section>
    )
  }

  // Don't show section if no games have been favorited
  if (games.length === 0) {
    return null
  }

  return (
    <GameGrid 
      title={title} 
      games={games}
      icon={Icon}
      showAllUrl={showAllUrl}
      favoriteStatusMap={globalFavoriteStatusMap}
    />
  )
}
