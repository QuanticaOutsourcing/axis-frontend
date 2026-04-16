"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { SearchIcon, Gamepad2, Loader2 } from "lucide-react"
import Image from "next/image"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import { searchGames } from "@/app/actions/games"
import { Game } from "@/lib/data"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"

interface InlineGameSearchProps {
  defaultResults?: Game[]
}

export function InlineGameSearch({ defaultResults = [] }: InlineGameSearchProps) {
  const [query, setQuery] = React.useState("")
  const [results, setResults] = React.useState<Game[]>(defaultResults)
  const [isLoading, setIsLoading] = React.useState(false)
  const router = useRouter()

  // Auto-focus the input when component mounts
  React.useEffect(() => {
    // Use a small delay to ensure the component is fully rendered
    const timer = setTimeout(() => {
      // Try to find the input element directly
      const inputElement = document.querySelector('[data-slot="command-input"]') as HTMLInputElement
      if (inputElement) {
        inputElement.focus()
      }
    }, 100)

    return () => clearTimeout(timer)
  }, [])

  // Debounced search
  React.useEffect(() => {
    const timer = setTimeout(async () => {
      if (query.trim()) {
        setIsLoading(true)
        try {
          const searchResults = await searchGames(query, 10)
          setResults(searchResults)
        } catch (error) {
          console.error("Search error:", error)
          setResults([])
        } finally {
          setIsLoading(false)
        }
      } else {
        setResults(defaultResults)
      }
    }, 300)

    return () => clearTimeout(timer)
  }, [query, defaultResults])

  const handleSelect = (game: Game) => {
    router.push(`/slots/${game.slug}`)
  }

  return (
    <Card className="w-full py-0">
      <CardContent className="p-0">
        <Command className="rounded-lg border shadow-md">
          <div className="border-b">
            <CommandInput
              placeholder="Search for games..."
              value={query}
              onValueChange={setQuery}
              className="border-0 focus:ring-0"
            />
          </div>
          <div className="h-[300px] overflow-hidden">
            <CommandList className="h-full">
              {isLoading && (
                <div className="flex items-center justify-center h-full">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              )}
              
              {!isLoading && query && results.length === 0 && (
                <CommandEmpty>No games found.</CommandEmpty>
              )}

              {!isLoading && results.length > 0 && (
                <CommandGroup heading={query ? "Games" : "Top Games"}>
                  {results.map((game) => (
                    <CommandItem
                      key={game.id}
                      value={game.title}
                      onSelect={() => handleSelect(game)}
                      className="flex items-center gap-3 py-3 cursor-pointer"
                    >
                      <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-md">
                        <Image
                          src={game.imageUrl}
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

              {!query && !isLoading && defaultResults.length === 0 && (
                <div className="flex items-center justify-center h-full text-sm text-muted-foreground">
                  <div className="text-center">
                    <SearchIcon className="mx-auto h-8 w-8 mb-2 opacity-50" />
                    <p>Start typing to search for games...</p>
                  </div>
                </div>
              )}
            </CommandList>
          </div>
        </Command>
      </CardContent>
    </Card>
  )
}
