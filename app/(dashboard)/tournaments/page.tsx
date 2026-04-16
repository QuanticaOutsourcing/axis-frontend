"use client"

import { useEffect, useState, useCallback, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import { PageHeaderSimple } from "@/app/(shared)/components/PageHeaderSimple"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Skeleton } from "@/components/ui/skeleton"
import { Trophy, Users, Coins, Medal, Loader2 } from "lucide-react"
import { useAuth } from "@/lib/auth-context"
import { LoginRequiredScreen } from "@/components/login-required-screen"
import { LoadingScreen } from "@/components/loading-screen"
import { useTournaments, TournamentTab } from "@/hooks/useTournaments"
import { TournamentCard } from "@/components/tournaments/TournamentCard"
import { JoinTournamentDialog } from "@/components/tournaments/JoinTournamentDialog"
import { TournamentResponseDto, TournamentRulesResponse } from "corebridge"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

// Format large numbers
function formatNumber(num: number): string {
  if (num >= 1_000_000) {
    return (num / 1_000_000).toFixed(num % 1_000_000 === 0 ? 0 : 1) + 'M'
  }
  if (num >= 1_000) {
    return (num / 1_000).toFixed(num % 1_000 === 0 ? 0 : 1) + 'k'
  }
  return num.toLocaleString()
}

// Inner component that uses search params
function TournamentsContent() {
  const searchParams = useSearchParams()
  const highlightId = searchParams.get('highlight')
  
  const {
    tournaments,
    activeTab,
    setActiveTab,
    isLoading,
    error,
    stats,
    joinTournament,
    leaveTournament,
    getRules,
    fetchTournaments,
  } = useTournaments()
  
  // Join dialog state
  const [joinDialogOpen, setJoinDialogOpen] = useState(false)
  const [selectedTournament, setSelectedTournament] = useState<TournamentResponseDto | null>(null)
  const [joiningId, setJoiningId] = useState<string | null>(null)
  
  // Rules dialog state
  const [rulesDialogOpen, setRulesDialogOpen] = useState(false)
  const [rulesContent, setRulesContent] = useState<TournamentRulesResponse | null>(null)
  const [isLoadingRules, setIsLoadingRules] = useState(false)

  // Handle deep linking
  useEffect(() => {
    if (highlightId) {
      // Try to find the tournament in all tabs
      const allTournaments = [
        ...tournaments.active,
        ...tournaments.coming,
        ...tournaments.finished,
      ]
      
      const found = allTournaments.find(t => t.id === highlightId)
      if (found) {
        // Switch to the correct tab
        if (tournaments.active.find(t => t.id === highlightId)) {
          setActiveTab('active')
        } else if (tournaments.coming.find(t => t.id === highlightId)) {
          setActiveTab('coming')
        } else if (tournaments.finished.find(t => t.id === highlightId)) {
          setActiveTab('finished')
        }
        
        // Scroll to the tournament
        setTimeout(() => {
          document.getElementById(`tournament-${highlightId}`)?.scrollIntoView({
            behavior: 'smooth',
            block: 'center',
          })
        }, 500)
      }
    }
  }, [highlightId, tournaments, setActiveTab])

  // Handle join button click
  const handleJoinClick = useCallback((tournament: TournamentResponseDto) => {
    setSelectedTournament(tournament)
    setJoinDialogOpen(true)
  }, [])

  // Handle join confirmation
  const handleJoinConfirm = useCallback(async (id: string, joinData: any): Promise<boolean> => {
    setJoiningId(id)
    try {
      await joinTournament(id, joinData)
      // Refetch current tab
      await fetchTournaments(activeTab, true)
      return true
    } catch (error) {
      throw error
    } finally {
      setJoiningId(null)
    }
  }, [joinTournament, fetchTournaments, activeTab])

  // Handle leave button click
  const handleLeaveClick = useCallback(async (id: string) => {
    setJoiningId(id)
    try {
      await leaveTournament(id)
      await fetchTournaments(activeTab, true)
    } catch (error) {
      console.error('Error leaving tournament:', error)
    } finally {
      setJoiningId(null)
    }
  }, [leaveTournament, fetchTournaments, activeTab])

  // Handle view rules
  const handleViewRules = useCallback(async (id: string) => {
    setIsLoadingRules(true)
    setRulesDialogOpen(true)
    
    try {
      const rules = await getRules(id)
      setRulesContent(rules)
    } catch (error) {
      console.error('Error fetching rules:', error)
    } finally {
      setIsLoadingRules(false)
    }
  }, [getRules])

  // Get current tournaments based on tab
  const currentTournaments = tournaments[activeTab]

  // Tab counts
  const tabCounts = {
    active: tournaments.active.length,
    coming: tournaments.coming.length,
    finished: tournaments.finished.length,
  }

  return (
    <div className="container mx-auto px-4 py-8 pt-0">
      <PageHeaderSimple title="Tournaments" />

      <div className="max-w-6xl mx-auto space-y-8 mt-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="text-center">
            <CardContent className="pt-6">
              <Trophy className="h-8 w-8 mx-auto text-yellow-500 mb-2" />
              <div className="text-2xl font-bold">{stats.activeTournaments}</div>
              <div className="text-sm text-muted-foreground">Active Tournaments</div>
            </CardContent>
          </Card>
          <Card className="text-center">
            <CardContent className="pt-6">
              <Users className="h-8 w-8 mx-auto text-blue-500 mb-2" />
              <div className="text-2xl font-bold">{formatNumber(stats.totalPlayers)}</div>
              <div className="text-sm text-muted-foreground">Total Players</div>
            </CardContent>
          </Card>
          <Card className="text-center">
            <CardContent className="pt-6">
              <Coins className="h-8 w-8 mx-auto text-green-500 mb-2" />
              <div className="text-2xl font-bold">
                {stats.totalPrizePoolGC > 0 && `${formatNumber(stats.totalPrizePoolGC)} GC`}
                {stats.totalPrizePoolGC > 0 && stats.totalPrizePoolSC > 0 && ' + '}
                {stats.totalPrizePoolSC > 0 && `${formatNumber(stats.totalPrizePoolSC)} SC`}
                {stats.totalPrizePoolGC === 0 && stats.totalPrizePoolSC === 0 && '0'}
              </div>
              <div className="text-sm text-muted-foreground">Total Prizes</div>
            </CardContent>
          </Card>
          <Card className="text-center">
            <CardContent className="pt-6">
              <Medal className="h-8 w-8 mx-auto text-orange-500 mb-2" />
              <div className="text-2xl font-bold">
                {stats.userBestRank ? `#${stats.userBestRank}` : '-'}
              </div>
              <div className="text-sm text-muted-foreground">Your Best Rank</div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as TournamentTab)}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="active" className="relative">
              Active
              {tabCounts.active > 0 && (
                <span className="ml-1.5 text-xs bg-primary/20 px-1.5 py-0.5 rounded-full">
                  {tabCounts.active}
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger value="coming">
              Coming Soon
              {tabCounts.coming > 0 && (
                <span className="ml-1.5 text-xs bg-primary/20 px-1.5 py-0.5 rounded-full">
                  {tabCounts.coming}
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger value="finished">
              Finished
              {tabCounts.finished > 0 && (
                <span className="ml-1.5 text-xs bg-primary/20 px-1.5 py-0.5 rounded-full">
                  {tabCounts.finished}
                </span>
              )}
            </TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab} className="mt-6">
            {/* Loading State */}
            {isLoading && (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <Card key={i}>
                    <CardContent className="p-6">
                      <div className="space-y-4">
                        <Skeleton className="h-32 w-full" />
                        <Skeleton className="h-6 w-3/4" />
                        <Skeleton className="h-4 w-1/2" />
                        <div className="flex gap-2">
                          <Skeleton className="h-10 flex-1" />
                          <Skeleton className="h-10 w-10" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            {/* Error State */}
            {error && !isLoading && (
              <Card>
                <CardContent className="p-8 text-center">
                  <p className="text-destructive mb-4">{error}</p>
                  <Button onClick={() => fetchTournaments(activeTab, true)}>
                    Try Again
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Empty State */}
            {!isLoading && !error && currentTournaments.length === 0 && (
              <Card>
                <CardContent className="p-8 text-center">
                  <Trophy className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">
                    {activeTab === 'active' && 'No Active Tournaments'}
                    {activeTab === 'coming' && 'No Upcoming Tournaments'}
                    {activeTab === 'finished' && 'No Finished Tournaments'}
                  </h3>
                  <p className="text-muted-foreground">
                    {activeTab === 'active' && 'Check back soon for new tournaments!'}
                    {activeTab === 'coming' && 'New tournaments will be announced soon.'}
                    {activeTab === 'finished' && 'Completed tournaments will appear here.'}
                  </p>
                </CardContent>
              </Card>
            )}

            {/* Tournament List */}
            {!isLoading && !error && currentTournaments.length > 0 && (
              <div className="space-y-6">
                {currentTournaments.map((tournament) => (
                  <TournamentCard
                    key={tournament.id}
                    tournament={tournament}
                    onJoin={() => handleJoinClick(tournament)}
                    onLeave={() => handleLeaveClick(tournament.id)}
                    onViewRules={() => handleViewRules(tournament.id)}
                    isJoining={joiningId === tournament.id}
                    isHighlighted={highlightId === tournament.id}
                  />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>

      {/* Join Tournament Dialog */}
      <JoinTournamentDialog
        open={joinDialogOpen}
        onOpenChange={setJoinDialogOpen}
        tournament={selectedTournament}
        onConfirm={handleJoinConfirm}
      />

      {/* Rules Dialog */}
      <Dialog open={rulesDialogOpen} onOpenChange={setRulesDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Tournament Rules</DialogTitle>
          </DialogHeader>
          {isLoadingRules ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : rulesContent ? (
            <div
              className="prose prose-sm dark:prose-invert max-w-none"
              dangerouslySetInnerHTML={{ __html: rulesContent.content }}
            />
          ) : (
            <p className="text-muted-foreground text-center py-8">
              No rules available for this tournament.
            </p>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default function TournamentsPage() {
  const { isAuthenticated, isLoading } = useAuth()

  // Show loading state while checking authentication
  if (isLoading) {
    return <LoadingScreen />
  }

  // Show login screen if not authenticated
  if (!isAuthenticated) {
    return (
      <LoginRequiredScreen 
        title="Please Login or Register!"
        description="You are currently logged out! To participate in tournaments - please login or sign up!"
      />
    )
  }

  return (
    <Suspense fallback={<LoadingScreen />}>
      <TournamentsContent />
    </Suspense>
  )
}
