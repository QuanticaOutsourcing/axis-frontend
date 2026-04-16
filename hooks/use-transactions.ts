"use client"

import { useState, useEffect, useCallback, useMemo } from "react"
import {
  TransactionsApi,
  TransactionTypesApi,
  CurrenciesApi,
  TransactionResponseDto,
  TransactionFilterDto,
  TransactionTypeResponseDto,
  CurrencyDetailsResponseDto
} from "corebridge"

export interface TransactionFilters {
  type?: string
  startDate?: string
  endDate?: string
  status?: string
  currency?: string
}

export interface TransactionStats {
  largestWin: number
  largestWinCurrency: string
  gameWins: number
  specialRewards: number
  totalCredits: number
  totalDebits: number
}

export interface UseTransactionsReturn {
  // Data
  transactions: TransactionResponseDto[]
  typeNameMap: Record<string, string>
  currencyNameMap: Record<string, string>
  currencyDataMap: Record<string, { name: string; displayName: string }>
  transactionTypes: TransactionTypeResponseDto[]
  currencies: CurrencyDetailsResponseDto[]

  // States
  loading: boolean
  error: string | null
  filtersLoading: boolean

  // Pagination
  currentPage: number
  totalPages: number
  hasMore: boolean
  totalTransactions: number

  // Filters
  filters: TransactionFilters
  setFilters: (filters: TransactionFilters) => void
  clearFilters: () => void

  // Helpers
  getTypeName: (typeId: string | undefined) => string
  getTransactionDisplayName: (transaction: TransactionResponseDto) => string
  getCurrencyName: (currencyId: string | undefined) => string
  getCurrencyData: (currencyId: string | undefined) => { name: string; displayName: string }
  loadMore: () => void
  refetch: () => void

  // Stats
  stats: TransactionStats
}

export function useTransactions(): UseTransactionsReturn {
  // State
  const [transactions, setTransactions] = useState<TransactionResponseDto[]>([])
  const [transactionTypes, setTransactionTypes] = useState<TransactionTypeResponseDto[]>([])
  const [currencies, setCurrencies] = useState<CurrencyDetailsResponseDto[]>([])
  const [typeNameMap, setTypeNameMap] = useState<Record<string, string>>({})
  const [currencyNameMap, setCurrencyNameMap] = useState<Record<string, string>>({})
  const [currencyDataMap, setCurrencyDataMap] = useState<Record<string, { name: string; displayName: string }>>({})

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [filtersLoading, setFiltersLoading] = useState(false)

  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [hasMore, setHasMore] = useState(false)
  const [totalTransactions, setTotalTransactions] = useState(0)

  const [filters, setFiltersState] = useState<TransactionFilters>({})

  // Calculate stats
  const stats = useMemo<TransactionStats>(() => {
    const result: TransactionStats = {
      largestWin: 0,
      largestWinCurrency: 'unknown',
      gameWins: 0,
      specialRewards: 0,
      totalCredits: 0,
      totalDebits: 0
    }

    transactions.forEach(tx => {
      const value = tx.value || 0
      const currency = tx.currency || 'unknown'
      const typeName = typeNameMap[tx.type || ''] || 'unknown'
      const typeLower = typeName.toLowerCase()

      // Skip deposits/withdrawals for stats
      if (typeLower.includes('deposit') || typeLower.includes('withdraw')) {
        return
      }

      if (value > 0) {
        result.totalCredits += value
        if (value > result.largestWin) {
          result.largestWin = value
          result.largestWinCurrency = currency
        }
        if (typeLower.includes('game') || typeLower.includes('win')) {
          result.gameWins++
        } else {
          result.specialRewards++
        }
      } else if (value < 0) {
        result.totalDebits += Math.abs(value)
      }
    })

    return result
  }, [transactions, typeNameMap])

  // Helpers
  const getTypeName = useCallback((typeId: string | undefined): string => {
    if (!typeId) return 'Unknown'
    return typeNameMap[typeId] || 'Unknown'
  }, [typeNameMap])

  const getTransactionDisplayName = useCallback((transaction: TransactionResponseDto): string => {
    const baseName = getTypeName(transaction.type)
    if (transaction.userReward?.sourceName) {
      return `${baseName} - ${transaction.userReward.sourceName}`
    }
    return baseName
  }, [getTypeName])

  const getCurrencyName = useCallback((currencyId: string | undefined): string => {
    if (!currencyId) return 'Unknown'
    return currencyNameMap[currencyId] || 'Unknown'
  }, [currencyNameMap])

  const getCurrencyData = useCallback((currencyId: string | undefined): { name: string; displayName: string } => {
    if (!currencyId) return { name: 'Unknown', displayName: 'Unknown' }
    return currencyDataMap[currencyId] || { name: 'Unknown', displayName: 'Unknown' }
  }, [currencyDataMap])

  // Fetch transaction types and currencies
  const fetchMetadata = useCallback(async () => {
    try {
      const [typesData, currenciesData] = await Promise.all([
        TransactionTypesApi.getTransactionTypes(),
        CurrenciesApi.findAll({ limit: 100 })
      ])

      setTransactionTypes(typesData)
      setCurrencies(currenciesData.data)

      // Build type map
      const typeMap: Record<string, string> = {}
      typesData.forEach(t => {
        if (t.id) {
          typeMap[t.id] = t.friendly_name || t.name || 'Unknown'
        }
      })
      setTypeNameMap(typeMap)

      // Build currency maps
      const currNameMap: Record<string, string> = {}
      const currDataMap: Record<string, { name: string; displayName: string }> = {}
      currenciesData.data.forEach(c => {
        if (c.id) {
          currNameMap[c.id] = c.display_name || c.name
          currDataMap[c.id] = { name: c.name, displayName: c.display_name }
        }
      })
      setCurrencyNameMap(currNameMap)
      setCurrencyDataMap(currDataMap)
    } catch (err) {
      console.error('[useTransactions] Failed to fetch metadata:', err)
    }
  }, [])

  // Fetch transactions
  const fetchTransactions = useCallback(async (
    page: number,
    currentFilters: TransactionFilters,
    append: boolean = false
  ) => {
    try {
      if (!append) {
        setFiltersLoading(true)
      }

      const apiFilters: TransactionFilterDto = {
        page,
        limit: 20,
        sortBy: 'created_at',
        order: 'desc',
        ...currentFilters
      }

      const response = await TransactionsApi.getMyTransactions(apiFilters)

      // Filter out zero-value transactions
      const filteredData = response.data.filter(tx => (tx.value || 0) !== 0)

      if (append) {
        setTransactions(prev => [...prev, ...filteredData])
      } else {
        setTransactions(filteredData)
      }

      setCurrentPage(response.page)
      setTotalPages(response.totalPages)
      setHasMore(response.hasNext)
      setTotalTransactions(response.total)
      setError(null)
    } catch (err) {
      console.error('[useTransactions] Failed to fetch transactions:', err)
      setError('Failed to load transactions')
    } finally {
      setLoading(false)
      setFiltersLoading(false)
    }
  }, [])

  // Load more
  const loadMore = useCallback(() => {
    if (hasMore && !filtersLoading) {
      fetchTransactions(currentPage + 1, filters, true)
    }
  }, [hasMore, currentPage, filters, filtersLoading, fetchTransactions])

  // Refetch
  const refetch = useCallback(() => {
    setCurrentPage(1)
    fetchTransactions(1, filters, false)
  }, [filters, fetchTransactions])

  // Set filters
  const setFilters = useCallback((newFilters: TransactionFilters) => {
    setFiltersState(newFilters)
    setCurrentPage(1)
    fetchTransactions(1, newFilters, false)
  }, [fetchTransactions])

  // Clear filters
  const clearFilters = useCallback(() => {
    setFiltersState({})
    setCurrentPage(1)
    fetchTransactions(1, {}, false)
  }, [fetchTransactions])

  // Initial load
  useEffect(() => {
    const init = async () => {
      setLoading(true)
      await fetchMetadata()
      await fetchTransactions(1, {}, false)
    }
    init()
  }, [fetchMetadata, fetchTransactions])

  return {
    transactions,
    typeNameMap,
    currencyNameMap,
    currencyDataMap,
    transactionTypes,
    currencies,
    loading,
    error,
    filtersLoading,
    currentPage,
    totalPages,
    hasMore,
    totalTransactions,
    filters,
    setFilters,
    clearFilters,
    getTypeName,
    getTransactionDisplayName,
    getCurrencyName,
    getCurrencyData,
    loadMore,
    refetch,
    stats
  }
}
