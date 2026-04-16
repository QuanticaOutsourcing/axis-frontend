"use client"

import * as React from "react"
import { useState, useEffect, useMemo, useRef, useCallback } from "react"
import { X, ChevronDown, ChevronUp, SlidersHorizontal } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { cn } from "@/lib/utils"
import { SearchApi, SearchResponseDto } from "corebridge"

type Chip = {
  id: string
  label: string
  selected?: boolean
}

type Category = {
  id: string
  title: string
  subtitle?: string
  options: Chip[]
  visibleCount?: number
}

export type GameFiltersDialogProps = {
  categories?: Category[]
  onApply?: (selected: Record<string, string[]>) => void
  onClear?: () => void
  resultCount?: number
  query?: string
  page?: number
  limit?: number
  onAutoSearch?: (
    payload: {
      query?: string
      providers: string[]
      game_types: string[]
      page?: number
      limit?: number
    },
    response: SearchResponseDto
  ) => void
  onSelectionChange?: (selection: Record<string, string[]>) => void
  onSearchLoadingChange?: (loading: boolean) => void
  customTrigger?: (open: () => void) => React.ReactNode
}

const INACTIVITY_MS = 800

export default function GameFiltersDialog({
  categories: initialCategories = [],
  onApply,
  onClear,
  resultCount,
  query,
  page = 1,
  limit = 30,
  onAutoSearch,
  onSelectionChange,
  onSearchLoadingChange,
  customTrigger,
}: GameFiltersDialogProps) {
  const [open, setOpen] = useState(false)
  const [categories, setCategories] = useState<Category[]>(initialCategories)
  const [expandedCategories, setExpandedCategories] = useState<
    Record<string, boolean>
  >({})

  const lastInteractionRef = useRef<number>(0)
  const userInteractedRef = useRef<boolean>(false)

  // Sync with initial categories when they change
  useEffect(() => {
    setCategories(initialCategories)
  }, [initialCategories])

  // Calculate selected items per category
  const selectedMap = useMemo(() => {
    const map: Record<string, string[]> = {}
    categories.forEach((cat) => {
      const selected = cat.options.filter((o) => o.selected).map((o) => o.id)
      if (selected.length > 0) {
        map[cat.id] = selected
      }
    })
    return map
  }, [categories])

  // Total selected count
  const totalSelected = useMemo(() => {
    return Object.values(selectedMap).reduce(
      (acc, arr) => acc + arr.length,
      0
    )
  }, [selectedMap])

  // Toggle chip selection
  const toggleChip = (catId: string, chipId: string) => {
    userInteractedRef.current = true
    lastInteractionRef.current = Date.now()

    setCategories((prev) =>
      prev.map((cat) =>
        cat.id !== catId
          ? cat
          : {
              ...cat,
              options: cat.options.map((c) =>
                c.id === chipId ? { ...c, selected: !c.selected } : c
              ),
            }
      )
    )
  }

  // Toggle category expansion
  const toggleCategory = (catId: string) => {
    setExpandedCategories((prev) => ({
      ...prev,
      [catId]: !prev[catId],
    }))
  }

  // Clear all selections
  const handleClear = () => {
    setCategories((prev) =>
      prev.map((cat) => ({
        ...cat,
        options: cat.options.map((c) => ({ ...c, selected: false })),
      }))
    )
    onClear?.()
  }

  // Apply selections
  const handleApply = () => {
    onApply?.(selectedMap)
    setOpen(false)
  }

  // Notify parent of selection changes
  useEffect(() => {
    onSelectionChange?.(selectedMap)
  }, [selectedMap, onSelectionChange])

  // Auto-search after inactivity
  useEffect(() => {
    if (!open) return

    lastInteractionRef.current = Date.now()

    const timer = setTimeout(async () => {
      if (!open || !userInteractedRef.current) return

      const now = Date.now()
      if (now - lastInteractionRef.current < INACTIVITY_MS - 10) return

      const providers = selectedMap["providers"] || []
      const gameTypes =
        selectedMap["game_types"] || selectedMap["table_games"] || []

      if (providers.length === 0 && gameTypes.length === 0 && !query) return

      const payload = {
        query: query || "",
        providers,
        game_types: gameTypes,
        page,
        limit,
      }

      try {
        onSearchLoadingChange?.(true)
        const data = await SearchApi.searchGames(payload)
        onAutoSearch?.(payload, data)
      } catch {
        // Silent fail
      } finally {
        onSearchLoadingChange?.(false)
        userInteractedRef.current = false
      }
    }, INACTIVITY_MS)

    return () => clearTimeout(timer)
  }, [categories, open, query, page, limit, selectedMap, onAutoSearch, onSearchLoadingChange])

  const openDialog = useCallback(() => setOpen(true), [])

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {customTrigger ? (
        customTrigger(openDialog)
      ) : (
        <DialogTrigger asChild>
          <Button variant="outline" size="sm" className="gap-2">
            <SlidersHorizontal className="h-4 w-4" />
            Filters
            {totalSelected > 0 && (
              <Badge variant="secondary" className="ml-1">
                {totalSelected}
              </Badge>
            )}
          </Button>
        </DialogTrigger>
      )}

      <DialogContent className="max-w-lg max-h-[85vh] flex flex-col p-0">
        <DialogHeader className="px-6 py-4 border-b">
          <DialogTitle>Filter Games</DialogTitle>
          <DialogDescription>
            Select filters to narrow down game results
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="flex-1 px-6 py-4">
          <div className="space-y-6">
            {categories.map((category) => {
              const isExpanded =
                expandedCategories[category.id] ?? false
              const visibleCount = category.visibleCount ?? 8
              const hasMore = category.options.length > visibleCount
              const displayOptions = isExpanded
                ? category.options
                : category.options.slice(0, visibleCount)

              return (
                <div key={category.id} className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-semibold text-sm">
                        {category.title}
                      </h4>
                      {category.subtitle && (
                        <p className="text-xs text-muted-foreground">
                          {category.subtitle}
                        </p>
                      )}
                    </div>
                    {selectedMap[category.id]?.length > 0 && (
                      <Badge variant="secondary" className="text-xs">
                        {selectedMap[category.id].length} selected
                      </Badge>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {displayOptions.map((option) => (
                      <button
                        key={option.id}
                        onClick={() => toggleChip(category.id, option.id)}
                        className={cn(
                          "px-3 py-1.5 rounded-full text-xs font-medium transition-colors",
                          "border hover:bg-accent",
                          option.selected
                            ? "bg-primary text-primary-foreground border-primary hover:bg-primary/90"
                            : "bg-background text-foreground border-border"
                        )}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>

                  {hasMore && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => toggleCategory(category.id)}
                      className="w-full justify-center text-xs"
                    >
                      {isExpanded ? (
                        <>
                          Show Less <ChevronUp className="ml-1 h-3 w-3" />
                        </>
                      ) : (
                        <>
                          Show All ({category.options.length}){" "}
                          <ChevronDown className="ml-1 h-3 w-3" />
                        </>
                      )}
                    </Button>
                  )}
                </div>
              )
            })}
          </div>
        </ScrollArea>

        <div className="px-6 py-4 border-t flex items-center justify-between gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClear}
            disabled={totalSelected === 0}
          >
            Clear All
          </Button>
          <div className="flex items-center gap-2">
            {resultCount !== undefined && (
              <span className="text-sm text-muted-foreground">
                {resultCount} results
              </span>
            )}
            <Button onClick={handleApply} size="sm">
              Apply Filters
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
