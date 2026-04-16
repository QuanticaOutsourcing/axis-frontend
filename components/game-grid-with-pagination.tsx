"use client"

import type React from "react"
import { useState, useRef, useCallback, useEffect, useMemo } from "react"
import type { Game } from "@/lib/data"
import GameCard from "./game-card"
import GameDetailModal from "./game-detail-modal"
import { Button } from "./ui/button"
import { getSlotsGames, getGamesByCategory, getTableGames, getArcadeGames, getFavorites, getFavoriteStatus } from "@/app/actions/games"

interface PaginationInfo {
  total_games: number
  page: number
  limit: number
  total_pages: number
}

interface GameGridWithPaginationProps {
  title: string
  initialGames: Game[]
  initialPagination: PaginationInfo
  icon?: React.ComponentType<{ className?: string }>
  gameType?: 'slots' | 'table-games' | 'arcade' | 'top' | 'favorites'
  isLoading?: boolean
  onPageChange?: (page: number, limit: number) => Promise<void>
}

const GameGridWithPagination: React.FC<GameGridWithPaginationProps> = ({ 
  title, 
  initialGames, 
  initialPagination,
  icon: Icon,
  gameType = 'slots',
  isLoading = false,
  onPageChange
}) => {
  const [selectedGame, setSelectedGame] = useState<Game | null>(null)
  const [games, setGames] = useState<Game[]>(initialGames)
  const [pagination, setPagination] = useState<PaginationInfo>(initialPagination)
  const [loadingMore, setLoadingMore] = useState(false)
  const [autoLoadEnabled, setAutoLoadEnabled] = useState(false)
  const [favoriteStatusMap, setFavoriteStatusMap] = useState<Record<string, boolean>>({})
  const observerRef = useRef<HTMLDivElement>(null)

  // Sync games and pagination when props change (e.g., when favorites are loaded)
  useEffect(() => {
    setGames(initialGames)
    setPagination(initialPagination)
  }, [initialGames, initialPagination])

  // Create a stable key based on game IDs to prevent unnecessary refetches
  const gameIdsKey = useMemo(() => {
    return games.filter(game => game.id).map(game => game.id).join(',')
  }, [games])

  // Fetch favorite status whenever games change
  useEffect(() => {
    const fetchFavoriteStatus = async () => {
      const gameIds = games.filter(game => game.id).map(game => game.id!)
      
      if (gameIds.length === 0) return

      try {
        const token = localStorage.getItem('accessToken')
        const status = await getFavoriteStatus(gameIds, token || undefined)
        setFavoriteStatusMap(status)
      } catch (error) {
        console.error('Error fetching favorite status:', error)
      }
    }

    fetchFavoriteStatus()
  }, [gameIdsKey])

  const loadMoreGames = useCallback(async () => {
    if (loadingMore || pagination.page >= pagination.total_pages) return

    try {
      setLoadingMore(true)
      const nextPage = pagination.page + 1
      
      if (gameType === 'slots') {
        const gamesData = await getSlotsGames(100, nextPage)
        setGames(prevGames => [...prevGames, ...gamesData.games])
        setPagination(gamesData.pagination)
      } else if (gameType === 'table-games') {
        const moreGames = await getTableGames(100)
        setGames(prevGames => [...prevGames, ...moreGames])
        // For table games, we don't have pagination info, so we'll disable further loading
        setPagination(prev => ({ ...prev, page: prev.page + 1, total_pages: prev.page + 1 }))
      } else if (gameType === 'arcade') {
        const moreGames = await getArcadeGames(100)
        setGames(prevGames => [...prevGames, ...moreGames])
        // For arcade games, we don't have pagination info, so we'll disable further loading
        setPagination(prev => ({ ...prev, page: prev.page + 1, total_pages: prev.page + 1 }))
      } else if (gameType === 'top') {
        const moreGames = await getGamesByCategory('top', 100)
        setGames(prevGames => [...prevGames, ...moreGames])
        // For top games, we don't have pagination info, so we'll disable further loading
        setPagination(prev => ({ ...prev, page: prev.page + 1, total_pages: prev.page + 1 }))
      } else if (gameType === 'favorites') {
        // Get token from localStorage
        const token = localStorage.getItem('accessToken')
        const favoritesData = await getFavorites(nextPage, 100, token || undefined)
        setGames(prevGames => [...prevGames, ...favoritesData.games])
        setPagination(favoritesData.pagination)
      } else {
        const moreGames = await getGamesByCategory(gameType, 100)
        setGames(prevGames => [...prevGames, ...moreGames])
        // For other games, we don't have pagination info, so we'll disable further loading
        setPagination(prev => ({ ...prev, page: prev.page + 1, total_pages: prev.page + 1 }))
      }
    } catch (error) {
      console.error('Error loading more games:', error)
    } finally {
      setLoadingMore(false)
    }
  }, [loadingMore, pagination.page, pagination.total_pages, gameType])

  const handleShowMoreClick = useCallback(async () => {
    await loadMoreGames()
    setAutoLoadEnabled(true) // Enable auto-loading after first click
  }, [loadMoreGames])

  // Intersection Observer for auto-loading (only when enabled)
  useEffect(() => {
    if (!autoLoadEnabled) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !loadingMore && pagination.page < pagination.total_pages) {
          loadMoreGames()
        }
      },
      {
        threshold: 0.1,
        rootMargin: '100px'
      }
    )

    if (observerRef.current) {
      observer.observe(observerRef.current)
    }

    return () => {
      if (observerRef.current) {
        observer.unobserve(observerRef.current)
      }
    }
  }, [autoLoadEnabled, loadMoreGames, loadingMore, pagination.page, pagination.total_pages])

  const hasMoreGames = pagination.page < pagination.total_pages

  return (
    <>
      {selectedGame && (
        <GameDetailModal 
          game={selectedGame} 
          open={!!selectedGame} 
          onOpenChange={(open) => !open && setSelectedGame(null)} 
        />
      )}
      {/* {games?.length > 0 && (
        <section>
            <div className="flex flex-wrap gap-4 mb-6">
              <h2 className="text-2xl font-bold">{title}</h2>
              <span className="text-muted-foreground">
                {pagination.total_games} games found
              </span>
            </div>
        </section>
      )} */}

      <section>
        {/* Loading state */}
        {isLoading && games.length === 0 && (
          <div className="flex justify-center items-center py-12">
            <div className="flex items-center gap-2 text-muted-foreground">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-current"></div>
              Loading games...
            </div>
          </div>
        )}

        {/* Empty state */}
        {!isLoading && games.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="text-muted-foreground mb-2">
              <svg className="w-16 h-16 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
              <p className="text-lg font-medium">No {gameType === 'favorites' ? 'favorite' : ''} games yet</p>
              <p className="text-sm mt-1">
                {gameType === 'favorites' 
                  ? 'Start adding games to your favorites by clicking the heart icon on any game.' 
                  : 'Check back later for more games.'}
              </p>
            </div>
          </div>
        )}

        {/* Games grid */}
        {games.length > 0 && (
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-[repeat(auto-fill,minmax(120px,1fr))] gap-x-4 gap-y-0">
            {games.map((game) => (
              <GameCard 
                key={game.slug} 
                game={game} 
                onClick={() => setSelectedGame(game)}
                initialIsFavorite={game.id ? favoriteStatusMap[game.id] || false : false}
              />
            ))}
          </div>
        )}
        
        {/* Show ghost button initially */}
        {hasMoreGames && !autoLoadEnabled && (
          <div className="flex justify-center mt-8">
            <Button 
              onClick={handleShowMoreClick}
              disabled={loadingMore}
              variant="ghost"
              size="lg"
              className="min-w-[200px] bg-muted/50 hover:bg-muted border border-border/50"
            >
              {loadingMore ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2"></div>
                  Loading...
                </>
              ) : (
                'Show More'
              )}
            </Button>
          </div>
        )}
        
        {/* Loading indicator for auto-loading */}
        {loadingMore && autoLoadEnabled && (
          <div className="flex justify-center mt-8">
            <div className="flex items-center gap-2 text-muted-foreground">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current"></div>
              Loading more games...
            </div>
          </div>
        )}
        
        {/* Observer element for auto-loading */}
        {hasMoreGames && autoLoadEnabled && observerRef && (
          <div ref={observerRef} className="h-4 mt-8" />
        )}
        
        {/* End message - only show for pages with autoloading */}
        {pagination.page >= pagination.total_pages && games.length > 0 && autoLoadEnabled && (
          <div className="text-center mt-8 text-muted-foreground">
            You've reached the end! All {pagination.total_games} games are loaded.
          </div>
        )}
      </section>
    </>
  )
}

export default GameGridWithPagination
