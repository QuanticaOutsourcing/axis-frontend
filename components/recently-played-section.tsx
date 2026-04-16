"use client"

import { useEffect, useState } from 'react'
import { getRecentlyPlayedGames } from '@/app/actions/games'
import GameGrid from '@/components/game-grid'
import { Game } from '@/lib/data'
import { useAuth } from '@/lib/auth-context'
import { useFavorites } from './favorites-provider'
import { getCategoryIcon } from '@/lib/category-icons'

interface RecentlyPlayedSectionProps {
  title: string
  showAllUrl?: string
  categorySlug?: string
}

export default function RecentlyPlayedSection({ title, showAllUrl, categorySlug }: RecentlyPlayedSectionProps) {
  const Icon = getCategoryIcon(categorySlug || 'previously-played', title)
  const [games, setGames] = useState<Game[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const { user, isLoading: authLoading } = useAuth()
  const { favoriteStatusMap: globalFavoriteStatusMap } = useFavorites()

  useEffect(() => {
    const fetchRecentlyPlayed = async () => {
      // Don't fetch if auth is still loading
      if (authLoading) {
        return
      }

      setIsLoading(true)
      try {
        const token = localStorage.getItem('accessToken')
        
        if (!token || !user) {
          setIsLoggedIn(false)
          setGames([])
          setIsLoading(false)
          return
        }
        
        setIsLoggedIn(true)
        const recentlyPlayedGames = await getRecentlyPlayedGames(token, 12)
        setGames(recentlyPlayedGames)
      } catch (error) {
        console.error('Failed to fetch recently played games:', error)
        setGames([])
      } finally {
        setIsLoading(false)
      }
    }

    // Add a longer delay to ensure auth context is fully settled
    const timeoutId = setTimeout(fetchRecentlyPlayed, 200)
    
    return () => clearTimeout(timeoutId)
  }, [user, authLoading])

  // Don't show anything if user is not logged in and not loading
  if (!user && !isLoading && !authLoading) {
    return null
  }

  // Show loading skeleton while checking auth status or fetching data
  if (isLoading || authLoading || (user && !isLoggedIn)) {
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

  // Don't show section if no games have been played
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

