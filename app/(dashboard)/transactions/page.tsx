"use client"

import { useState, useEffect, useMemo } from "react"
import Link from "next/link"
import { PageHeader } from "@/app/(shared)/components/PageHeader"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { 
  ArrowDownLeft, 
  ArrowUpRight, 
  Calendar, 
  ShoppingCart, 
  TicketCheck, 
  Copy, 
  Coins, 
  Banknote,
  Loader2,
  Trophy,
  TrendingUp,
  Gift,
  X
} from "lucide-react"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { useAuth } from "@/lib/auth-context"
import { LoginRequiredScreen } from "@/components/login-required-screen"
import { LoadingScreen } from "@/components/loading-screen"
import { useTransactions } from "@/hooks/use-transactions"
import { TransactionResponseDto } from "corebridge"
import { toast } from "sonner"

// Status badge component
function StatusBadge({ status }: { status: string }) {
  const getStatusStyle = (s: string) => {
    const normalized = s.toLowerCase()
    switch (normalized) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
      case 'cancelled':
      case 'failed':
        return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
      case 'completed':
      case 'success':
        return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400'
    }
  }

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium capitalize ${getStatusStyle(status)}`}>
      {status}
    </span>
  )
}

// Currency icon component
function CurrencyIcon({ currency, className = "h-4 w-4" }: { currency: string; className?: string }) {
  const currLower = currency.toLowerCase()
  if (currLower.includes('gc') || currLower === 'gold') {
    return <Coins className={`${className} text-yellow-500`} />
  }
  if (currLower.includes('fc') || currLower.includes('sc') || currLower === 'sweep') {
    return <Banknote className={`${className} text-green-500`} />
  }
  return <Coins className={`${className} text-gray-500`} />
}

// Transaction details modal
function TransactionDetailsModal({
  transaction,
  isOpen,
  onClose,
  typeName,
  currencyData
}: {
  transaction: TransactionResponseDto
  isOpen: boolean
  onClose: () => void
  typeName: string
  currencyData: { name: string; displayName: string }
}) {
  const isCredit = (transaction.value || 0) > 0

  const formatDate = (date: Date | string | undefined) => {
    if (!date) return 'N/A'
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    }).format(new Date(date))
  }

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text)
    toast.success(`${label} copied to clipboard`)
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">Transaction Details</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Amount Display */}
          <div className={`text-center p-6 rounded-xl ${isCredit ? 'bg-green-500/10' : 'bg-orange-500/10'}`}>
            <div className="flex items-center justify-center gap-2 mb-2">
              <CurrencyIcon currency={currencyData.name} className="h-8 w-8" />
            </div>
            <p className={`text-3xl font-bold ${isCredit ? 'text-green-600' : 'text-orange-600'}`}>
              {isCredit ? '+' : ''}{(transaction.value || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
            <p className="text-sm text-muted-foreground mt-1">{currencyData.displayName}</p>
          </div>

          {/* Details */}
          <div className="space-y-3">
            <div className="flex justify-between items-center py-2 border-b border-border/50">
              <span className="text-sm text-muted-foreground">Type</span>
              <span className="font-medium">{typeName}</span>
            </div>

            <div className="flex justify-between items-center py-2 border-b border-border/50">
              <span className="text-sm text-muted-foreground">Date</span>
              <span className="font-medium">{formatDate(transaction.created_at)}</span>
            </div>

            {transaction.status && (
              <div className="flex justify-between items-center py-2 border-b border-border/50">
                <span className="text-sm text-muted-foreground">Status</span>
                <StatusBadge status={transaction.status} />
              </div>
            )}

            {transaction.rolledback && (
              <div className="flex justify-between items-center py-2 border-b border-border/50">
                <span className="text-sm text-muted-foreground">Rolled Back</span>
                <span className="font-medium text-red-500">Yes</span>
              </div>
            )}

            {transaction.round && (
              <div className="flex justify-between items-center py-2 border-b border-border/50">
                <span className="text-sm text-muted-foreground">Round</span>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm">{transaction.round.slice(0, 8)}...</span>
                  <button 
                    onClick={() => copyToClipboard(transaction.round!, 'Round ID')}
                    className="p-1 hover:bg-muted rounded"
                  >
                    <Copy className="h-3 w-3" />
                  </button>
                </div>
              </div>
            )}

            {transaction.gameSessionId && (
              <div className="flex justify-between items-center py-2 border-b border-border/50">
                <span className="text-sm text-muted-foreground">Game Session</span>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm">{transaction.gameSessionId.slice(0, 8)}...</span>
                  <button 
                    onClick={() => copyToClipboard(transaction.gameSessionId!, 'Game Session ID')}
                    className="p-1 hover:bg-muted rounded"
                  >
                    <Copy className="h-3 w-3" />
                  </button>
                </div>
              </div>
            )}

            {transaction.userReward && (
              <>
                <div className="flex justify-between items-center py-2 border-b border-border/50">
                  <span className="text-sm text-muted-foreground">Reward Source</span>
                  <span className="font-medium">{transaction.userReward.sourceType}</span>
                </div>
                {transaction.userReward.sourceName && (
                  <div className="flex justify-between items-center py-2 border-b border-border/50">
                    <span className="text-sm text-muted-foreground">Reward Name</span>
                    <span className="font-medium">{transaction.userReward.sourceName}</span>
                  </div>
                )}
              </>
            )}

            {transaction.publicNotes && (
              <div className="py-2 border-b border-border/50">
                <span className="text-sm text-muted-foreground block mb-1">Notes</span>
                <span className="text-sm">{transaction.publicNotes}</span>
              </div>
            )}

            {/* Transaction ID */}
            <div className="pt-2">
              <p className="text-xs text-muted-foreground mb-1">Transaction ID</p>
              <div className="flex items-center gap-2">
                <p className="font-mono text-xs bg-muted p-2 rounded flex-1 truncate">{transaction.id}</p>
                <button 
                  onClick={() => copyToClipboard(transaction.id, 'Transaction ID')}
                  className="p-2 hover:bg-muted rounded"
                >
                  <Copy className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default function TransactionsPage() {
  const { isAuthenticated, isLoading: authLoading } = useAuth()
  
  const {
    transactions,
    transactionTypes,
    currencies,
    loading,
    error,
    filtersLoading,
    hasMore,
    totalTransactions,
    getTransactionDisplayName,
    getCurrencyData,
    getCurrencyName,
    loadMore,
    refetch,
    stats,
    filters,
    setFilters,
    clearFilters
  } = useTransactions()

  // Local UI state
  const [activeTab, setActiveTab] = useState("all")
  const [filterBy, setFilterBy] = useState("30days")
  const [selectedType, setSelectedType] = useState("all")
  const [selectedCurrency, setSelectedCurrency] = useState("all")
  const [selectedTransaction, setSelectedTransaction] = useState<TransactionResponseDto | null>(null)

  // Apply date filter based on selection
  useEffect(() => {
    const now = new Date()
    let startDate: string | undefined

    switch (filterBy) {
      case '7days':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString()
        break
      case '15days':
        startDate = new Date(now.getTime() - 15 * 24 * 60 * 60 * 1000).toISOString()
        break
      case '30days':
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString()
        break
      default:
        startDate = undefined
    }

    setFilters({
      ...filters,
      startDate,
      type: selectedType === 'all' ? undefined : selectedType,
      currency: selectedCurrency === 'all' ? undefined : selectedCurrency
    })
  }, [filterBy, selectedType, selectedCurrency])

  // Filter transactions by tab
  const filteredTransactions = useMemo(() => {
    return transactions.filter(tx => {
      const typeName = getTransactionDisplayName(tx).toLowerCase()
      if (activeTab === 'purchases') {
        return typeName.includes('purchase') || typeName.includes('buy')
      }
      if (activeTab === 'redemptions') {
        return typeName.includes('redemption') || typeName.includes('redeem')
      }
      return true
    })
  }, [transactions, activeTab, getTransactionDisplayName])

  // Calculate totals
  const totals = useMemo(() => {
    let gc = 0
    let sc = 0

    transactions.forEach(tx => {
      const value = tx.value || 0
      const currencyData = getCurrencyData(tx.currency)
      const currName = currencyData.name.toLowerCase()

      if (currName.includes('gc') || currName === 'gold') {
        gc += value
      } else if (currName.includes('fc') || currName.includes('sc')) {
        sc += value
      }
    })

    return { gc, sc }
  }, [transactions, getCurrencyData])

  const formatDate = (dateString: string | Date | undefined) => {
    if (!dateString) return 'N/A'
    const date = new Date(dateString)
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    }).format(date)
  }

  // Show loading state while checking authentication
  if (authLoading) {
    return <LoadingScreen />
  }

  // Show login screen if not authenticated
  if (!isAuthenticated) {
    return (
      <LoginRequiredScreen 
        title="Please Login or Register!"
        description="You are currently logged out! To view your transaction history - please login or sign up to Cool Casino.com!"
      />
    )
  }

  return (
    <div className="container mx-auto px-0 md:px-4 max-w-5xl">
      {/* Breadcrumbs */}
      <PageHeader 
        title="" 
        description=""
        breadcrumbs={[{ label: "Transaction History" }]}
      />

      <div className="max-w-5xl mx-auto mt-6 space-y-6">
        {/* Header with Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold font-display tracking-tight">Transaction History</h1>
          <div className="flex gap-2 sm:gap-3">
            <Link href="/store" className="flex-1 sm:flex-none">
              <Button size="sm" className="w-full sm:size-default md:size-lg font-bold bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 cursor-pointer">
                <ShoppingCart className="h-4 w-4 sm:h-5 sm:w-5 md:h-6 md:w-6 mr-1 sm:mr-2" />
                Purchase
              </Button>
            </Link>
            <Link href="/redeem" className="flex-1 sm:flex-none">
              <Button size="sm" className="w-full sm:size-default md:size-lg font-bold cursor-pointer">
                <TicketCheck className="h-4 w-4 sm:h-5 sm:w-5 md:h-6 md:w-6 mr-1 sm:mr-2" />
                Redeem
              </Button>
            </Link>
          </div>
        </div>

        {/* Stats Cards */}
        {!loading && transactions.length > 0 && (
          <div className="grid grid-cols-3 gap-3 md:gap-4">
            <Card className="p-3 md:p-4 text-center">
              <div className="flex items-center justify-center mb-2">
                <Trophy className="h-5 w-5 text-green-500" />
              </div>
              <p className="text-xs text-muted-foreground">Largest Win</p>
              <p className="text-lg md:text-xl font-bold text-green-600">
                {stats.largestWin.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
            </Card>
            <Card className="p-3 md:p-4 text-center">
              <div className="flex items-center justify-center mb-2">
                <TrendingUp className="h-5 w-5 text-blue-500" />
              </div>
              <p className="text-xs text-muted-foreground">Game Wins</p>
              <p className="text-lg md:text-xl font-bold text-blue-600">{stats.gameWins}</p>
            </Card>
            <Card className="p-3 md:p-4 text-center">
              <div className="flex items-center justify-center mb-2">
                <Gift className="h-5 w-5 text-yellow-500" />
              </div>
              <p className="text-xs text-muted-foreground">Special Rewards</p>
              <p className="text-lg md:text-xl font-bold text-yellow-600">{stats.specialRewards}</p>
            </Card>
          </div>
        )}

        {/* Balance Card */}
        <Card className="p-3 md:p-4 shadow-xs shadow-none">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-8">
            <div className="flex items-center gap-3">
              <Coins className="h-8 w-8 sm:h-10 sm:w-10 text-yellow-500 shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wide">Gold Coins</p>
                <p className="text-xl sm:text-2xl font-bold font-display text-foreground/70 tracking-tight">
                  {totals.gc.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-3 sm:border-l border-border sm:pl-8">
              <Banknote className="h-8 w-8 sm:h-10 sm:w-10 text-green-500 shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wide">Sweeps Coins</p>
                <p className="text-xl sm:text-2xl font-bold font-display text-green-600 tracking-tight">
                  {totals.sc.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
              </div>
            </div>
          </div>
        </Card>

        {/* Transactions List */}
        <Card className="p-1 md:p-4 shadow-xs shadow-none">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
              <TabsList className="w-full sm:w-auto bg-muted/50 backdrop-blur-sm border border-border/50 p-1.5 rounded-full">
                <TabsTrigger 
                  value="all" 
                  className="flex-1 sm:flex-none font-semibold px-4 py-2.5 sm:px-6 sm:py-3 text-sm sm:text-base rounded-full data-[state=active]:bg-primary/20 data-[state=active]:text-foreground data-[state=active]:shadow-[0_0_12px_rgba(254,19,156,0.2)] data-[state=active]:border data-[state=active]:border-primary/30 data-[state=active]:ring-1 data-[state=active]:ring-primary/15 data-[state=inactive]:text-foreground/70"
                >
                  All
                </TabsTrigger>
                <TabsTrigger 
                  value="purchases" 
                  className="flex-1 sm:flex-none font-semibold px-4 py-2.5 sm:px-6 sm:py-3 text-sm sm:text-base rounded-full data-[state=active]:bg-primary/20 data-[state=active]:text-foreground data-[state=active]:shadow-[0_0_12px_rgba(254,19,156,0.2)] data-[state=active]:border data-[state=active]:border-primary/30 data-[state=active]:ring-1 data-[state=active]:ring-primary/15 data-[state=inactive]:text-foreground/70"
                >
                  Purchases
                </TabsTrigger>
                <TabsTrigger 
                  value="redemptions" 
                  className="flex-1 sm:flex-none font-semibold px-4 py-2.5 sm:px-6 sm:py-3 text-sm sm:text-base rounded-full data-[state=active]:bg-primary/20 data-[state=active]:text-foreground data-[state=active]:shadow-[0_0_12px_rgba(254,19,156,0.2)] data-[state=active]:border data-[state=active]:border-primary/30 data-[state=active]:ring-1 data-[state=active]:ring-primary/15 data-[state=inactive]:text-foreground/70"
                >
                  Redemptions
                </TabsTrigger>
              </TabsList>

              {/* Filter Dropdowns */}
              <div className="flex gap-2">
                <Select value={filterBy} onValueChange={setFilterBy}>
                  <SelectTrigger className="w-full sm:w-[140px]">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <SelectValue placeholder="Filter by" />
                    </div>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="30days">Last 30 days</SelectItem>
                    <SelectItem value="15days">Last 15 days</SelectItem>
                    <SelectItem value="7days">Last 7 days</SelectItem>
                    <SelectItem value="all">All time</SelectItem>
                  </SelectContent>
                </Select>

                {transactionTypes.length > 0 && (
                  <Select value={selectedType} onValueChange={setSelectedType}>
                    <SelectTrigger className="w-full sm:w-[140px]">
                      <SelectValue placeholder="Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All types</SelectItem>
                      {transactionTypes.map(t => (
                        <SelectItem key={t.id} value={t.id}>
                          {t.friendly_name || t.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </div>
            </div>

            <TabsContent value={activeTab}>
              {loading ? (
                <div className="py-12 flex flex-col items-center justify-center">
                  <Loader2 className="h-8 w-8 animate-spin text-primary mb-4" />
                  <p className="text-muted-foreground">Loading transactions...</p>
                </div>
              ) : error ? (
                <div className="py-12 text-center">
                  <p className="text-red-500 mb-4">{error}</p>
                  <Button onClick={refetch} variant="outline">Try Again</Button>
                </div>
              ) : filteredTransactions.length === 0 ? (
                <div className="py-12 text-center">
                  <p className="text-muted-foreground">No {activeTab === 'all' ? 'transactions' : activeTab} found</p>
                </div>
              ) : (
                <>
                  <p className="text-sm text-muted-foreground mb-4">
                    Showing {filteredTransactions.length} of {totalTransactions} transactions
                  </p>

                  <Accordion type="single" collapsible className="w-full">
                    {filteredTransactions.map((transaction) => {
                      const typeName = getTransactionDisplayName(transaction)
                      const currencyData = getCurrencyData(transaction.currency)
                      const isCredit = (transaction.value || 0) > 0

                      return (
                        <AccordionItem key={transaction.id} value={transaction.id}>
                          <AccordionTrigger className="hover:no-underline hover:bg-muted/40 data-[state=open]:bg-muted/40 data-[state=open]:border-b border-border/50 cursor-pointer rounded-none px-1 md:px-4 py-3 sm:py-4">
                            <div className="flex items-center justify-between w-full pr-2 sm:pr-4 gap-2">
                              <div className="flex items-center gap-2 sm:gap-4 min-w-0">
                                <div
                                  className={`flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-full shrink-0 ${
                                    isCredit ? "bg-green-600/10 dark:bg-green-900/15" : "bg-orange-500/10 dark:bg-orange-900/15"
                                  }`}
                                >
                                  {isCredit ? (
                                    <ArrowDownLeft className="h-4 w-4 sm:h-5 sm:w-5 text-green-600" />
                                  ) : (
                                    <ArrowUpRight className="h-4 w-4 sm:h-5 sm:w-5 text-orange-500" />
                                  )}
                                </div>
                                <div className="text-left min-w-0">
                                  <p className="font-semibold text-foreground text-sm sm:text-base truncate">{typeName}</p>
                                  <p className="text-xs sm:text-sm text-muted-foreground truncate">{formatDate(transaction.created_at)}</p>
                                </div>
                              </div>

                              <div className="text-right shrink-0">
                                <div className="flex items-center gap-1.5">
                                  <CurrencyIcon currency={currencyData.name} />
                                  <span
                                    className={`font-semibold text-sm ${
                                      isCredit ? "text-green-600" : "text-orange-500"
                                    }`}
                                  >
                                    {isCredit ? "+" : ""}
                                    {(transaction.value || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                  </span>
                                </div>
                                {transaction.status && (
                                  <div className="mt-1">
                                    <StatusBadge status={transaction.status} />
                                  </div>
                                )}
                              </div>
                            </div>
                          </AccordionTrigger>
                          <AccordionContent>
                            <div className="px-0 pb-4">
                              <div className="bg-muted/50 rounded-none rounded-b-xl p-2 md:p-4">
                                <div className="space-y-3">
                                  <div className="flex justify-between items-center">
                                    <span className="text-sm text-muted-foreground">Currency:</span>
                                    <span className="font-semibold">{currencyData.displayName}</span>
                                  </div>
                                  {transaction.status && (
                                    <div className="flex justify-between items-center">
                                      <span className="text-sm text-muted-foreground">Status:</span>
                                      <StatusBadge status={transaction.status} />
                                    </div>
                                  )}
                                  {transaction.round && (
                                    <div className="flex justify-between items-center">
                                      <span className="text-sm text-muted-foreground">Round:</span>
                                      <span className="font-mono text-sm">{transaction.round.slice(0, 12)}...</span>
                                    </div>
                                  )}
                                </div>
                                
                                <div className="border-t border-border pt-4 mt-4">
                                  <div className="flex items-center justify-between">
                                    <div>
                                      <p className="text-xs text-muted-foreground mb-1">Transaction ID</p>
                                      <p className="text-sm font-mono">{transaction.id.slice(0, 8)}...{transaction.id.slice(-6)}</p>
                                    </div>
                                    <div className="flex gap-2">
                                      <Tooltip>
                                        <TooltipTrigger asChild>
                                          <button 
                                            onClick={() => {
                                              navigator.clipboard.writeText(transaction.id)
                                              toast.success('Transaction ID copied')
                                            }}
                                            className="p-2 bg-background border border-border hover:bg-accent rounded-lg transition-colors"
                                          >
                                            <Copy className="w-4 h-4" />
                                          </button>
                                        </TooltipTrigger>
                                        <TooltipContent>
                                          Copy Transaction ID
                                        </TooltipContent>
                                      </Tooltip>
                                      <Button 
                                        size="sm" 
                                        variant="outline"
                                        onClick={() => setSelectedTransaction(transaction)}
                                      >
                                        View Details
                                      </Button>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </AccordionContent>
                        </AccordionItem>
                      )
                    })}
                  </Accordion>

                  {/* Load More */}
                  {hasMore && (
                    <div className="mt-6 text-center">
                      <Button 
                        onClick={loadMore} 
                        variant="outline"
                        disabled={filtersLoading}
                      >
                        {filtersLoading ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin mr-2" />
                            Loading...
                          </>
                        ) : (
                          'Load More'
                        )}
                      </Button>
                    </div>
                  )}
                </>
              )}
            </TabsContent>
          </Tabs>
        </Card>
      </div>

      {/* Transaction Details Modal */}
      {selectedTransaction && (
        <TransactionDetailsModal
          transaction={selectedTransaction}
          isOpen={!!selectedTransaction}
          onClose={() => setSelectedTransaction(null)}
          typeName={getTransactionDisplayName(selectedTransaction)}
          currencyData={getCurrencyData(selectedTransaction.currency)}
        />
      )}
    </div>
  )
}
