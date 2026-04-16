"use client"

import type React from "react"
import { useState, useEffect, useCallback, useMemo, useRef } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import {
  Search,
  X,
  Loader2,
  TrendingUp,
  Clock,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
} from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { VisuallyHidden } from "@radix-ui/react-visually-hidden"
import { cn } from "@/lib/utils"
import {
  SearchApi,
  SearchPanelDataDto,
  TrendingGameDto,
} from "corebridge"
import { useGameLauncher } from "@/hooks/use-game-launcher"

// Types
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

interface SearchBarProps {
  onExpandedChange?: (isExpanded: boolean) => void
}

export function SearchBar({ onExpandedChange }: SearchBarProps) {
  const [isOpen, setIsOpen] = useState(false)
  const router = useRouter()

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open)
    onExpandedChange?.(open)
  }

  return (
    <>
      {/* Desktop search trigger */}
      <Button
        variant="outline"
        onClick={() => handleOpenChange(true)}
        className="relative hidden md:flex items-center gap-2 h-9 w-64 justify-start text-muted-foreground"
      >
        <Search className="h-4 w-4" />
        <span className="text-sm">Search games...</span>
        <kbd className="pointer-events-none absolute right-2 hidden h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium opacity-100 sm:flex">
          <span className="text-xs">⌘</span>K
        </kbd>
      </Button>

      {/* Mobile search trigger */}
      <Button
        variant="ghost"
        size="icon"
        onClick={() => handleOpenChange(true)}
        className="h-9 w-9 md:hidden"
      >
        <Search className="h-4 w-4" />
      </Button>

      {/* Search Modal */}
      <SearchModal open={isOpen} onOpenChange={handleOpenChange} />
    </>
  )
}

// Keyboard shortcut hook
function useKeyboardShortcut(callback: () => void) {
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        callback()
      }
    }
    document.addEventListener("keydown", down)
    return () => document.removeEventListener("keydown", down)
  }, [callback])
}

// Main Search Modal Component
function SearchModal({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const router = useRouter()
  const { launchGame } = useGameLauncher()

  // Search state
  const [query, setQuery] = useState("")
  const [panelData, setPanelData] = useState<SearchPanelDataDto | null>(null)
  const [resultsGames, setResultsGames] = useState<GridGame[]>([])
  const [resultsTotal, setResultsTotal] = useState<number>(0)

  // Smart filters
  const [selectedFilters, setSelectedFilters] = useState<Chip[]>([])

  // Pagination
  const [currentPage, setCurrentPage] = useState(1)
  const [hasMoreResults, setHasMoreResults] = useState(false)
  const [isLoadingMore, setIsLoadingMore] = useState(false)

  // UI states
  const [loading, setLoading] = useState(false)
  const [isSearching, setIsSearching] = useState(false)
  const [showMoreTrending, setShowMoreTrending] = useState(false)
  const [showAllFilters, setShowAllFilters] = useState(false)

  // Request tracking
  const latestRequestIdRef = useRef(0)
  const inputRef = useRef<HTMLInputElement>(null)

  // Keyboard shortcut
  useKeyboardShortcut(() => onOpenChange(true))

  // Auto-focus when opened
  useEffect(() => {
    if (open) {
      const timer = setTimeout(() => {
        inputRef.current?.focus()
      }, 100)
      return () => clearTimeout(timer)
    }
  }, [open])

  // Load initial panel data when opened
  useEffect(() => {
    if (!open || panelData) return

    let mounted = true

    const load = async () => {
      try {
        setLoading(true)
        console.log("[SearchBar] Loading search panel data...")
        const data = await SearchApi.getSearchPanelData({})
        console.log("[SearchBar] Panel data received:", data)
        if (mounted) setPanelData(data)
      } catch (e) {
        console.error("[SearchBar] Failed to load search panel data:", e)
      } finally {
        if (mounted) setLoading(false)
      }
    }

    load()
    return () => {
      mounted = false
    }
  }, [open, panelData])

  // Reset state when modal closes
  useEffect(() => {
    if (!open) {
      setQuery("")
      setSelectedFilters([])
      setResultsGames([])
      setResultsTotal(0)
      setCurrentPage(1)
      setShowMoreTrending(false)
      setShowAllFilters(false)
    }
  }, [open])

  // Resolve category for filter ID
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
        console.log("[SearchBar] Searching games:", { query: q, providers, gameTypes })

        const data = await SearchApi.searchGames({
          query: q,
          providers,
          game_types: gameTypes,
          page: 1,
          limit: 30,
        })

        console.log("[SearchBar] Search results:", data)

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
        console.error("[SearchBar] Search failed:", error)
      } finally {
        if (latestRequestIdRef.current === requestId) {
          setIsSearching(false)
        }
      }
    },
    []
  )

  // Debounced search
  useEffect(() => {
    const providers = selectedFilters
      .filter((c) => c.category === "providers")
      .map((c) => c.id)
    const gameTypes = selectedFilters
      .filter((c) => c.category === "game_types")
      .map((c) => c.id)

    const handle = setTimeout(() => {
      performSearch(query, providers, gameTypes)
    }, 500)

    return () => clearTimeout(handle)
  }, [query, selectedFilters, performSearch])

  // Load more results
  const loadMoreResults = async () => {
    if (isLoadingMore || !hasMoreResults) return

    const providers = selectedFilters
      .filter((c) => c.category === "providers")
      .map((c) => c.id)
    const gameTypes = selectedFilters
      .filter((c) => c.category === "game_types")
      .map((c) => c.id)
    const nextPage = currentPage + 1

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
      setHasMoreResults(resultsGames.length + newGames.length < (data.total || 0))
    } catch (error) {
      console.error("Load more failed:", error)
    } finally {
      setIsLoadingMore(false)
    }
  }

  // Toggle filter
  const toggleFilter = (id: string, label: string) => {
    const category = resolveCategory(id)
    setSelectedFilters((prev) => {
      const exists = prev.some((p) => p.id === id)
      if (exists) return prev.filter((p) => p.id !== id)
      return [...prev, { id, label, category }]
    })
  }

  // Handle game click
  const handlePlayGame = useCallback(
    (gameId: string, gameName?: string, provider?: string, imageUrl?: string, gameTypes?: string[]) => {
      onOpenChange(false)
      const typeNames = gameTypes?.map(t => t.toLowerCase()) || []
      const gameType = typeNames.some(t => t.includes('table')) ? 'table' as const
        : typeNames.some(t => t.includes('arcade')) ? 'arcade' as const
        : 'slots' as const
      launchGame(gameId, gameName, provider, imageUrl, gameType)
    },
    [launchGame, onOpenChange]
  )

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

      const details = searchDetails || {}
      setQuery(details.query || "")

      // Rebuild chips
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
      setSelectedFilters(chips)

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

  // All filter chips (sorted: selected first)
  const allFilterChips = useMemo(() => {
    const chips: Chip[] = []

    panelData?.providers?.forEach((p) => {
      chips.push({ id: p.id, label: p.name, category: "providers" })
    })
    panelData?.game_types?.forEach((g) => {
      chips.push({ id: g.id, label: g.name, category: "game_types" })
    })

    const selectedIds = new Set(selectedFilters.map((s) => s.id))
    chips.sort(
      (a, b) =>
        Number(selectedIds.has(b.id)) - Number(selectedIds.has(a.id)) ||
        a.label.localeCompare(b.label)
    )

    return chips
  }, [panelData, selectedFilters])

  const displayedFilters = showAllFilters ? allFilterChips : allFilterChips.slice(0, 10)

  // Trending games
  const trendingGames = useMemo(() => {
    const games = panelData?.trending_games || []
    return showMoreTrending ? games : games.slice(0, 6)
  }, [panelData, showMoreTrending])

  const clearQuery = () => {
    setQuery("")
    inputRef.current?.focus()
  }

  // Manual search trigger
  const handleManualSearch = useCallback(() => {
    const providers = selectedFilters
      .filter((c) => c.category === "providers")
      .map((c) => c.id)
    const gameTypes = selectedFilters
      .filter((c) => c.category === "game_types")
      .map((c) => c.id)
    
    console.log("[SearchBar] Manual search triggered:", { query, providers, gameTypes })
    performSearch(query, providers, gameTypes)
  }, [query, selectedFilters, performSearch])

  const hasActiveSearch = query || selectedFilters.length > 0

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-3xl h-[85vh] max-h-[700px] p-0 gap-0 flex flex-col overflow-hidden"
        showCloseButton={false}
      >
        <VisuallyHidden>
          <DialogTitle>Search Games</DialogTitle>
          <DialogDescription>
            Search for your favorite games by name or filter by provider and game type
          </DialogDescription>
        </VisuallyHidden>

        {/* Search Header */}
        <div className="p-4 border-b shrink-0">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleManualSearch()
                  }
                }}
                placeholder="Search games..."
                className="pl-11 pr-11 h-12 text-base border-0 bg-muted/50 focus-visible:ring-1"
              />
              {query && (
                <button
                  onClick={clearQuery}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 hover:bg-accent rounded-full transition-colors"
                >
                  <X className="h-4 w-4 text-muted-foreground" />
                </button>
              )}
            </div>
           
          </div>

          {/* Filter Chips */}
          {!loading && allFilterChips.length > 0 && (
            <div className="mt-3 space-y-2">
              <div className="flex flex-wrap gap-1.5">
                {displayedFilters.map((chip) => {
                  const isSelected = selectedFilters.some((s) => s.id === chip.id)
                  return (
                    <button
                      key={chip.id}
                      onClick={() => toggleFilter(chip.id, chip.label)}
                      className={cn(
                        "px-2.5 py-1 rounded-full text-xs font-medium transition-all",
                        "border hover:scale-105",
                        isSelected
                          ? "bg-primary text-primary-foreground border-primary"
                          : "bg-background text-muted-foreground border-border hover:border-foreground/30 hover:text-foreground"
                      )}
                    >
                      {chip.label}
                    </button>
                  )
                })}
                {allFilterChips.length > 10 && (
                  <button
                    onClick={() => setShowAllFilters(!showAllFilters)}
                    className="px-2.5 py-1 rounded-full text-xs font-medium text-muted-foreground hover:text-foreground flex items-center gap-1"
                  >
                    {showAllFilters ? (
                      <>Less <ChevronUp className="h-3 w-3" /></>
                    ) : (
                      <>+{allFilterChips.length - 10} more <ChevronDown className="h-3 w-3" /></>
                    )}
                  </button>
                )}
              </div>

              {/* Active filters */}
              {selectedFilters.length > 0 && (
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs text-muted-foreground">Active:</span>
                  {selectedFilters.map((filter) => (
                    <Badge
                      key={filter.id}
                      variant="secondary"
                      className="text-xs cursor-pointer hover:bg-destructive/20"
                      onClick={() => toggleFilter(filter.id, filter.label)}
                    >
                      {filter.label}
                      <X className="ml-1 h-3 w-3" />
                    </Badge>
                  ))}
                  <button
                    onClick={() => setSelectedFilters([])}
                    className="text-xs text-muted-foreground hover:text-foreground underline"
                  >
                    Clear all
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Content */}
        <ScrollArea className="flex-1">
          <div className="p-4">
            {/* Loading initial data */}
            {loading && (
              <div className="flex items-center justify-center py-16">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            )}

            {/* Searching */}
            {!loading && isSearching && (
              <div className="flex items-center justify-center py-16">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            )}

            {/* Search Results */}
            {!loading && !isSearching && resultsTotal > 0 && (
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Search className="h-4 w-4 text-primary" />
                  <h3 className="font-semibold text-sm">{resultsTotal} Results</h3>
                </div>

                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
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
            {!loading && !isSearching && resultsTotal === 0 && hasActiveSearch && (
              <div className="text-center py-16">
                <Search className="mx-auto h-12 w-12 text-muted-foreground/30 mb-4" />
                <p className="text-muted-foreground font-medium">No games found</p>
                <p className="text-sm text-muted-foreground/70 mt-1">
                  Try different keywords or filters
                </p>
              </div>
            )}

            {/* Trending & Recent (when no active search) */}
            {!loading && !isSearching && !hasActiveSearch && (
              <div className="space-y-6">
                {/* Trending Games */}
                {trendingGames.length > 0 && (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <TrendingUp className="h-4 w-4 text-orange-500" />
                      <h3 className="font-semibold text-sm">Trending</h3>
                    </div>

                    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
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
                        className="w-full text-xs"
                      >
                        {showMoreTrending ? "Show Less" : `Show All (${panelData?.trending_games?.length})`}
                      </Button>
                    )}
                  </div>
                )}

                {/* Recent Searches */}
                {panelData?.recent_searches && panelData.recent_searches.length > 0 && (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <h3 className="font-semibold text-sm">Recent Searches</h3>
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
                          className="flex items-center gap-3 w-full text-left px-3 py-2.5 rounded-lg hover:bg-accent transition-colors group"
                        >
                          <Search className="h-4 w-4 text-muted-foreground group-hover:text-foreground" />
                          <span className="text-sm text-muted-foreground group-hover:text-foreground">
                            {search.query}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Empty state */}
                {trendingGames.length === 0 && !panelData?.recent_searches?.length && (
                  <div className="text-center py-16">
                    <Search className="mx-auto h-12 w-12 text-muted-foreground/30 mb-4" />
                    <p className="text-muted-foreground">Start typing to search games</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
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
      className="group relative aspect-[3/4] rounded-xl overflow-hidden bg-muted hover:ring-2 hover:ring-primary/50 transition-all focus:outline-none focus:ring-2 focus:ring-primary"
    >
      <Image
        src={imageUrl}
        alt={game.name}
        fill
        className="object-cover transition-transform group-hover:scale-105"
        sizes="(max-width: 640px) 33vw, (max-width: 768px) 25vw, 20vw"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
      <div className="absolute bottom-0 left-0 right-0 p-2 translate-y-2 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all">
        <p className="text-white text-xs font-medium truncate">{game.name}</p>
        {game.providerDetails?.name && (
          <p className="text-white/60 text-[10px] truncate">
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
      className="group relative aspect-[3/4] rounded-xl overflow-hidden bg-muted hover:ring-2 hover:ring-primary/50 transition-all focus:outline-none focus:ring-2 focus:ring-primary"
    >
      <Image
        src={imageUrl}
        alt={game.game_name}
        fill
        className="object-cover transition-transform group-hover:scale-105"
        sizes="(max-width: 640px) 33vw, (max-width: 768px) 25vw, 20vw"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
      <div className="absolute bottom-0 left-0 right-0 p-2 translate-y-2 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all">
        <p className="text-white text-xs font-medium truncate">{game.game_name}</p>
        {game.provider?.name && (
          <p className="text-white/60 text-[10px] truncate">
            {game.provider.name}
          </p>
        )}
      </div>
      {/* Trending badge */}
      {game.search_count > 0 && (
        <div className="absolute top-2 right-2 bg-orange-500/90 backdrop-blur-sm px-1.5 py-0.5 rounded text-[10px] text-white font-medium">
          🔥 {game.search_count}
        </div>
      )}
    </button>
  )
}
