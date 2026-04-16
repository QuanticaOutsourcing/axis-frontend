"use client"

import { useEffect, useState } from 'react'
import { getFavorites } from '@/app/actions/games'
import GameGridWithPagination from '@/components/game-grid-with-pagination'
import { Game } from '@/lib/data'
import { useFavorites } from './favorites-provider'

interface FavoritesPageClientProps {
  initialGames: Game[]
  initialPagination: any
}

export default function FavoritesPageClient({ initialGames, initialPagination }: FavoritesPageClientProps) {
  const [games, setGames] = useState<Game[]>(initialGames)
  const [pagination, setPagination] = useState(initialPagination)
  const [isLoading, setIsLoading] = useState(false)
  const { refreshCounter } = useFavorites()

  const loadFavorites = async (page: number = 1, limit: number = 100) => {
    setIsLoading(true)
    try {
      // Get token from localStorage
      const token = localStorage.getItem('accessToken')
      
      // Fetch favorites with token
      const favoritesData = await getFavorites(page, limit, token || undefined)
      setGames(favoritesData.games)
      setPagination(favoritesData.pagination)
    } catch (error) {
      console.error('Failed to fetch favorites:', error)
      setGames([])
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    // Load favorites on mount if no initial data
    if (games.length === 0) {
      loadFavorites()
    }
  }, [])

  // Reload favorites when favorites are toggled elsewhere
  useEffect(() => {
    if (refreshCounter > 0) {
      loadFavorites()
    }
  }, [refreshCounter])

  return (
    <GameGridWithPagination 
      title="Favorite Games" 
      initialGames={games} 
      initialPagination={pagination}
      gameType="favorites"
      isLoading={isLoading}
      onPageChange={loadFavorites}
    />
  )
}
