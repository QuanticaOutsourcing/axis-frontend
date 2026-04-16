"use client"

import * as React from "react"
import { useState, useEffect, useCallback, useMemo, useRef } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import {
  SearchIcon,
  X,
  Loader2,
  TrendingUp,
  Clock,
  Gamepad2,
  SlidersHorizontal,
} from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import {
  SearchApi,
  SearchPanelDataDto,
  SearchGameResultDto,
  TrendingGameDto,
  RecentSearchDto,
  GameProviderDto,
  GameTypeDto,
} from "corebridge"
import GameFiltersDialog from "./GameFiltersDialog"
import { useGameLauncher } from "@/hooks/use-game-launcher"

type GridGame = {
  guid: string
  name: string
  image?: string
  customData?: { tileUrl?: string }
  providerDetails?: { name?: string }
  gameTypes?: string[]
}

type Chip = {
  id: string
  label: string
  category: "providers" | "game_types"
}

interface GameSearchPanelProps {
  onClose?: () => void
  className?: string
}

export default function GameSearchPanel({
  onClose,
  className,
}: GameSearchPanelProps) {
  const router = useRouter()
  const { launchGame } = useGameLauncher()

  // Search state
  const [query, setQuery] = useState("")
  const [panelData, setPanelData] = useState<SearchPanelDataDto | null>(null)
  const [resultsGames, setResultsGames] = useState<GridGame[]>([])
  const [resultsTotal, setResultsTotal] = useState<number>(0)

  // Smart filters (chips)
  const [selectedSmartFilters, setSelectedSmartFilters] = useState<Chip[]>([])

  // Pagination
  const [currentPage, setCurrentPage] = useState(1)
  const [hasMoreResults, setHasMoreResults] = useState(false)
  const [isLoadingMore, setIsLoadingMore] = useState(false)

  // UI states
  const [loading, setLoading] = useState(false)
  const [isSearching, setIsSearching] = useState(false)
  const [showMoreTrending, setShowMoreTrending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Request tracking for stale responses
  const latestRequestIdRef = useRef(0)
  const inputRef = useRef<HTMLInputElement>(null)

  // Auto-focus on mount
  useEffect(() => {
    const timer = setTimeout(() => {
      inputRef.current?.focus()
    }, 100)
    return () => clearTimeout(timer)
  }, [])

  // Load initial panel data
  useEffect(() => {
    let mounted = true

    const load = async () => {
      try {
        setLoading(true)
        const data = await SearchApi.getSearchPanelData({})

        if (mounted) {
          setPanelData(data)
        }
      } catch (e) {
        if (mounted) {
          setError(
            e instanceof Error ? e.message : "Failed to load search data"
          )
        }
      } finally {
        if (mounted) {
          setLoading(false)
        }
      }
    }

    load()
    return () => {
      mounted = false
    }
  }, [])

  // Resolve category for a filter ID
  const resolveCategory = useCallback(
    (id: string): "providers" | "game_types" => {
      const isProvider = panelData?.providers?.some((p) => p.id === id)
      return isProvider ? "providers" : "game_types"
    },
    [panelData]
  )

  // Perform search
  const performSearch = useCallback(
    async (q: string, providers: string[], gameTypes: string[]) => {
      if (!q && providers.length === 0 && gameTypes.length === 0) {
        setResultsTotal(0)
        setResultsGames([])
        setCurrentPage(1)
        setHasMoreResults(false)
        return
      }

      const requestId = ++latestRequestIdRef.current

      try {
        setIsSearching(true)

        const data = await SearchApi.searchGames({
          query: q,
          providers,
          game_types: gameTypes,
          page: 1,
          limit: 30,
        })

        if (latestRequestIdRef.current !== requestId) return

        const games = (data.games || []).map((g) => ({
          guid: g.guid || g.id,
          name: g.name,
          image: g.image,
          customData: { tileUrl: g.customData?.tileUrl || g.image },
          providerDetails: { name: g.provider?.name },
          gameTypes: g.game_types?.map(t => t.name) || [],
        }))

        setResultsGames(games)
        setResultsTotal(data.total || games.length)
        setCurrentPage(1)
        setHasMoreResults(games.length < (data.total || 0))
      } catch (error) {
        console.error("Search failed:", error)
      } finally {
        if (latestRequestIdRef.current === requestId) {
          setIsSearching(false)
        }
      }
    },
    []
  )

  // Debounced search effect
  useEffect(() => {
    const providers = selectedSmartFilters
      .filter((c) => c.category === "providers")
      .map((c) => c.id)
    const gameTypes = selectedSmartFilters
      .filter((c) => c.category === "game_types")
      .map((c) => c.id)

    const handle = setTimeout(() => {
      performSearch(query, providers, gameTypes)
    }, 800)

    return () => clearTimeout(handle)
  }, [query, selectedSmartFilters, performSearch])

  // Load more results
  const loadMoreResults = async () => {
    if (isLoadingMore || !hasMoreResults) return

    const providers = selectedSmartFilters
      .filter((c) => c.category === "providers")
      .map((c) => c.id)
    const gameTypes = selectedSmartFilters
      .filter((c) => c.category === "game_types")
      .map((c) => c.id)
    const nextPage = currentPage + 1
    const currentGamesCount = resultsGames.length

    try {
      setIsLoadingMore(true)

      const data = await SearchApi.searchGames({
        query,
        providers,
        game_types: gameTypes,
        page: nextPage,
        limit: 30,
      })

      const newGames = (data.games || []).map((g) => ({
        guid: g.guid || g.id,
        name: g.name,
        image: g.image,
        customData: { tileUrl: g.customData?.tileUrl || g.image },
        providerDetails: { name: g.provider?.name },
        gameTypes: g.game_types?.map(t => t.name) || [],
      }))

      setResultsGames((prev) => [...prev, ...newGames])
      setCurrentPage(nextPage)

      const totalLoaded = currentGamesCount + newGames.length
      setHasMoreResults(totalLoaded < (data.total || 0))
    } catch (error) {
      console.error("Load more failed:", error)
    } finally {
      setIsLoadingMore(false)
    }
  }

  // Toggle smart filter
  const toggleSmartFilter = (id: string, label: string) => {
    const category = resolveCategory(id)

    setSelectedSmartFilters((prev) => {
      const exists = prev.some((p) => p.id === id)
      if (exists) {
        return prev.filter((p) => p.id !== id)
      }
      return [...prev, { id, label, category }]
    })
  }

  // Repeat search from history
  const repeatSearchFromHistory = async (
    searchHistoryId: string,
    searchDetails?: {
      query?: string
      providers?: string[]
      game_types?: string[]
    }
  ) => {
    try {
      setIsSearching(true)

      const data = await SearchApi.searchGames({
        search_history_id: searchHistoryId,
        page: 1,
      })

      // Restore query and filters
      const details = searchDetails || {}
      setQuery(details.query || "")

      // Rebuild chips from details
      const chips: Chip[] = []
      if (details.providers) {
        details.providers.forEach((id) => {
          const provider = panelData?.providers?.find((p) => p.id === id)
          if (provider) {
            chips.push({ id, label: provider.name, category: "providers" })
          }
        })
      }
      if (details.game_types) {
        details.game_types.forEach((id) => {
          const gameType = panelData?.game_types?.find((g) => g.id === id)
          if (gameType) {
            chips.push({ id, label: gameType.name, category: "game_types" })
          }
        })
      }
      setSelectedSmartFilters(chips)

      // Update results
      const games = (data.games || []).map((g) => ({
        guid: g.guid || g.id,
        name: g.name,
        image: g.image,
        customData: { tileUrl: g.customData?.tileUrl || g.image },
        providerDetails: { name: g.provider?.name },
        gameTypes: g.game_types?.map(t => t.name) || [],
      }))

      setResultsGames(games)
      setResultsTotal(data.total || games.length)
      setCurrentPage(1)
      setHasMoreResults(games.length < (data.total || 0))
    } catch (error) {
      console.error("Repeat search failed:", error)
    } finally {
      setIsSearching(false)
    }
  }

  // Handle game click
  const handlePlayGame = useCallback(
    (gameId: string, gameName?: string, provider?: string, imageUrl?: string, gameTypes?: string[]) => {
      onClose?.()
      const typeNames = gameTypes?.map(t => t.toLowerCase()) || []
      const gameType = typeNames.some(t => t.includes('table')) ? 'table' as const
        : typeNames.some(t => t.includes('arcade')) ? 'arcade' as const
        : 'slots' as const
      launchGame(gameId, gameName, provider, imageUrl, gameType)
    },
    [launchGame, onClose]
  )

  // Build filter categories for dialog
  const filterCategories = useMemo(() => {
    const categories = []

    if (panelData?.providers?.length) {
      categories.push({
        id: "providers",
        title: "Providers",
        subtitle: "Game developers and studios",
        options: panelData.providers.map((p) => ({
          id: p.id,
          label: p.name,
          selected: selectedSmartFilters.some(
            (s) => s.id === p.id && s.category === "providers"
          ),
        })),
        visibleCount: 8,
      })
    }

    if (panelData?.game_types?.length) {
      categories.push({
        id: "game_types",
        title: "Game Types",
        subtitle: "Categories and genres",
        options: panelData.game_types.map((g) => ({
          id: g.id,
          label: g.name,
          selected: selectedSmartFilters.some(
            (s) => s.id === g.id && s.category === "game_types"
          ),
        })),
        visibleCount: 8,
      })
    }

    return categories
  }, [panelData, selectedSmartFilters])

  // Smart filters for display (selected first)
  const smartFiltersDisplay = useMemo(() => {
    const allChips: Chip[] = []

    panelData?.providers?.forEach((p) => {
      allChips.push({ id: p.id, label: p.name, category: "providers" })
    })
    panelData?.game_types?.forEach((g) => {
      allChips.push({ id: g.id, label: g.name, category: "game_types" })
    })

    const selectedIds = new Set(selectedSmartFilters.map((s) => s.id))

    // Sort: selected first, then alphabetically
    allChips.sort(
      (a, b) =>
        Number(selectedIds.has(b.id)) - Number(selectedIds.has(a.id)) ||
        a.label.localeCompare(b.label)
    )

    return allChips.slice(0, 12)
  }, [panelData, selectedSmartFilters])

  // Trending games
  const trendingGames = useMemo(() => {
    const games = panelData?.trending_games || []
    return showMoreTrending ? games : games.slice(0, 6)
  }, [panelData, showMoreTrending])

  // Clear query
  const clearQuery = () => {
    setQuery("")
    inputRef.current?.focus()
  }

  // Handle filter apply from dialog
  const handleFilterApply = (selected: Record<string, string[]>) => {
    const chips: Chip[] = []

    if (selected.providers) {
      selected.providers.forEach((id) => {
        const provider = panelData?.providers?.find((p) => p.id === id)
        if (provider) {
          chips.push({ id, label: provider.name, category: "providers" })
        }
      })
    }

    if (selected.game_types) {
      selected.game_types.forEach((id) => {
        const gameType = panelData?.game_types?.find((g) => g.id === id)
        if (gameType) {
          chips.push({ id, label: gameType.name, category: "game_types" })
        }
      })
    }

    setSelectedSmartFilters(chips)
  }

  if (loading) {
    return (
      <div
        className={cn(
          "flex items-center justify-center h-64",
          className
        )}
      >
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (error) {
    return (
      <div
        className={cn(
          "flex flex-col items-center justify-center h-64 text-center",
          className
        )}
      >
        <p className="text-destructive mb-4">{error}</p>
        <Button variant="outline" onClick={() => window.location.reload()}>
          Retry
        </Button>
      </div>
    )
  }

  return (
    <div className={cn("flex flex-col h-full", className)}>
      {/* Search Input */}
      <div className="p-4 border-b">
        <div className="relative">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search games..."
            className="pl-10 pr-10 h-12 text-base"
          />
          {query && (
            <button
              onClick={clearQuery}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-accent rounded-full"
            >
              <X className="h-4 w-4 text-muted-foreground" />
            </button>
          )}
        </div>

        {/* Smart Filters */}
        <div className="mt-3 flex items-center gap-2">
          <GameFiltersDialog
            categories={filterCategories}
            onApply={handleFilterApply}
            resultCount={resultsTotal > 0 ? resultsTotal : undefined}
            query={query}
          />

          <ScrollArea className="flex-1" orientation="horizontal">
            <div className="flex gap-2 pb-1">
              {smartFiltersDisplay.map((chip) => {
                const isSelected = selectedSmartFilters.some(
                  (s) => s.id === chip.id
                )
                return (
                  <button
                    key={chip.id}
                    onClick={() => toggleSmartFilter(chip.id, chip.label)}
                    className={cn(
                      "px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-colors",
                      "border hover:bg-accent",
                      isSelected
                        ? "bg-primary text-primary-foreground border-primary hover:bg-primary/90"
                        : "bg-background text-foreground border-border"
                    )}
                  >
                    {chip.label}
                  </button>
                )
              })}
            </div>
          </ScrollArea>
        </div>

        {/* Active filters summary */}
        {selectedSmartFilters.length > 0 && (
          <div className="mt-2 flex items-center gap-2 flex-wrap">
            <span className="text-xs text-muted-foreground">Active:</span>
            {selectedSmartFilters.map((filter) => (
              <Badge
                key={filter.id}
                variant="secondary"
                className="text-xs cursor-pointer"
                onClick={() => toggleSmartFilter(filter.id, filter.label)}
              >
                {filter.label}
                <X className="ml-1 h-3 w-3" />
              </Badge>
            ))}
            <button
              onClick={() => setSelectedSmartFilters([])}
              className="text-xs text-muted-foreground hover:text-foreground underline"
            >
              Clear all
            </button>
          </div>
        )}
      </div>

      {/* Content Area */}
      <ScrollArea className="flex-1">
        <div className="p-4">
          {/* Loading */}
          {isSearching && (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          )}

          {/* Search Results */}
          {!isSearching && resultsTotal > 0 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <SearchIcon className="h-4 w-4 text-muted-foreground" />
                <h3 className="font-semibold text-sm">
                  {resultsTotal} Results
                </h3>
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3">
                {resultsGames.map((game) => (
                  <GameCard
                    key={game.guid}
                    game={game}
                    onPlay={handlePlayGame}
                  />
                ))}
              </div>

              {hasMoreResults && (
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={loadMoreResults}
                  disabled={isLoadingMore}
                >
                  {isLoadingMore ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Loading...
                    </>
                  ) : (
                    "Load More"
                  )}
                </Button>
              )}
            </div>
          )}

          {/* No Results */}
          {!isSearching &&
            resultsTotal === 0 &&
            (query || selectedSmartFilters.length > 0) && (
              <div className="text-center py-12">
                <SearchIcon className="mx-auto h-12 w-12 text-muted-foreground/50 mb-4" />
                <p className="text-muted-foreground">No games found</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Try different keywords or filters
                </p>
              </div>
            )}

          {/* Trending Games (when no search) */}
          {!isSearching &&
            resultsTotal === 0 &&
            !query &&
            selectedSmartFilters.length === 0 && (
              <div className="space-y-6">
                {/* Trending */}
                {trendingGames.length > 0 && (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <TrendingUp className="h-4 w-4 text-primary" />
                      <h3 className="font-semibold text-sm">Trending</h3>
                    </div>

                    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3">
                      {trendingGames.map((game) => (
                        <TrendingGameCard
                          key={game.game_id}
                          game={game}
                          onPlay={handlePlayGame}
                        />
                      ))}
                    </div>

                    {(panelData?.trending_games?.length || 0) > 6 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setShowMoreTrending(!showMoreTrending)}
                        className="w-full"
                      >
                        {showMoreTrending ? "Show Less" : "Show More"}
                      </Button>
                    )}
                  </div>
                )}

                {/* Recent Searches */}
                {panelData?.recent_searches &&
                  panelData.recent_searches.length > 0 && (
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <h3 className="font-semibold text-sm">
                          Recent Searches
                        </h3>
                      </div>

                      <div className="space-y-1">
                        {panelData.recent_searches.slice(0, 5).map((search) => (
                          <button
                            key={search.id}
                            onClick={() =>
                              repeatSearchFromHistory(
                                search.id,
                                search.search_details as {
                                  query?: string
                                  providers?: string[]
                                  game_types?: string[]
                                }
                              )
                            }
                            className="flex items-center gap-2 w-full text-left px-3 py-2 rounded-lg hover:bg-accent transition-colors"
                          >
                            <SearchIcon className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm">{search.query}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
              </div>
            )}
        </div>
      </ScrollArea>
    </div>
  )
}

// Game Card Component
function GameCard({
  game,
  onPlay,
}: {
  game: GridGame
  onPlay: (id: string, name?: string, provider?: string, imageUrl?: string, gameTypes?: string[]) => void
}) {
  const imageUrl = game.customData?.tileUrl || game.image || "/placeholder.jpg"

  return (
    <button
      onClick={() => onPlay(game.guid, game.name, game.providerDetails?.name, imageUrl, game.gameTypes)}
      className="group relative aspect-[3/4] rounded-xl overflow-hidden bg-muted hover:ring-2 hover:ring-primary transition-all"
    >
      <Image
        src={imageUrl}
        alt={game.name}
        fill
        className="object-cover transition-transform group-hover:scale-105"
        sizes="(max-width: 640px) 33vw, (max-width: 768px) 25vw, 16vw"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
      <div className="absolute bottom-0 left-0 right-0 p-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <p className="text-white text-xs font-medium truncate">{game.name}</p>
        {game.providerDetails?.name && (
          <p className="text-white/70 text-[10px] truncate">
            {game.providerDetails.name}
          </p>
        )}
      </div>
    </button>
  )
}

// Trending Game Card
function TrendingGameCard({
  game,
  onPlay,
}: {
  game: TrendingGameDto
  onPlay: (id: string, name?: string, provider?: string, imageUrl?: string, gameTypes?: string[]) => void
}) {
  const imageUrl =
    game.customData?.tileUrl || game.game_image || "/placeholder.jpg"

  return (
    <button
      onClick={() => onPlay(game.game_id, game.game_name, game.provider?.name, imageUrl)}
      className="group relative aspect-[3/4] rounded-xl overflow-hidden bg-muted hover:ring-2 hover:ring-primary transition-all"
    >
      <Image
        src={imageUrl}
        alt={game.game_name}
        fill
        className="object-cover transition-transform group-hover:scale-105"
        sizes="(max-width: 640px) 33vw, (max-width: 768px) 25vw, 16vw"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
      <div className="absolute bottom-0 left-0 right-0 p-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <p className="text-white text-xs font-medium truncate">
          {game.game_name}
        </p>
        {game.provider?.name && (
          <p className="text-white/70 text-[10px] truncate">
            {game.provider.name}
          </p>
        )}
      </div>
      {/* Search count badge */}
      {game.search_count > 0 && (
        <div className="absolute top-2 right-2 bg-black/60 backdrop-blur-sm px-1.5 py-0.5 rounded text-[10px] text-white">
          🔥 {game.search_count}
        </div>
      )}
    </button>
  )
}
