"use client"

import { useState, useCallback, useEffect } from 'react'
import {
  TournamentsApi,
  TournamentStatus,
  TournamentResponseDto,
  JoinTournamentDto,
  LeaderboardResponse,
  EntryFeeEstimateResponse,
  TournamentRulesResponse,
} from 'corebridge'

export type TournamentTab = 'active' | 'coming' | 'finished'

interface UseTournamentsState {
  tournaments: Record<TournamentTab, TournamentResponseDto[]>
  loadedTabs: Set<TournamentTab>
  isLoading: boolean
  isLoadingMore: boolean
  error: string | null
  // Pagination for finished tournaments
  finishedPage: number
  finishedHasMore: boolean
  // Cached data
  leaderboards: Record<string, LeaderboardResponse>
  entryFees: Record<string, EntryFeeEstimateResponse>
  rules: Record<string, TournamentRulesResponse>
}

interface UseTournamentsReturn extends UseTournamentsState {
  activeTab: TournamentTab
  setActiveTab: (tab: TournamentTab) => void
  fetchTournaments: (tab: TournamentTab, forceRefresh?: boolean) => Promise<void>
  loadMoreFinished: () => Promise<void>
  joinTournament: (id: string, joinData?: JoinTournamentDto) => Promise<boolean>
  leaveTournament: (id: string) => Promise<boolean>
  getLeaderboard: (id: string, forceRefresh?: boolean) => Promise<LeaderboardResponse | null>
  getEntryFee: (id: string) => Promise<EntryFeeEstimateResponse | null>
  getRules: (id: string) => Promise<TournamentRulesResponse | null>
  invalidateCache: () => void
  // Computed stats
  stats: {
    activeTournaments: number
    totalPlayers: number
    totalPrizePoolGC: number
    totalPrizePoolSC: number
    userBestRank: number | null
  }
}

const STATUS_MAP: Record<TournamentTab, TournamentStatus> = {
  active: TournamentStatus.ACTIVE,
  coming: TournamentStatus.SCHEDULED,
  finished: TournamentStatus.COMPLETED,
}

export function useTournaments(): UseTournamentsReturn {
  const [activeTab, setActiveTab] = useState<TournamentTab>('active')
  const [state, setState] = useState<UseTournamentsState>({
    tournaments: {
      active: [],
      coming: [],
      finished: [],
    },
    loadedTabs: new Set(),
    isLoading: false,
    isLoadingMore: false,
    error: null,
    finishedPage: 1,
    finishedHasMore: true,
    leaderboards: {},
    entryFees: {},
    rules: {},
  })

  // Fetch tournaments for a specific tab
  const fetchTournaments = useCallback(async (tab: TournamentTab, forceRefresh = false) => {
    // Skip if already loaded (unless forcing refresh)
    if (!forceRefresh && state.loadedTabs.has(tab)) {
      return
    }

    setState(prev => ({ ...prev, isLoading: true, error: null }))

    try {
      console.log(`[useTournaments] Fetching ${tab} tournaments...`)

      const response = await TournamentsApi.getAvailableTournaments({
        status: STATUS_MAP[tab],
        page: 1,
        limit: tab === 'finished' ? 10 : 50,
        includeLeaderboard: tab !== 'coming',
        leaderboardSize: tab === 'finished' ? 10 : 3,
        includePrizes: true,
        includeGames: true,
      })

      console.log(`[useTournaments] Received ${response.data.length} ${tab} tournaments`)

      setState(prev => ({
        ...prev,
        tournaments: {
          ...prev.tournaments,
          [tab]: response.data,
        },
        loadedTabs: new Set(prev.loadedTabs).add(tab),
        isLoading: false,
        finishedPage: tab === 'finished' ? 1 : prev.finishedPage,
        finishedHasMore: tab === 'finished' ? response.pagination.hasNext : prev.finishedHasMore,
      }))
    } catch (error: any) {
      console.error(`[useTournaments] Error fetching ${tab} tournaments:`, error)
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: error.message || 'Failed to load tournaments',
      }))
    }
  }, [state.loadedTabs])

  // Load more finished tournaments (pagination)
  const loadMoreFinished = useCallback(async () => {
    if (state.isLoadingMore || !state.finishedHasMore) return

    setState(prev => ({ ...prev, isLoadingMore: true }))

    try {
      const nextPage = state.finishedPage + 1
      const response = await TournamentsApi.getAvailableTournaments({
        status: TournamentStatus.COMPLETED,
        page: nextPage,
        limit: 10,
        includeLeaderboard: true,
        leaderboardSize: 10,
        includePrizes: true,
      })

      setState(prev => ({
        ...prev,
        tournaments: {
          ...prev.tournaments,
          finished: [...prev.tournaments.finished, ...response.data],
        },
        finishedPage: nextPage,
        finishedHasMore: response.pagination.hasNext,
        isLoadingMore: false,
      }))
    } catch (error: any) {
      console.error('[useTournaments] Error loading more finished:', error)
      setState(prev => ({ ...prev, isLoadingMore: false }))
    }
  }, [state.isLoadingMore, state.finishedHasMore, state.finishedPage])

  // Join a tournament
  const joinTournament = useCallback(async (id: string, joinData?: JoinTournamentDto): Promise<boolean> => {
    try {
      console.log(`[useTournaments] Joining tournament ${id}...`)
      await TournamentsApi.joinTournament(id, joinData || {})
      console.log('[useTournaments] Successfully joined tournament')
      
      // Invalidate cache and refetch current tab
      setState(prev => ({
        ...prev,
        loadedTabs: new Set(),
        tournaments: { active: [], coming: [], finished: [] },
      }))
      
      return true
    } catch (error: any) {
      console.error('[useTournaments] Error joining tournament:', error)
      throw error
    }
  }, [])

  // Leave a tournament
  const leaveTournament = useCallback(async (id: string): Promise<boolean> => {
    try {
      console.log(`[useTournaments] Leaving tournament ${id}...`)
      await TournamentsApi.leaveTournament(id)
      console.log('[useTournaments] Successfully left tournament')
      
      // Invalidate cache and refetch
      setState(prev => ({
        ...prev,
        loadedTabs: new Set(),
        tournaments: { active: [], coming: [], finished: [] },
      }))
      
      return true
    } catch (error: any) {
      console.error('[useTournaments] Error leaving tournament:', error)
      throw error
    }
  }, [])

  // Get leaderboard for a tournament
  const getLeaderboard = useCallback(async (id: string, forceRefresh = false): Promise<LeaderboardResponse | null> => {
    // Return cached if available
    if (!forceRefresh && state.leaderboards[id]) {
      return state.leaderboards[id]
    }

    try {
      const leaderboard = await TournamentsApi.getTournamentLeaderboard(id, {
        limit: 50,
      })
      
      setState(prev => ({
        ...prev,
        leaderboards: {
          ...prev.leaderboards,
          [id]: leaderboard,
        },
      }))
      
      return leaderboard
    } catch (error) {
      console.error('[useTournaments] Error fetching leaderboard:', error)
      return null
    }
  }, [state.leaderboards])

  // Get entry fee estimate
  const getEntryFee = useCallback(async (id: string): Promise<EntryFeeEstimateResponse | null> => {
    // Return cached if available
    if (state.entryFees[id]) {
      return state.entryFees[id]
    }

    try {
      const entryFee = await TournamentsApi.getEntryFeeEstimate(id)
      
      setState(prev => ({
        ...prev,
        entryFees: {
          ...prev.entryFees,
          [id]: entryFee,
        },
      }))
      
      return entryFee
    } catch (error) {
      console.error('[useTournaments] Error fetching entry fee:', error)
      return null
    }
  }, [state.entryFees])

  // Get tournament rules
  const getRules = useCallback(async (id: string): Promise<TournamentRulesResponse | null> => {
    // Return cached if available
    if (state.rules[id]) {
      return state.rules[id]
    }

    try {
      const rules = await TournamentsApi.getTournamentRules(id, 'html')
      
      setState(prev => ({
        ...prev,
        rules: {
          ...prev.rules,
          [id]: rules,
        },
      }))
      
      return rules
    } catch (error) {
      console.error('[useTournaments] Error fetching rules:', error)
      return null
    }
  }, [state.rules])

  // Invalidate all caches
  const invalidateCache = useCallback(() => {
    setState(prev => ({
      ...prev,
      loadedTabs: new Set(),
      tournaments: { active: [], coming: [], finished: [] },
      leaderboards: {},
      entryFees: {},
      rules: {},
      finishedPage: 1,
      finishedHasMore: true,
    }))
  }, [])

  // Auto-fetch when tab changes
  useEffect(() => {
    fetchTournaments(activeTab)
  }, [activeTab, fetchTournaments])

  // Compute stats from loaded tournaments
  const stats = {
    activeTournaments: state.tournaments.active.length,
    totalPlayers: state.tournaments.active.reduce((sum, t) => sum + (t.currentParticipants || 0), 0),
    totalPrizePoolGC: state.tournaments.active.reduce((sum, t) => {
      return sum + (t.prizePoolSummary?.totalGoldCoins || 0)
    }, 0),
    totalPrizePoolSC: state.tournaments.active.reduce((sum, t) => {
      return sum + (t.prizePoolSummary?.totalSweepCoins || 0)
    }, 0),
    userBestRank: state.tournaments.active.reduce((best: number | null, t) => {
      if (t.userRank && (best === null || t.userRank < best)) {
        return t.userRank
      }
      return best
    }, null),
  }

  return {
    ...state,
    activeTab,
    setActiveTab,
    fetchTournaments,
    loadMoreFinished,
    joinTournament,
    leaveTournament,
    getLeaderboard,
    getEntryFee,
    getRules,
    invalidateCache,
    stats,
  }
}

export default useTournaments
