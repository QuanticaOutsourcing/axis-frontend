"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import { BookmarksApi, DetailedBookmarkResponseDto } from "corebridge"
import { useAuth } from "@/lib/auth-context"
import { LoginRequiredScreen } from "@/components/login-required-screen"
import { LoadingScreen } from "@/components/loading-screen"
import { useGameLauncher } from "@/hooks/use-game-launcher"
import DynamicCategoryTabs from "@/components/dynamic-category-tabs"
import BreadcrumbHeader from "@/app/(shared)/components/BreadcrumbHeader"
import { Heart, Loader2 } from "lucide-react"
import { Badge } from "@/components/ui/badge"

export default function FavoritesPageClient() {
  const { isAuthenticated, isLoading: authLoading } = useAuth()
  const { launchGame } = useGameLauncher()
  
  const [games, setGames] = useState<DetailedBookmarkResponseDto[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!isAuthenticated) return

    const fetchFavorites = async () => {
      try {
        setLoading(true)
        setError(null)
        
        console.log('[FavoritesPage] Fetching favorites...')
        const data = await BookmarksApi.getDetailedBookmarks()
        console.log('[FavoritesPage] Favorites:', data)
        
        setGames(data || [])
      } catch (err) {
        console.error('[FavoritesPage] Error:', err)
        setError('Failed to load favorites')
      } finally {
        setLoading(false)
      }
    }

    fetchFavorites()
  }, [isAuthenticated])

  const handleGameClick = (game: DetailedBookmarkResponseDto) => {
    if (game.guid || game.id) {
      const typeNames = game.types?.map(t => t.name.toLowerCase()) || []
      const gameType = typeNames.some(t => t.includes('table')) ? 'table' as const
        : typeNames.some(t => t.includes('arcade')) ? 'arcade' as const
        : 'slots' as const
      launchGame(
        game.guid || game.id,
        game.customData?.name || game.name,
        game.providerDetails?.name || game.provider,
        game.customData?.tileUrl || game.image,
        gameType
      )
    }
  }

  if (authLoading) {
    return <LoadingScreen />
  }

  if (!isAuthenticated) {
    return (
      <LoginRequiredScreen
        title="My Favorites"
        description="Login to see your favorite games"
      />
    )
  }

  return (
    <div className="space-y-4">
      <div className="pt-4 -mx-3 md:-mx-0">
        <DynamicCategoryTabs active="favorites" />
      </div>

      <BreadcrumbHeader
        breadcrumbs={[{ label: "Favorites" }]}
      />

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : error ? (
        <div className="text-center py-16 text-destructive">
          <p>{error}</p>
        </div>
      ) : games.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <Heart className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p className="text-lg font-medium">No favorites yet</p>
          <p className="text-sm mt-2">Click the heart icon on any game to add it to your favorites</p>
        </div>
      ) : (
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7 gap-3 md:gap-4">
          {games.map(game => (
            <div
              key={game.id}
              onClick={() => handleGameClick(game)}
              className="group cursor-pointer rounded-xl overflow-hidden bg-card border border-border/50 hover:border-primary/50 transition-all hover:shadow-lg hover:-translate-y-1"
            >
              {/* Game Image */}
              <div className="aspect-[3/4] relative overflow-hidden bg-muted">
                <Image
                  src={game.customData?.tileUrl || game.image || '/placeholder-game.png'}
                  alt={game.customData?.name || game.name}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-300"
                />
                
                {/* Heart icon */}
                <div className="absolute top-2 right-2">
                  <Heart className="h-5 w-5 text-red-500 fill-red-500" />
                </div>

                {/* Badges */}
                {game.customData?.top_badges && game.customData.top_badges.length > 0 && (
                  <div className="absolute top-2 left-2">
                    <Badge variant="secondary" className="bg-primary text-primary-foreground text-[10px] px-1.5 py-0.5">
                      {game.customData.top_badges[0].TEXT}
                    </Badge>
                  </div>
                )}
              </div>

              {/* Game Info */}
              <div className="p-2">
                <div className="font-medium text-xs truncate">
                  {game.customData?.name || game.name}
                </div>
                <div className="text-[10px] text-muted-foreground truncate">
                  {game.providerDetails?.name || game.provider}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
