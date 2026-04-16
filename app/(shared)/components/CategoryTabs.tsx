"use client"

import { useEffect, useState, useMemo, useRef } from "react"
import Link from "next/link"
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/icons"
import { cn } from "@/lib/utils"
import type { BackendCategory } from "@/app/actions/games"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel"
import { Button } from "@/components/ui/button"
import { WheelGesturesPlugin } from 'embla-carousel-wheel-gestures'
import { useAuth } from "@/lib/auth-context"
import { getCategoryIcon } from "@/lib/category-icons"
import { useIsMobile } from "@/hooks/use-mobile"

interface CategoryTabsProps {
  categories: BackendCategory[]
  active?: string
}


// Custom category ordering as specified by user
// Note: Some categories from the user's list don't exist in the backend data
// Categories like "Death Drops and Hallo-Wins", "Halloween Games", "Tuesday Hold & Win Tournaments" are not available
const categoryOrder: string[] = [
  'New Games',
  'Favorites',
  'Top Games',
  'Arcade Games',
  'Providers',
  'Slots',
  'Epic Wins',
  'Tumbling Reels',
  'Megaways',
  'Classic Games',
  'Hold and Win',
  'Play the Feature',
  'Exclusive Games',
  'Cool Casino Specials',
  'Immortal Ways Games',
  'Table Games',
  '3 Pot Games',
  'Branded Games',
  'Fall for Features',
  'Fall Fortunes Tournaments',
  'Treasure Spin Hunt',
  'Jackpot Race Thursdays',
  'Exclusive GC Scratchcards',
  'Exclusive Gold Coins Slots',
  'Infinity Slots'
]

// Function to get display name for categories
function getCategoryDisplayName(category: BackendCategory): string {
  // Custom display names for specific categories
  if (category.title === 'Top Games') {
    return 'Top'
  }
  if (category.title === 'Epic Wins') {
    return 'Epic'
  }
  if (category.title === 'Classic Games') {
    return 'Classic'
  }
  if (category.title === 'Play the Feature') {
    return 'Play The Feature'
  }
  return category.title
}

// Function to sort categories according to custom order
function sortCategoriesByCustomOrder(categories: BackendCategory[]): BackendCategory[] {
  return categories.sort((a, b) => {
    const indexA = categoryOrder.indexOf(a.title)
    const indexB = categoryOrder.indexOf(b.title)
    
    // If both categories are in the order list, sort by their position
    if (indexA !== -1 && indexB !== -1) {
      return indexA - indexB
    }
    
    // If only one is in the order list, prioritize it
    if (indexA !== -1) return -1
    if (indexB !== -1) return 1
    
    // If neither is in the order list, maintain original order (alphabetical)
    return a.title.localeCompare(b.title)
  })
}

export default function CategoryTabs({ categories, active }: CategoryTabsProps) {
  const { isAuthenticated } = useAuth()
  const isMobile = useIsMobile()
  
  // Filter categories based on auth status and apply custom ordering (memoized to prevent unnecessary recalculations)
  const filteredCategories = useMemo(() => {
    const filtered = categories.filter(category => {
      // Only show favorites and previously-played if user is logged in
      if (category.slug === 'favorites' || category.slug === 'previously-played') {
        return isAuthenticated
      }
      return true
    })
    
    // Apply custom ordering to filtered categories
    return sortCategoriesByCustomOrder(filtered)
  }, [categories, isAuthenticated])
  
  const [api, setApi] = useState<CarouselApi>()
  const [canScrollPrev, setCanScrollPrev] = useState(false)
  const [canScrollNext, setCanScrollNext] = useState(false)
  const previousActiveRef = useRef<string | undefined>(active)
  
  // Calculate initial index only once
  const startIndex = useMemo(() => {
    const activeIndex = filteredCategories.findIndex(cat => cat.slug === active)
    return activeIndex !== -1 ? activeIndex : 0
  }, [filteredCategories, active])

  useEffect(() => {
    if (!api) return

    const updateScrollButtons = () => {
      setCanScrollPrev(api.canScrollPrev())
      setCanScrollNext(api.canScrollNext())
    }

    updateScrollButtons()
    api.on("select", updateScrollButtons)
    api.on("reInit", updateScrollButtons)

    return () => {
      api.off("select", updateScrollButtons)
    }
  }, [api])

  // Scroll to active tab only when active prop actually changes (page navigation)
  useEffect(() => {
    if (!api || !active) return
    
    // Only scroll if the active prop has actually changed
    if (previousActiveRef.current === active) return
    
    previousActiveRef.current = active
    const activeIndex = filteredCategories.findIndex(cat => cat.slug === active)
    if (activeIndex !== -1) {
      // Use scrollTo with smooth animation for proper centering
      api.scrollTo(activeIndex, false) // false = smooth animation
    }
  }, [api, active, filteredCategories])

  return (
    <div className="relative group/tabs w-full">
      <div className="bg-muted/50 backdrop-blur-sm rounded-full p-1.5 shadow-[inset_0_0_0_1px_rgba(0,0,0,0.05)] dark:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.04)]">
        <Carousel
          setApi={setApi}
          opts={{
            align: "center",
            dragFree: true,
            containScroll: "keepSnaps",
            duration: 20,
            watchDrag: true,
            watchSlides: true,
            startIndex: startIndex,
          }}
          plugins={isMobile ? [] : [
            WheelGesturesPlugin({
              forceWheelAxis: 'x',
            })
          ]}
          className="w-full"
        >
          <CarouselContent className="-ml-0 cursor-grab active:cursor-grabbing md:py-0.5">
            {filteredCategories.map((category) => {
              const isActive = category.slug === active
              // Use url if available, otherwise construct from slug
              const href = category.url ? `/${category.url}` : (category.slug ? `/slots/${category.slug}` : '#')
              const Icon = getCategoryIcon(category.slug, category.title)
              
              return (
                <CarouselItem key={category.slug} className="basis-auto pl-0">
                  <Link 
                    href={href}
                    className={cn(
                      "inline-flex items-center justify-center font-semibold rounded-full transition-all duration-300 mx-1",
                      "flex-col gap-1 text-[10px] px-3 py-2 h-[52px] min-w-[85px] max-w-[120px]",
                      "md:flex-row md:gap-1.5 md:text-sm md:px-5 md:py-2.5 md:h-auto md:w-auto md:max-w-none md:whitespace-nowrap",
                      "text-center leading-tight",
                      isActive
                        ? "bg-primary/10 text-foreground shadow-[0_0_12px_rgba(254,19,156,0.2)] border-none shadow-[inset_0_0_0_1px_rgba(255,64,255,1)] dark:shadow-[inset_0_0_0_1px_rgba(255,64,255,0.3)] ring-1 ring-primary/15"
                        : "text-foreground/70 hover:bg-primary/10 hover:text-foreground dark:hover:bg-background/50 dark:hover:text-foreground"
                    )}
                  >
                    <Icon className="w-5 h-5 md:w-4 md:h-4 shrink-0" />
                    <span className="line-clamp-2 md:line-clamp-1">{getCategoryDisplayName(category)}</span>
                  </Link>
                </CarouselItem>
              )
            })}
          </CarouselContent>

          {canScrollPrev && (
            <Button
              variant="outline"
              size="icon"
              onClick={() => api?.scrollPrev()}
              aria-label="Scroll left"
              className="hidden md:flex absolute top-1/2 left-2 -translate-y-1/2 z-20 bg-background/90 backdrop-blur-sm hover:bg-background transition-all duration-300 hover:text-primary hover:border-primary/50 h-8 w-8 shadow-md"
            >
              <ChevronLeftIcon className="w-4 h-4" />
            </Button>
          )}
          
          {canScrollNext && (
            <Button
              variant="outline"
              size="icon"
              onClick={() => api?.scrollNext()}
              aria-label="Scroll right"
              className="hidden md:flex absolute top-1/2 right-2 -translate-y-1/2 z-20 bg-background/90 backdrop-blur-sm hover:bg-background transition-all duration-300 hover:text-primary hover:border-primary/50 h-8 w-8 shadow-md"
            >
              <ChevronRightIcon className="w-4 h-4" />
            </Button>
          )}
        </Carousel>
      </div>
    </div>
  )
}
