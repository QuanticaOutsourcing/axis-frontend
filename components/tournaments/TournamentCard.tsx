"use client"

import React, { useState, useMemo } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import {
  Trophy,
  Users,
  Clock,
  Coins,
  Crown,
  Medal,
  Award,
  Loader2,
  ChevronDown,
  ChevronUp,
  Gamepad2,
  FileText,
} from 'lucide-react'
import { TournamentResponseDto, EntryMethod, TournamentStatus, VictoryMechanic } from 'corebridge'
import { formatDistanceToNow, isPast, isFuture } from 'date-fns'

interface TournamentCardProps {
  tournament: TournamentResponseDto
  onJoin?: (id: string) => void
  onLeave?: (id: string) => void
  onViewRules?: (id: string) => void
  isJoining?: boolean
  isHighlighted?: boolean
}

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

// Format victory mechanic for display
function formatVictoryMechanic(mechanic: VictoryMechanic): string {
  const map: Record<string, string> = {
    HIGHEST_WIN_MULTIPLIER: 'Highest Win Multiplier',
    HIGHEST_WIN_RATIO: 'Highest Win Ratio',
    TOP_TOTAL_WINNINGS: 'Top Total Winnings',
    MOST_SPINS: 'Most Spins',
    MOST_GAMES_PLAYED: 'Most Games Played',
    HIGHEST_SCORE: 'Highest Score',
    LOWEST_SCORE: 'Lowest Score',
    MOST_WINS: 'Most Wins',
    MOST_ROUNDS: 'Most Rounds',
    TOTAL_WAGERED: 'Total Wagered',
  }
  return map[mechanic] || mechanic.replace(/_/g, ' ')
}

// Get entry method label
function getEntryLabel(method: EntryMethod): { label: string; variant: 'default' | 'secondary' | 'outline' } {
  switch (method) {
    case EntryMethod.FREE:
      return { label: 'Free Entry', variant: 'secondary' }
    case EntryMethod.GOLD_COINS:
      return { label: 'GC Entry', variant: 'outline' }
    case EntryMethod.SWEEP_COINS:
      return { label: 'SC Entry', variant: 'outline' }
    case EntryMethod.MIXED:
      return { label: 'Mixed Entry', variant: 'outline' }
    default:
      return { label: 'Entry', variant: 'default' }
  }
}

// Rank icon component
function RankIcon({ rank }: { rank: number }) {
  if (rank === 1) return <Crown className="h-4 w-4 text-yellow-500" />
  if (rank === 2) return <Medal className="h-4 w-4 text-gray-400" />
  if (rank === 3) return <Award className="h-4 w-4 text-amber-600" />
  return <span className="text-xs font-bold text-muted-foreground">#{rank}</span>
}

export function TournamentCard({
  tournament,
  onJoin,
  onLeave,
  onViewRules,
  isJoining = false,
  isHighlighted = false,
}: TournamentCardProps) {
  const [showGames, setShowGames] = useState(false)
  
  // Compute time display
  const timeDisplay = useMemo(() => {
    if (tournament.status === TournamentStatus.ACTIVE) {
      if (tournament.endDate) {
        const endDate = new Date(tournament.endDate)
        if (isPast(endDate)) {
          return { label: 'ENDED', color: 'text-red-500' }
        }
        return { 
          label: `Ends ${formatDistanceToNow(endDate, { addSuffix: true })}`,
          color: 'text-orange-500'
        }
      }
      return { label: 'LIVE NOW', color: 'text-green-500' }
    }
    
    if (tournament.status === TournamentStatus.SCHEDULED) {
      if (tournament.startDate) {
        const startDate = new Date(tournament.startDate)
        if (isFuture(startDate)) {
          return { 
            label: `Starts ${formatDistanceToNow(startDate, { addSuffix: true })}`,
            color: 'text-blue-500'
          }
        }
      }
      return { label: 'COMING SOON', color: 'text-blue-500' }
    }
    
    if (tournament.status === TournamentStatus.COMPLETED) {
      return { label: 'COMPLETED', color: 'text-gray-500' }
    }
    
    return { label: tournament.status, color: 'text-gray-500' }
  }, [tournament.status, tournament.startDate, tournament.endDate])
  
  // Participation progress
  const participationProgress = useMemo(() => {
    if (!tournament.maxParticipants) return 0
    return (tournament.currentParticipants / tournament.maxParticipants) * 100
  }, [tournament.currentParticipants, tournament.maxParticipants])
  
  // Prize pool summary
  const prizeDisplay = useMemo(() => {
    const summary = tournament.prizePoolSummary
    if (!summary) return null
    
    const parts: string[] = []
    if (summary.totalGoldCoins > 0) {
      parts.push(`${formatNumber(summary.totalGoldCoins)} GC`)
    }
    if (summary.totalSweepCoins > 0) {
      parts.push(`${formatNumber(summary.totalSweepCoins)} SC`)
    }
    
    return parts.length > 0 ? parts.join(' + ') : null
  }, [tournament.prizePoolSummary])
  
  // Leaderboard entries
  const leaderboard = tournament.leaderboard?.data || []
  
  // Entry method badge
  const entryBadge = getEntryLabel(tournament.entryMethod)
  
  // Games from restriction
  const games = tournament.gameRestriction?.games || []
  
  return (
    <Card 
      id={`tournament-${tournament.id}`}
      className={`overflow-hidden transition-all ${isHighlighted ? 'ring-2 ring-primary' : ''}`}
    >
      {/* Tournament Image */}
      {tournament.image && (
        <div className="relative h-32 sm:h-40 overflow-hidden">
          <img
            src={tournament.image}
            alt={tournament.title}
            className="w-full h-full object-cover"
          />
          {/* Status Badge Overlay */}
          <div className="absolute top-2 left-2">
            <Badge 
              variant={tournament.status === TournamentStatus.ACTIVE ? 'default' : 'secondary'}
              className={tournament.status === TournamentStatus.ACTIVE ? 'bg-green-600' : ''}
            >
              {tournament.status === TournamentStatus.ACTIVE && (
                <span className="mr-1 h-2 w-2 rounded-full bg-white animate-pulse" />
              )}
              {timeDisplay.label}
            </Badge>
          </div>
          {/* Entry Type Badge */}
          <div className="absolute top-2 right-2">
            <Badge variant={entryBadge.variant}>{entryBadge.label}</Badge>
          </div>
        </div>
      )}
      
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1">
            <CardTitle className="text-lg flex items-center gap-2 flex-wrap">
              {tournament.title}
              {tournament.isParticipating && (
                <Badge variant="outline" className="text-green-600 border-green-600">
                  Joined
                </Badge>
              )}
              {tournament.userRank && (
                <Badge variant="secondary">
                  Rank #{tournament.userRank}
                </Badge>
              )}
            </CardTitle>
            {tournament.subtitle && (
              <p className="text-sm text-muted-foreground mt-1">{tournament.subtitle}</p>
            )}
          </div>
          {prizeDisplay && (
            <div className="text-right shrink-0">
              <div className="text-xl font-bold text-primary flex items-center gap-1">
                <Trophy className="h-5 w-5 text-yellow-500" />
                {prizeDisplay}
              </div>
              <div className="text-xs text-muted-foreground">Prize Pool</div>
            </div>
          )}
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Info Row */}
        <div className="flex flex-wrap gap-4 text-sm">
          <div className="flex items-center gap-1.5">
            <Users className="h-4 w-4 text-muted-foreground" />
            <span>
              {tournament.currentParticipants}
              {tournament.maxParticipants ? ` / ${tournament.maxParticipants}` : ''} players
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <Clock className={`h-4 w-4 ${timeDisplay.color}`} />
            <span className={timeDisplay.color}>{timeDisplay.label}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Gamepad2 className="h-4 w-4 text-muted-foreground" />
            <span>{formatVictoryMechanic(tournament.victoryMechanic)}</span>
          </div>
        </div>
        
        {/* Participation Progress */}
        {tournament.maxParticipants && (
          <div className="space-y-1">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Participants</span>
              <span>{tournament.currentParticipants} / {tournament.maxParticipants}</span>
            </div>
            <Progress value={participationProgress} className="h-1.5" />
          </div>
        )}
        
        {/* Leaderboard Preview */}
        {leaderboard.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-medium flex items-center gap-1.5">
              <Trophy className="h-4 w-4 text-yellow-500" />
              Leaderboard
            </h4>
            <div className="space-y-1">
              {leaderboard.slice(0, 3).map((entry, index) => (
                <div 
                  key={entry.userId}
                  className={`flex items-center justify-between text-sm p-2 rounded-md ${
                    entry.isCurrentUser ? 'bg-primary/10 border border-primary/20' : 'bg-muted/50'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <RankIcon rank={entry.rank || index + 1} />
                    <span className={entry.isCurrentUser ? 'font-medium' : ''}>
                      {entry.username || 'Anonymous'}
                      {entry.isCurrentUser && ' (You)'}
                    </span>
                  </div>
                  <span className="font-mono font-medium">
                    {formatNumber(entry.currentScore)}
                  </span>
                </div>
              ))}
              
              {/* User's position if not in top 3 */}
              {tournament.isParticipating && tournament.userRank && tournament.userRank > 3 && (
                <>
                  <div className="text-center text-xs text-muted-foreground py-1">...</div>
                  <div className="flex items-center justify-between text-sm p-2 rounded-md bg-primary/10 border border-primary/20">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-muted-foreground">#{tournament.userRank}</span>
                      <span className="font-medium">You</span>
                    </div>
                    <span className="font-mono font-medium">
                      {formatNumber(tournament.userScore || 0)}
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
        
        {/* Games Dropdown */}
        {games.length > 0 && (
          <div className="space-y-2">
            <button
              onClick={() => setShowGames(!showGames)}
              className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              <Gamepad2 className="h-4 w-4" />
              {games.length} Eligible Game{games.length !== 1 ? 's' : ''}
              {showGames ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </button>
            
            {showGames && (
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
                {games.slice(0, 12).map((game) => (
                  <div key={game.id} className="text-center">
                    {game.image && (
                      <img
                        src={game.image}
                        alt={game.name}
                        className="w-full aspect-square object-cover rounded-md"
                      />
                    )}
                    <p className="text-xs text-muted-foreground mt-1 truncate">{game.name}</p>
                  </div>
                ))}
                {games.length > 12 && (
                  <div className="flex items-center justify-center text-xs text-muted-foreground">
                    +{games.length - 12} more
                  </div>
                )}
              </div>
            )}
          </div>
        )}
        
        {/* Action Buttons */}
        <div className="flex gap-2 pt-2">
          {tournament.status === TournamentStatus.ACTIVE && (
            <>
              {tournament.isParticipating ? (
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => onLeave?.(tournament.id)}
                  disabled={isJoining}
                >
                  {isJoining ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Leaving...
                    </>
                  ) : (
                    'Leave Tournament'
                  )}
                </Button>
              ) : (
                <Button
                  className="flex-1"
                  onClick={() => onJoin?.(tournament.id)}
                  disabled={isJoining || tournament.isEligible === false}
                >
                  {isJoining ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Joining...
                    </>
                  ) : tournament.isEligible === false ? (
                    'Not Eligible'
                  ) : (
                    'Join Tournament'
                  )}
                </Button>
              )}
            </>
          )}
          
          {tournament.status === TournamentStatus.SCHEDULED && (
            <Button
              className="flex-1"
              onClick={() => onJoin?.(tournament.id)}
              disabled={isJoining || tournament.isEligible === false}
            >
              {isJoining ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Registering...
                </>
              ) : tournament.isParticipating ? (
                'Registered'
              ) : tournament.isEligible === false ? (
                'Not Eligible'
              ) : (
                'Register Now'
              )}
            </Button>
          )}
          
          {tournament.status === TournamentStatus.COMPLETED && (
            <Button variant="outline" className="flex-1" disabled>
              Tournament Ended
            </Button>
          )}
          
          <Button
            variant="outline"
            size="icon"
            onClick={() => onViewRules?.(tournament.id)}
            title="View Rules"
          >
            <FileText className="h-4 w-4" />
          </Button>
        </div>
        
        {/* Eligibility Reasons */}
        {tournament.eligibilityReasons && tournament.eligibilityReasons.length > 0 && (
          <p className="text-xs text-destructive">
            {tournament.eligibilityReasons.join(', ')}
          </p>
        )}
      </CardContent>
    </Card>
  )
}

export default TournamentCard
