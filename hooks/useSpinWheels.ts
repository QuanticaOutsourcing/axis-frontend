"use client"

import { useState, useCallback, useEffect } from 'react'
import {
  SpinWheelsApi,
  AvailableSpinWheelDto,
  DetailedSpinWheelResponseDto,
  SpinResult,
  SpinWheelWedge,
} from 'corebridge'
import { useAuth } from '@/lib/auth-context'

// Aggregated spin wheel with combined data from multiple entries
export interface AggregatedSpinWheel {
  spinWheelId: string
  spinWheelName?: string
  totalSpins: number
  spinsUsed: number
  remainingSpins: number
  earliestRedeemedAt?: Date
  earliestExpiresAt?: Date
  sourceTitles: string[]
  entries: AvailableSpinWheelDto[]
  // Enriched from getSpinWheelById
  backgroundUrl?: string
  logoLitUrl?: string
  logoUnlitUrl?: string
  description?: string
  logoAlternationSpeed?: number
  logoAlternationIsInstant?: boolean
}

interface UseSpinWheelsState {
  availableWheels: AggregatedSpinWheel[]
  isLoading: boolean
  error: string | null
  // Cached wheel details
  wheelDetails: Record<string, DetailedSpinWheelResponseDto>
}

interface UseSpinWheelsReturn extends UseSpinWheelsState {
  refresh: () => Promise<void>
  getWheelDetails: (spinWheelId: string) => Promise<DetailedSpinWheelResponseDto | null>
  spinWheel: (spinWheelId: string) => Promise<SpinResult | null>
  hasAvailableSpins: boolean
  totalAvailableSpins: number
}

// Aggregate available spin wheels by spinWheelId
function aggregateBySpinWheelId(items: AvailableSpinWheelDto[]): AggregatedSpinWheel[] {
  const groups = new Map<string, AggregatedSpinWheel>()

  items.forEach((item) => {
    const existing = groups.get(item.spinWheelId)
    
    if (!existing) {
      groups.set(item.spinWheelId, {
        spinWheelId: item.spinWheelId,
        spinWheelName: item.spinWheelName,
        totalSpins: item.totalSpins || 0,
        spinsUsed: item.spinsUsed || 0,
        remainingSpins: item.remainingSpins || 0,
        earliestRedeemedAt: item.redeemedAt,
        earliestExpiresAt: item.expiresAt,
        sourceTitles: item.sourceTitle ? [item.sourceTitle] : [],
        entries: [item],
      })
      return
    }

    // Accumulate values
    existing.totalSpins += item.totalSpins || 0
    existing.spinsUsed += item.spinsUsed || 0
    existing.remainingSpins += item.remainingSpins || 0

    // Track earliest expiration
    if (item.expiresAt) {
      if (!existing.earliestExpiresAt || new Date(item.expiresAt) < new Date(existing.earliestExpiresAt)) {
        existing.earliestExpiresAt = item.expiresAt
      }
    }

    // Track earliest redeemed date
    if (item.redeemedAt) {
      if (!existing.earliestRedeemedAt || new Date(item.redeemedAt) < new Date(existing.earliestRedeemedAt)) {
        existing.earliestRedeemedAt = item.redeemedAt
      }
    }

    // Add source if new
    if (item.sourceTitle && !existing.sourceTitles.includes(item.sourceTitle)) {
      existing.sourceTitles.push(item.sourceTitle)
    }

    existing.entries.push(item)
  })

  // Filter wheels without remaining spins
  return Array.from(groups.values()).filter((g) => g.remainingSpins > 0)
}

export function useSpinWheels(): UseSpinWheelsReturn {
  const { user, isAuthenticated } = useAuth()
  const [state, setState] = useState<UseSpinWheelsState>({
    availableWheels: [],
    isLoading: false,
    error: null,
    wheelDetails: {},
  })

  // Refresh available spin wheels
  const refresh = useCallback(async () => {
    if (!isAuthenticated || !user) {
      setState((prev) => ({
        ...prev,
        availableWheels: [],
        isLoading: false,
      }))
      return
    }

    setState((prev) => ({ ...prev, isLoading: true, error: null }))

    try {
      console.log('[useSpinWheels] Fetching available spin wheels...')
      
      // 1. Get available spin wheels for user
      const available = await SpinWheelsApi.getUserAvailableSpinWheels()
      console.log('[useSpinWheels] Received:', available.length, 'entries')

      // 2. Aggregate by spinWheelId
      const aggregated = aggregateBySpinWheelId(available)
      console.log('[useSpinWheels] Aggregated into:', aggregated.length, 'wheels')

      // 3. Enrich with wheel details (background, logo, etc.)
      const uniqueIds = [...new Set(aggregated.map((g) => g.spinWheelId))]
      const detailsResults = await Promise.allSettled(
        uniqueIds.map((id) => SpinWheelsApi.getSpinWheelById(id))
      )

      // 4. Merge details into aggregated data
      const enriched = aggregated.map((g) => {
        const detailResult = detailsResults.find(
          (r) => r.status === 'fulfilled' && r.value.id === g.spinWheelId
        )
        
        if (detailResult?.status === 'fulfilled') {
          const details = detailResult.value
          return {
            ...g,
            backgroundUrl: details.backgroundUrl,
            logoLitUrl: details.logoLitUrl,
            logoUnlitUrl: details.logoUnlitUrl,
            description: details.description,
            logoAlternationSpeed: details.logoAlternationSpeed,
            logoAlternationIsInstant: details.logoAlternationIsInstant,
          }
        }
        return g
      })

      // 5. Cache wheel details
      const detailsCache: Record<string, DetailedSpinWheelResponseDto> = {}
      detailsResults.forEach((result) => {
        if (result.status === 'fulfilled') {
          detailsCache[result.value.id] = result.value
        }
      })

      setState((prev) => ({
        ...prev,
        availableWheels: enriched,
        wheelDetails: { ...prev.wheelDetails, ...detailsCache },
        isLoading: false,
      }))
    } catch (error: any) {
      console.error('[useSpinWheels] Error:', error)
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: error.message || 'Failed to load spin wheels',
      }))
    }
  }, [isAuthenticated, user])

  // Get wheel details (cached or fetch)
  const getWheelDetails = useCallback(
    async (spinWheelId: string): Promise<DetailedSpinWheelResponseDto | null> => {
      // Return cached if available
      if (state.wheelDetails[spinWheelId]) {
        return state.wheelDetails[spinWheelId]
      }

      try {
        console.log('[useSpinWheels] Fetching wheel details for:', spinWheelId)
        const details = await SpinWheelsApi.getSpinWheelById(spinWheelId)
        
        setState((prev) => ({
          ...prev,
          wheelDetails: {
            ...prev.wheelDetails,
            [spinWheelId]: details,
          },
        }))
        
        return details
      } catch (error) {
        console.error('[useSpinWheels] Error fetching wheel details:', error)
        return null
      }
    },
    [state.wheelDetails]
  )

  // Perform a spin
  const spinWheel = useCallback(
    async (spinWheelId: string): Promise<SpinResult | null> => {
      try {
        console.log('[useSpinWheels] Spinning wheel:', spinWheelId)
        const result = await SpinWheelsApi.spinWheel(spinWheelId)
        console.log('[useSpinWheels] Spin result:', result)
        
        // Update remaining spins in state
        setState((prev) => ({
          ...prev,
          availableWheels: prev.availableWheels.map((wheel) => {
            if (wheel.spinWheelId === spinWheelId) {
              return {
                ...wheel,
                spinsUsed: wheel.spinsUsed + 1,
                remainingSpins: result.remainingSpins,
              }
            }
            return wheel
          }).filter((wheel) => wheel.remainingSpins > 0),
        }))
        
        return result
      } catch (error: any) {
        console.error('[useSpinWheels] Spin error:', error)
        throw error
      }
    },
    []
  )

  // Auto-refresh when authenticated
  useEffect(() => {
    if (isAuthenticated && user) {
      refresh()
    }
  }, [isAuthenticated, user, refresh])

  // Computed values
  const hasAvailableSpins = state.availableWheels.length > 0
  const totalAvailableSpins = state.availableWheels.reduce(
    (sum, wheel) => sum + wheel.remainingSpins,
    0
  )

  return {
    ...state,
    refresh,
    getWheelDetails,
    spinWheel,
    hasAvailableSpins,
    totalAvailableSpins,
  }
}

export default useSpinWheels
