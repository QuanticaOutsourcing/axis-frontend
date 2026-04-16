"use client"

import { useState, useEffect } from "react"
import {
  DisplayOrderApi,
  DisplayOrderDestination,
  DisplayOrderResponseDto
} from "corebridge"

export interface CategoryTab {
  title: string
  slug: string
  url: string | null
  type: 'static' | 'dynamic'
  icon: string
}

/**
 * Hook to fetch category tabs from sidebar display orders
 */
export function useCategoryTabs() {
  const [categories, setCategories] = useState<CategoryTab[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setIsLoading(true)
        setError(null)

        // Fetch sidebar display orders for category tabs
        const items = await DisplayOrderApi.findByDestination(
          DisplayOrderDestination.SIDEBAR,
          'high'
        )

        // Convert to category tabs format
        const tabs: CategoryTab[] = items
          .sort((a, b) => a.order - b.order)
          .map((item) => {
            const title = item.custom_name || item.entity_name || 'Unknown'
            const slug = (item.entity_name || '').toLowerCase().replace(/\s+/g, '-')
            
            return {
              title,
              slug,
              url: slug,
              type: 'static' as const,
              icon: item.custom_icon_svg_active || '🎰'
            }
          })

        setCategories(tabs)
      } catch (err) {
        console.error('[useCategoryTabs] Error fetching categories:', err)
        setError(err instanceof Error ? err.message : 'Failed to load categories')
      } finally {
        setIsLoading(false)
      }
    }

    fetchCategories()
  }, [])

  return {
    categories,
    isLoading,
    error
  }
}

export default useCategoryTabs
