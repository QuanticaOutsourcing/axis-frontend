"use client"

import { useState, useEffect, useMemo } from "react"
import {
  DisplayOrderApi,
  DisplayOrderDestination,
  DisplayOrderResponseDto
} from "corebridge"
import { 
  HomeIcon, 
  Cherry, 
  History, 
  Heart, 
  TrendingUp, 
  Spade, 
  Gift, 
  UserPlus, 
  Settings, 
  Receipt, 
  HelpCircle, 
  LogOut,
  Target,
  RotateCcw,
  Trophy,
  Star,
  Gamepad2,
  Zap,
  Crown,
  Sparkles,
  LucideIcon
} from "lucide-react"

export interface SidebarNavigationItem {
  id: string
  name: string
  href: string
  icon: LucideIcon
  requireAuth?: boolean
  external?: boolean
  order: number
  customIconSvg?: string | null
}

// Icon mapping for known entity names
const iconMapping: Record<string, LucideIcon> = {
  'home': HomeIcon,
  'slots': Cherry,
  'table-games': Spade,
  'table games': Spade,
  'arcade': Gamepad2,
  'top': TrendingUp,
  'top games': TrendingUp,
  'new': Sparkles,
  'new games': Sparkles,
  'popular': TrendingUp,
  'favorites': Heart,
  'recently played': History,
  'previously played': History,
  'promotions': Gift,
  'vip': Crown,
  'tournaments': Trophy,
  'quests': Target,
  'wheel': RotateCcw,
  'sweet spin': Star,
  'sweet-spin': Star,
}

/**
 * Get icon for sidebar item based on name or type
 */
function getIconForItem(item: DisplayOrderResponseDto): LucideIcon {
  const name = (item.custom_name || item.entity_name || '').toLowerCase()
  
  // Check exact matches first
  if (iconMapping[name]) {
    return iconMapping[name]
  }
  
  // Check partial matches
  for (const [key, icon] of Object.entries(iconMapping)) {
    if (name.includes(key)) {
      return icon
    }
  }
  
  // Default icon
  return Gamepad2
}

/**
 * Hook to fetch sidebar navigation from display orders
 */
export function useSidebarNavigation() {
  const [sidebarItems, setSidebarItems] = useState<SidebarNavigationItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchSidebarItems = async () => {
      try {
        setIsLoading(true)
        setError(null)

        // Fetch sidebar display orders
        const items = await DisplayOrderApi.findByDestination(
          DisplayOrderDestination.SIDEBAR,
          'high'
        )

        console.log('[useSidebarNavigation] Received sidebar items:', items)

        // Convert to navigation items
        const navItems: SidebarNavigationItem[] = items
          .sort((a, b) => a.order - b.order)
          .map((item) => {
            const name = item.custom_name || item.entity_name || 'Unknown'
            const slug = (item.entity_name || '').toLowerCase().replace(/\s+/g, '-')
            
            // Determine href based on type and entity
            let href = `/${slug}`
            
            // Check if it's a custom page link
            if (item.type === 'CUSTOM_PAGES' && item.custom_page_id) {
              // The entity_name should be the slug of the custom page
              href = `/${slug}`
            }

            return {
              id: item.id,
              name,
              href,
              icon: getIconForItem(item),
              order: item.order,
              customIconSvg: item.custom_icon_svg_active
            }
          })

        setSidebarItems(navItems)
      } catch (err) {
        console.error('[useSidebarNavigation] Error fetching sidebar items:', err)
        setError(err instanceof Error ? err.message : 'Failed to load navigation')
      } finally {
        setIsLoading(false)
      }
    }

    fetchSidebarItems()
  }, [])

  return {
    sidebarItems,
    isLoading,
    error
  }
}

export default useSidebarNavigation
