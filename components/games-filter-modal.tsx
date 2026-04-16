"use client"

import { useState, useEffect, useCallback } from "react"
import Image from "next/image"
import { Dialog, DialogContent, DialogTitle, DialogHeader } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"
import { SearchApi, SearchGameResultDto } from "corebridge"
import { Search, X, ChevronLeft, ChevronRight, Loader2, Gamepad2 } from "lucide-react"
import { useGameLauncher } from "@/hooks/use-game-launcher"

interface GamesFilterModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  initialFilter?: {
    type: 'provider' | 'game_type' | 'category'
    id?: string
    name: string
  }
}

export function GamesFilterModal({ 
  open, 
  onOpenChange,
  initialFilter
}: GamesFilterModalProps) {
  // Loading state
  const [loading, setLoading] = useState(false)
  
  // Search
  const [searchQuery, setSearchQuery] = useState("")
  
  // Results
  const [games, setGames] = useState<SearchGameResultDto[]>([])
  const [totalGames, setTotalGames] = useState(0)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const LIMIT = 24

  // Game launcher
  const { launchGame } = useGameLauncher()

  // Reset when modal opens with new filter
  useEffect(() => {
    if (!open) return
    setSearchQuery(initialFilter?.name || "")
    setPage(1)
  }, [open, initialFilter])

  // Search games
  const searchGames = useCallback(async () => {
    setLoading(true)
    try {
      console.log('[GamesFilterModal] Searching games:', { query: searchQuery, page })
      
      const response = await SearchApi.searchGames({
        query: searchQuery || undefined,
        page,
        limit: LIMIT
      })

      console.log('[GamesFilterModal] Search response:', response)

      setGames(response.games || [])
      setTotalPages(response.total_pages || 1)
      setTotalGames(response.total || 0)
    } catch (error) {
      console.error('[GamesFilterModal] Failed to search games:', error)
      setGames([])
      setTotalGames(0)
    } finally {
      setLoading(false)
    }
  }, [searchQuery, page])

  // Trigger search when query or page changes
  useEffect(() => {
    if (!open) return
    
    const timer = setTimeout(() => {
      searchGames()
    }, 300)

    return () => clearTimeout(timer)
  }, [open, searchGames])

  const handleGameClick = (game: SearchGameResultDto) => {
    if (game.guid || game.id) {
      const typeNames = game.game_types?.map(t => t.name.toLowerCase()) || []
      const gameType = typeNames.some(t => t.includes('table')) ? 'table' as const
        : typeNames.some(t => t.includes('arcade')) ? 'arcade' as const
        : 'slots' as const
      launchGame(
        game.guid || game.id,
        game.customData?.name || game.name,
        game.provider?.name,
        game.customData?.tileUrl || game.image,
        gameType
      )
      onOpenChange(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[85vh] overflow-hidden flex flex-col p-0 gap-0">
        {/* Header */}
        <DialogHeader className="px-4 md:px-6 py-4 border-b border-border shrink-0">
          <DialogTitle className="text-xl font-bold flex items-center gap-2">
            <Gamepad2 className="h-5 w-5 text-primary" />
            {initialFilter?.name || "All Games"}
          </DialogTitle>

          {/* Search Input */}
          <div className="relative mt-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search games..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                setPage(1)
              }}
              className="pl-10 pr-10"
            />
            {searchQuery && (
              <Button
                variant="ghost"
                size="icon"
                className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8"
                onClick={() => {
                  setSearchQuery("")
                  setPage(1)
                }}
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>

          {/* Results count */}
          <div className="text-sm text-muted-foreground mt-2">
            {totalGames} games found
          </div>
        </DialogHeader>

        {/* Games Grid */}
        <ScrollArea className="flex-1">
          <div className="p-4 md:p-6">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : games.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <Gamepad2 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No games found</p>
              </div>
            ) : (
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3">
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
                      
                      {/* Badges */}
                      {game.customData?.top_badges && game.customData.top_badges.length > 0 && (
                        <div className="absolute top-1 left-1">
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
                        {game.provider?.name}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && !loading && (
              <div className="flex items-center justify-center gap-4 mt-6 pt-4 border-t border-border">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                >
                  <ChevronLeft className="h-4 w-4 mr-1" />
                  Prev
                </Button>
                
                <span className="text-sm text-muted-foreground">
                  {page} / {totalPages}
                </span>
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                >
                  Next
                  <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
            )}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  )
}

export default GamesFilterModal
