"use client"

import { useEffect, useState } from 'react'
import GameCard from "@/components/game-card"
import GameDetailModal from "@/components/game-detail-modal"
import { getRecentlyPlayedGames } from "@/app/actions/games"
import { Game } from "@/lib/data"
import { useAuth } from "@/lib/auth-context"
import { useFavorites } from "@/components/favorites-provider"

export default function PreviouslyPlayedPageClient() {
  const [games, setGames] = useState<Game[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [selectedGame, setSelectedGame] = useState<Game | null>(null)
  const { user } = useAuth()
  const { favoriteStatusMap } = useFavorites()

  useEffect(() => {
    const fetchRecentlyPlayed = async () => {
      setIsLoading(true)
      try {
        const token = localStorage.getItem('accessToken')
        
        if (!token) {
          setIsLoggedIn(false)
          setGames([])
          setIsLoading(false)
          return
        }
        
        setIsLoggedIn(true)
        const recentlyPlayedGames = await getRecentlyPlayedGames(token, 50)
        setGames(recentlyPlayedGames)
      } catch (error) {
        console.error('Failed to fetch recently played games:', error)
        setGames([])
      } finally {
        setIsLoading(false)
      }
    }

    fetchRecentlyPlayed()
  }, [user])

  if (isLoading) {
    return (
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-[repeat(auto-fill,minmax(120px,1fr))] gap-x-4 gap-y-4 mt-2">
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} className="bg-muted animate-pulse rounded-lg aspect-[2/3]"></div>
        ))}
      </div>
    )
  }

  return (
    <>
      {selectedGame && (
        <GameDetailModal 
          game={selectedGame} 
          open={!!selectedGame} 
          onOpenChange={(open) => !open && setSelectedGame(null)} 
        />
      )}
      {games.length > 0 ? (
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
      ) : (
        <div className="text-center py-12">
          <p className="text-muted-foreground">
            {isLoggedIn ? 
              "No previously played games found. Start playing to see your history here!" :
              "Please log in to view your previously played games."
            }
          </p>
        </div>
      )}
    </>
  )
}
