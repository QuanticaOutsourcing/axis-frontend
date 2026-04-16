"use client"

import { useState, useEffect, useMemo, useCallback } from "react"
import {
  VipLevelsApi,
  VipSublevelsApi,
  VipLevelResponseDto,
  VipSublevelResponseDto,
  UserVipSublevelResponseDto,
  UserVipStatusDto
} from "corebridge"
import { useAuth } from "@/lib/auth-context"

export interface UseVipDataReturn {
  // Public data
  vipLevels: VipLevelResponseDto[]
  allSublevels: VipSublevelResponseDto[]
  
  // User-specific data
  userStatus: UserVipStatusDto | null
  userSublevels: UserVipSublevelResponseDto[]
  currentVipLevelName: string | null
  
  // Computed values
  currentPoints: number
  currentLevelData: VipLevelResponseDto | null
  currentSublevel: VipSublevelResponseDto | null
  nextSublevel: VipSublevelResponseDto | null
  pointsToNextSublevel: number
  progressPercentage: number
  currentLevelIndex: number
  
  // State
  loading: boolean
  error: string | null
  
  // Actions
  refetch: () => Promise<void>
}

export function useVipData(): UseVipDataReturn {
  const { user, userData } = useAuth()
  
  // Public data
  const [vipLevels, setVipLevels] = useState<VipLevelResponseDto[]>([])
  const [allSublevels, setAllSublevels] = useState<VipSublevelResponseDto[]>([])
  
  // User-specific data
  const [userStatus, setUserStatus] = useState<UserVipStatusDto | null>(null)
  const [userSublevels, setUserSublevels] = useState<UserVipSublevelResponseDto[]>([])
  
  // State
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Get vipLevelName from user profile or userStatus
  const currentVipLevelName = useMemo(() => {
    // First try from userStatus (most reliable)
    if (userStatus?.currentVipLevel?.name) {
      return userStatus.currentVipLevel.name
    }
    // Fallback to userData.getVipLevelName()
    if (userData) {
      const levelName = userData.getVipLevelName()
      if (levelName) return levelName
    }
    // Last fallback to user object properties
    return (user as any)?.vipLevelName || (user as any)?.vip_level_name || null
  }, [user, userData, userStatus])

  // Fetch all data
  const fetchData = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)

      // Fetch public VIP levels with perkValues embedded
      const [levelsResponse, sublevelsData] = await Promise.all([
        VipLevelsApi.findAll({ limit: 100 }),
        VipSublevelsApi.getVipSublevelsPublic()
      ])

      // Sort levels by pointsNeeded
      const sortedLevels = levelsResponse.data.sort((a, b) => a.pointsNeeded - b.pointsNeeded)
      setVipLevels(sortedLevels)
      setAllSublevels(sublevelsData)

      // Try to fetch user-specific data (may fail if not authenticated)
      try {
        const [statusData, userSublevelsData] = await Promise.all([
          VipLevelsApi.getUserVipStatusV2(),
          VipSublevelsApi.getMyVipSublevel()
        ])
        
        console.log('[useVipData] User status:', statusData)
        console.log('[useVipData] User sublevels:', userSublevelsData)
        
        setUserStatus(statusData)
        setUserSublevels(userSublevelsData)
      } catch (userErr) {
        console.log('[useVipData] User not authenticated, skipping user data:', userErr)
        setUserStatus(null)
        setUserSublevels([])
      }
    } catch (err) {
      console.error('[useVipData] Failed to fetch VIP data:', err)
      setError('Failed to load VIP data')
    } finally {
      setLoading(false)
    }
  }, [])

  // Current points from userStatus
  const currentPoints = useMemo(() => {
    // First check userStatus (from getUserVipStatusV2)
    if (typeof userStatus?.currentPoints === 'number') {
      console.log('[useVipData] Using userStatus.currentPoints:', userStatus.currentPoints)
      return userStatus.currentPoints
    }
    
    // Fallback to user sublevels (from getMyVipSublevel)
    const currentSub = userSublevels.find(s => s.current)
    if (currentSub?.currentPoints) {
      const points = parseInt(currentSub.currentPoints, 10)
      if (!isNaN(points)) {
        console.log('[useVipData] Using sublevel.currentPoints:', points)
        return points
      }
    }
    
    // Fallback to any sublevel's currentPoints (they should all have the same value)
    if (userSublevels.length > 0 && userSublevels[0]?.currentPoints) {
      const points = parseInt(userSublevels[0].currentPoints, 10)
      if (!isNaN(points)) {
        console.log('[useVipData] Using first sublevel.currentPoints:', points)
        return points
      }
    }
    
    // Fallback to userData.getUserPoints() (CoreBridge UserData class)
    if (userData) {
      const userPointsStr = userData.getUserPoints()
      if (userPointsStr) {
        const points = parseInt(userPointsStr, 10)
        if (!isNaN(points)) {
          console.log('[useVipData] Using userData.getUserPoints():', points)
          return points
        }
      }
    }
    
    // Last fallback to user profile properties
    const profilePoints = (user as any)?.userPoints || (user as any)?.user_points || (user as any)?.vipPoints
    if (profilePoints) {
      const points = parseInt(profilePoints, 10)
      if (!isNaN(points)) {
        console.log('[useVipData] Using profile points:', points)
        return points
      }
    }
    
    console.log('[useVipData] No points found, returning 0')
    return 0
  }, [userStatus, userSublevels, user, userData])

  // MATCHING: Find current level data by name
  const currentLevelData = useMemo(() => {
    // First use userStatus if available
    if (userStatus?.currentVipLevel) {
      return userStatus.currentVipLevel
    }
    // Fallback to matching by name
    if (!currentVipLevelName || vipLevels.length === 0) return null
    return vipLevels.find(level => 
      level.name?.toLowerCase() === currentVipLevelName.toLowerCase()
    ) || null
  }, [userStatus, vipLevels, currentVipLevelName])

  // Current sublevel from userStatus
  const currentSublevel = useMemo(() => {
    if (userStatus?.currentVipSublevel) {
      return userStatus.currentVipSublevel
    }
    // Fallback to user sublevels
    const current = userSublevels.find(s => s.current)
    if (!current) return null
    return allSublevels.find(s => s.id === current.id) || null
  }, [userStatus, userSublevels, allSublevels])

  // Next sublevel from userStatus
  const nextSublevel = useMemo(() => {
    if (userStatus?.nextVipSublevel) {
      return userStatus.nextVipSublevel
    }
    // Fallback: find next in user sublevels
    const currentIdx = userSublevels.findIndex(s => s.current)
    if (currentIdx === -1 || currentIdx >= userSublevels.length - 1) return null
    const nextSub = userSublevels[currentIdx + 1]
    if (!nextSub) return null
    return allSublevels.find(s => s.id === nextSub.id) || {
      id: nextSub.id,
      vip: nextSub.vip,
      name: nextSub.name,
      requiredPoints: nextSub.requiredPoints,
      image: nextSub.image,
      createdAt: new Date(),
      updatedAt: new Date()
    }
  }, [userStatus, userSublevels, allSublevels])

  // Points to next sublevel
  const pointsToNextSublevel = useMemo(() => {
    if (!nextSublevel) {
      // If no next sublevel, maybe use next level
      if (userStatus?.nextVipLevel) {
        return Math.max(0, userStatus.nextVipLevel.pointsNeeded - currentPoints)
      }
      return 0
    }
    const requiredPoints = parseInt(nextSublevel.requiredPoints) || 0
    return Math.max(0, requiredPoints - currentPoints)
  }, [nextSublevel, currentPoints, userStatus])

  // Progress percentage
  const progressPercentage = useMemo(() => {
    // Calculate based on next sublevel or next level
    let targetPoints = 0
    
    if (nextSublevel) {
      targetPoints = parseInt(nextSublevel.requiredPoints) || 0
    } else if (userStatus?.nextVipLevel) {
      targetPoints = userStatus.nextVipLevel.pointsNeeded
    }
    
    if (targetPoints === 0) return 100 // Max level reached
    
    // Calculate percentage from current sublevel to next
    const currentSubPoints = currentSublevel ? parseInt(currentSublevel.requiredPoints) || 0 : 0
    const pointsInRange = currentPoints - currentSubPoints
    const rangeSize = targetPoints - currentSubPoints
    
    if (rangeSize <= 0) return 100
    return Math.min(100, Math.max(0, (pointsInRange / rangeSize) * 100))
  }, [nextSublevel, currentPoints, currentSublevel, userStatus])

  // MATCHING: Find index of current level (for highlighting in table)
  const currentLevelIndex = useMemo(() => {
    if (vipLevels.length === 0) return -1
    
    // Method 1: Match by currentLevelData ID
    if (currentLevelData) {
      const idx = vipLevels.findIndex(l => l.id === currentLevelData.id)
      if (idx !== -1) return idx
    }
    
    // Method 2: Match by vipLevelName
    if (currentVipLevelName) {
      const idx = vipLevels.findIndex(level => 
        level.name?.toLowerCase() === currentVipLevelName.toLowerCase()
      )
      if (idx !== -1) return idx
    }
    
    // Method 3: Find level containing the current sublevel
    const currentUserSublevel = userSublevels.find(s => s.current)
    if (currentUserSublevel) {
      const idxByVip = vipLevels.findIndex(l => l.id === currentUserSublevel.vip)
      if (idxByVip !== -1) return idxByVip
      
      // Try to match by sublevel name prefix
      const sublevelName = currentUserSublevel.name?.toLowerCase() || ''
      const idxByPrefix = vipLevels.findIndex(l => 
        l.name && sublevelName.startsWith(l.name.toLowerCase())
      )
      if (idxByPrefix !== -1) return idxByPrefix
    }
    
    // Method 4: Find by points threshold
    if (currentPoints > 0) {
      let qualifiedIdx = 0
      for (let i = 0; i < vipLevels.length; i++) {
        if (currentPoints >= vipLevels[i].pointsNeeded) {
          qualifiedIdx = i
        }
      }
      return qualifiedIdx
    }
    
    return 0
  }, [vipLevels, currentLevelData, currentVipLevelName, userSublevels, currentPoints])

  // Initial fetch
  useEffect(() => {
    fetchData()
  }, [fetchData])

  return {
    vipLevels,
    allSublevels,
    userStatus,
    userSublevels,
    currentVipLevelName,
    currentPoints,
    currentLevelData,
    currentSublevel,
    nextSublevel,
    pointsToNextSublevel,
    progressPercentage,
    currentLevelIndex,
    loading,
    error,
    refetch: fetchData
  }
}
