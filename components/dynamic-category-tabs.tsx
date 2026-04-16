"use client"

import { useState, useEffect, useMemo, useRef } from "react"
import Link from "next/link"
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/icons"
import { cn } from "@/lib/utils"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel"
import { Button } from "@/components/ui/button"
import { WheelGesturesPlugin } from 'embla-carousel-wheel-gestures'
import { useAuth } from "@/lib/auth-context"
import { useIsMobile } from "@/hooks/use-mobile"
import { useSidebarNavigation, SidebarNavigationItem } from "@/hooks/use-sidebar-navigation"
import { GamesFilterModal } from "@/components/games-filter-modal"
import { 
  HomeIcon, 
  Cherry, 
  Spade, 
  Gamepad2, 
  Zap, 
  Star, 
  Trophy, 
  Sparkles,
  Heart,
  History,
  TrendingUp,
  Flame,
  Crown,
  Dice1,
  LucideIcon
} from "lucide-react"

interface DynamicCategoryTabsProps {
  active?: string
}

// Icon mapping
const iconMap: Record<string, LucideIcon> = {
  'home': HomeIcon,
  'slots': Cherry,
  'table-games': Spade,
  'table games': Spade,
  'crash-games': Zap,
  'crash games': Zap,
  'arcade': Gamepad2,
  'hold-win': Star,
  'hold & win': Star,
  'hold-and-win': Star,
  'jackpots': Trophy,
  'in-game-jackpots': Trophy,
  'in-game jackpots': Trophy,
  'live-dealers': Crown,
  'live dealers': Crown,
  'live casino': Crown,
  'scratch-cards': Dice1,
  'scratch cards': Dice1,
  'new': Sparkles,
  'new games': Sparkles,
  'top': TrendingUp,
  'top games': TrendingUp,
  'popular': Flame,
  'favorites': Heart,
  'recently-played': History,
  'previously-played': History,
}

function getIconForCategory(slug: string, name: string): LucideIcon {
  const lowerSlug = slug.toLowerCase()
  const lowerName = name.toLowerCase()
  
  if (iconMap[lowerSlug]) return iconMap[lowerSlug]
  if (iconMap[lowerName]) return iconMap[lowerName]
  
  // Check partial matches
  for (const [key, icon] of Object.entries(iconMap)) {
    if (lowerSlug.includes(key) || lowerName.includes(key)) {
      return icon
    }
  }
  
  return Gamepad2
}

/**
 * Dynamic CategoryTabs that loads from display orders and opens filter modal
 */
export function DynamicCategoryTabs({ active }: DynamicCategoryTabsProps) {
  const { isAuthenticated } = useAuth()
  const isMobile = useIsMobile()
  const { sidebarItems, isLoading } = useSidebarNavigation()
  
  const [api, setApi] = useState<CarouselApi>()
  const [canScrollPrev, setCanScrollPrev] = useState(false)
  const [canScrollNext, setCanScrollNext] = useState(false)
  const previousActiveRef = useRef<string | undefined>(active)
  
  // Modal state
  const [modalOpen, setModalOpen] = useState(false)
  const [selectedFilter, setSelectedFilter] = useState<{
    type: 'provider' | 'game_type' | 'category'
    id?: string
    name: string
  } | undefined>()

  // Filter categories
  const categories = useMemo(() => {
    if (sidebarItems.length === 0) {
      // Fallback categories
      return [
        { id: 'home', name: 'Home', slug: 'home', href: '/home' },
        { id: 'slots', name: 'Slots', slug: 'slots', href: '/slots' },
        { id: 'table-games', name: 'Table Games', slug: 'table-games', href: '/table-games' },
      ]
    }
    
    return sidebarItems.map(item => ({
      id: item.id,
      name: item.name,
      slug: item.href.replace('/', ''),
      href: item.href
    }))
  }, [sidebarItems])

  // Calculate initial index
  const startIndex = useMemo(() => {
    const activeIndex = categories.findIndex(cat => cat.slug === active)
    return activeIndex !== -1 ? activeIndex : 0
  }, [categories, active])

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

  // Handle category click - open modal instead of navigating
  const handleCategoryClick = (category: typeof categories[0], e: React.MouseEvent) => {
    // Allow navigation for home, favorites, previously-played
    const navigationSlugs = ['home', 'favorites', 'previously-played']
    if (navigationSlugs.includes(category.slug)) {
      return // Let the Link navigate
    }
    
    // Open modal for other categories
    e.preventDefault()
    setSelectedFilter({
      type: 'game_type',
      name: category.name
    })
    setModalOpen(true)
  }

  // Show loading skeleton
  if (isLoading) {
    return (
      <div className="bg-muted/50 backdrop-blur-sm rounded-full p-1.5">
        <div className="flex gap-2 overflow-hidden">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div 
              key={i} 
              className="h-[52px] w-[85px] md:h-10 md:w-24 bg-muted animate-pulse rounded-full flex-shrink-0"
            />
          ))}
        </div>
      </div>
    )
  }

  return (
    <>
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
              {categories.map((category) => {
                const isActive = category.slug === active
                const Icon = getIconForCategory(category.slug, category.name)
                
                return (
                  <CarouselItem key={category.id} className="basis-auto pl-0">
                    <Link 
                      href={category.href}
                      onClick={(e) => handleCategoryClick(category, e)}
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
                      <span className="line-clamp-2 md:line-clamp-1">{category.name}</span>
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

      {/* Games Filter Modal */}
      <GamesFilterModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        initialFilter={selectedFilter}
      />
    </>
  )
}

export default DynamicCategoryTabs
