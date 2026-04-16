"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { SearchIcon, Gamepad2, Loader2 } from "lucide-react"
import Image from "next/image"
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import { Button } from "@/components/ui/button"
import { searchGames } from "@/app/actions/games"
import { Game } from "@/lib/data"
import { Badge } from "@/components/ui/badge"

interface GameSearchCommandProps {
  defaultOpen?: boolean
  defaultResults?: Game[]
  hideSearchBar?: boolean
}

export function GameSearchCommand({ 
  defaultOpen = false, 
  defaultResults = [], 
  hideSearchBar = false 
}: GameSearchCommandProps) {
  const [open, setOpen] = React.useState(defaultOpen)
  const [query, setQuery] = React.useState("")
  const [results, setResults] = React.useState<Game[]>(defaultResults)
  const [isLoading, setIsLoading] = React.useState(false)
  const [showLoading, setShowLoading] = React.useState(false)
  const router = useRouter()
  
  // Store defaultResults in a ref to avoid triggering effect on every render
  const defaultResultsRef = React.useRef(defaultResults)
  React.useEffect(() => {
    defaultResultsRef.current = defaultResults
  }, [defaultResults])

  // Debounced search
  React.useEffect(() => {
    let loadingTimer: NodeJS.Timeout | null = null
    
    const searchTimer = setTimeout(async () => {
      if (query.trim()) {
        setIsLoading(true)
        
        // Only show loading spinner if search takes longer than 500ms
        loadingTimer = setTimeout(() => {
          setShowLoading(true)
        }, 500)
        
        try {
          const searchResults = await searchGames(query, 10)
          setResults(searchResults)
        } catch (error) {
          console.error("Search error:", error)
          setResults([])
        } finally {
          setIsLoading(false)
          setShowLoading(false)
          if (loadingTimer) clearTimeout(loadingTimer)
        }
      } else {
        setResults(defaultResultsRef.current)
        setIsLoading(false)
        setShowLoading(false)
      }
    }, 300)

    return () => {
      clearTimeout(searchTimer)
      if (loadingTimer) clearTimeout(loadingTimer)
    }
  }, [query])

  // Keyboard shortcut to open search
  React.useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setOpen((open) => !open)
      }
    }

    document.addEventListener("keydown", down)
    return () => document.removeEventListener("keydown", down)
  }, [])

  const handleSelect = (game: Game) => {
    setOpen(false)
    setQuery("")
    setResults(defaultResultsRef.current)
    router.push(`/slots/${game.slug}`)
  }

  return (
    <>
      {/* Desktop search bar - only show if not hidden */}
      {!hideSearchBar && (
        <Button
          variant="outline"
          className="relative h-9 w-full justify-start text-sm text-muted-foreground sm:pr-12 md:w-40 xl:w-64 hidden lg:flex"
          onClick={() => setOpen(true)}
        >
          <SearchIcon className="mr-2 h-4 w-4" />
          <span className="hidden xl:inline-flex">Search games...</span>
          <span className="inline-flex xl:hidden">Search...</span>
          <kbd className="pointer-events-none absolute right-1.5 top-1.5 hidden h-6 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium opacity-100 lg:flex">
            <span className="text-xs">⌘</span>K
          </kbd>
        </Button>
      )}

      {/* Mobile search icon - only show if not hidden */}
      {!hideSearchBar && (
        <Button
          variant="ghost"
          size="icon"
          className="h-9 w-9 lg:hidden"
          onClick={() => setOpen(true)}
          aria-label="Search games"
        >
          <SearchIcon className="h-4 w-4" />
        </Button>
      )}

      <CommandDialog 
        open={open} 
        onOpenChange={setOpen}
        title="Search Games"
        description="Search for your favorite games"
      >
        <CommandInput
          placeholder="Search for games..."
          value={query}
          onValueChange={setQuery}
        />
        <CommandList>
          {showLoading && (
            <div className="flex items-center justify-center py-6">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          )}
          
          {!showLoading && query && results.length === 0 && !isLoading && (
            <CommandEmpty>No games found.</CommandEmpty>
          )}

          {!showLoading && results.length > 0 && (
            <CommandGroup heading={query ? "Games" : "Top Games"}>
              {results.map((game) => (
                <CommandItem
                  key={game.id}
                  value={game.title}
                  onSelect={() => handleSelect(game)}
                  className="flex items-center gap-3 py-3"
                >
                  <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-md">
                    <Image
                      src={game.imageUrl || '/placeholder.jpg'}
                      alt={game.title}
                      fill
                      className="object-cover"
                      sizes="48px"
                    />
                  </div>
                  <div className="flex flex-col gap-1 flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium truncate">{game.title}</span>
                      {game.tags?.includes('exclusive') && (
                        <Badge variant="secondary" className="shrink-0">
                          Exclusive
                        </Badge>
                      )}
                      {game.tags?.includes('new') && (
                        <Badge variant="secondary" className="shrink-0">
                          New
                        </Badge>
                      )}
                    </div>
                    <span className="text-xs text-muted-foreground">{game.provider}</span>
                  </div>
                  <Gamepad2 className="h-4 w-4 text-muted-foreground shrink-0" />
                </CommandItem>
              ))}
            </CommandGroup>
          )}

          {!query && !showLoading && defaultResultsRef.current.length === 0 && (
            <div className="py-6 text-center text-sm text-muted-foreground">
              <SearchIcon className="mx-auto h-8 w-8 mb-2 opacity-50" />
              <p>Start typing to search for games...</p>
            </div>
          )}
        </CommandList>
      </CommandDialog>
    </>
  )
}

