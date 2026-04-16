"use client"

import { useState, useEffect, useCallback, useMemo } from 'react'
import {
  MissionsApi,
  MissionDto,
  MissionResponseDto,
  MissionFoldersResponseDto,
  FolderMissionProgressResponseDto,
  MissionPathNodeDto,
  MissionNodeRequirementDto,
  FolderResponseDto,
  FolderType,
} from 'corebridge'
import { useAuth } from '@/lib/auth-context'

// Trackable node types that show progress
export const TRACKABLE_NODE_TYPES = [
  'BetCount',
  'Deposit',
  'WinCount',
  'LossCount',
  'LoginStreak',
  'Wager',
  'BetPlaced',
]

// Progress data extracted from a node
export interface NodeProgress {
  nodeId: string
  type: string
  current: number
  required: number
  unitLabel: string
  isSatisfied: boolean
  isCountMode?: boolean
  currency?: string
}

// Check if a mission has trackable nodes
export function hasTrackableNode(mission: MissionDto): boolean {
  if (!mission.path?.nodes) return false
  
  for (const nodeId in mission.path.nodes) {
    const node = mission.path.nodes[nodeId]
    if (TRACKABLE_NODE_TYPES.includes(node.type)) {
      return true
    }
  }
  return false
}

// Find all trackable nodes in a mission
export function findTrackableNodes(mission: MissionDto): { node: MissionPathNodeDto; type: string }[] {
  if (!mission.path?.nodes) return []
  
  const trackableNodes: { node: MissionPathNodeDto; type: string }[] = []
  
  for (const nodeId in mission.path.nodes) {
    const node = mission.path.nodes[nodeId]
    if (TRACKABLE_NODE_TYPES.includes(node.type)) {
      trackableNodes.push({ node, type: node.type })
    }
  }
  
  return trackableNodes
}

// Parse progress values from a node
export function parseProgressValues(node: MissionPathNodeDto, type: string): NodeProgress | null {
  const requirement = node.requirements?.find(r => r.type === type)
  if (!requirement) return null
  
  let current = 0
  let required = 0
  
  // Parse current value
  if (requirement.current !== undefined && requirement.current !== null) {
    if (typeof requirement.current === 'number') {
      current = requirement.current
    } else if (typeof requirement.current === 'string') {
      // Handle formatted strings like "$0.00"
      const match = requirement.current.match(/[\d.]+/)
      current = match ? parseFloat(match[0]) : 0
    }
  }
  
  // Parse required value (can be number or string like ">= 20")
  if (requirement.required !== undefined && requirement.required !== null) {
    if (typeof requirement.required === 'number') {
      required = requirement.required
    } else if (typeof requirement.required === 'string') {
      const match = requirement.required.match(/[\d.]+/)
      required = match ? parseFloat(match[0]) : 0
    }
  }
  
  // Determine label based on type and mode
  const currency = node.data?.currency
  const isCountMode = node.data?.isCountMode
  const displayCurrency = currency === 'FC' ? 'SC' : currency
  
  let unitLabel = ''
  const labels: Record<string, { count: string; amount: string }> = {
    BetCount: { count: 'Bets', amount: 'Bet Amount' },
    WinCount: { count: 'Wins', amount: 'Win Amount' },
    LossCount: { count: 'Losses', amount: 'Loss Amount' },
    Deposit: { count: 'Deposits', amount: 'USD' },
    LoginStreak: { count: 'Days', amount: 'Days' },
    Wager: { count: 'Wagers', amount: 'Wagered' },
    BetPlaced: { count: 'Bets', amount: 'Bet Amount' },
  }
  
  const typeLabels = labels[type] || { count: '', amount: '' }
  unitLabel = isCountMode ? typeLabels.count : typeLabels.amount
  
  if (displayCurrency && unitLabel) {
    unitLabel = `${displayCurrency} ${unitLabel}`
  }
  
  return {
    nodeId: node.id,
    type,
    current,
    required,
    unitLabel,
    isSatisfied: requirement.isSatisfied ?? false,
    isCountMode,
    currency: displayCurrency,
  }
}

// Get all progress data for a mission
export function getMissionProgress(mission: MissionDto): NodeProgress[] {
  const trackableNodes = findTrackableNodes(mission)
  const progress: NodeProgress[] = []
  
  for (const { node, type } of trackableNodes) {
    const nodeProgress = parseProgressValues(node, type)
    if (nodeProgress) {
      progress.push(nodeProgress)
    }
  }
  
  return progress
}

// Calculate overall progress percentage for a mission
export function calculateMissionProgressPercent(mission: MissionDto): number {
  if (mission.isComplete) return 100
  
  const progressItems = getMissionProgress(mission)
  if (progressItems.length === 0) return 0
  
  let totalPercent = 0
  for (const item of progressItems) {
    if (item.required > 0) {
      totalPercent += Math.min(100, (item.current / item.required) * 100)
    }
  }
  
  return Math.round(totalPercent / progressItems.length)
}

export interface UseMissionsReturn {
  // All missions
  missions: MissionDto[]
  // Standalone missions (not in any folder)
  standaloneMissions: MissionDto[]
  // Folders with missions
  folders: FolderResponseDto[]
  // Stats
  totalActiveMissions: number
  totalCompletedMissions: number
  // State
  loading: boolean
  error: string | null
  // Actions
  refetch: () => Promise<void>
  getFolderMissions: (folderId: string) => Promise<FolderMissionProgressResponseDto | null>
}

export function useMissions(): UseMissionsReturn {
  const { isAuthenticated } = useAuth()
  
  const [missions, setMissions] = useState<MissionDto[]>([])
  const [folders, setFolders] = useState<FolderResponseDto[]>([])
  const [totalActiveMissions, setTotalActiveMissions] = useState(0)
  const [totalCompletedMissions, setTotalCompletedMissions] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  
  // Fetch all missions and folders
  const fetchData = useCallback(async () => {
    if (!isAuthenticated) {
      setMissions([])
      setFolders([])
      setLoading(false)
      return
    }
    
    try {
      setLoading(true)
      setError(null)
      
      // Fetch missions and folders in parallel
      const [missionsResponse, foldersResponse] = await Promise.all([
        MissionsApi.getMissionProgress(),
        MissionsApi.getMissionFolders(1, 100),
      ])
      
      console.log('[useMissions] Missions response:', missionsResponse)
      console.log('[useMissions] Folders response:', foldersResponse)
      
      // Sort missions by order
      const sortedMissions = (missionsResponse.missions || []).sort(
        (a, b) => (a.order ?? Infinity) - (b.order ?? Infinity)
      )
      
      setMissions(sortedMissions)
      setFolders(foldersResponse.folders || [])
      setTotalActiveMissions(missionsResponse.totalActiveMissions || 0)
      setTotalCompletedMissions(missionsResponse.totalCompletedMissions || 0)
    } catch (err) {
      console.error('[useMissions] Failed to fetch missions:', err)
      setError('Failed to load missions')
      setMissions([])
      setFolders([])
    } finally {
      setLoading(false)
    }
  }, [isAuthenticated])
  
  // Standalone missions (not in any folder)
  const standaloneMissions = useMemo(() => {
    return missions.filter(m => !m.promotion?.folder_id)
  }, [missions])
  
  // Get missions for a specific folder
  const getFolderMissions = useCallback(async (folderId: string): Promise<FolderMissionProgressResponseDto | null> => {
    try {
      const response = await MissionsApi.getFolderMissionProgress(folderId)
      console.log('[useMissions] Folder missions:', response)
      return response
    } catch (err) {
      console.error('[useMissions] Failed to fetch folder missions:', err)
      return null
    }
  }, [])
  
  // Initial fetch
  useEffect(() => {
    fetchData()
  }, [fetchData])
  
  return {
    missions,
    standaloneMissions,
    folders,
    totalActiveMissions,
    totalCompletedMissions,
    loading,
    error,
    refetch: fetchData,
    getFolderMissions,
  }
}
