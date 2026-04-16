"use client"

import { Card } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Zap, Clock, Target, Gift, Users, MessageCircle, Trophy, Coins, CheckCircle2 } from "lucide-react"
import { MissionDto } from 'corebridge'
import { getMissionProgress, calculateMissionProgressPercent, NodeProgress } from '@/hooks/useMissions'
import Link from 'next/link'

interface DailySidebarProps {
  missions?: MissionDto[]
  totalActive?: number
  totalCompleted?: number
  loading?: boolean
}

// Map node types to icons
const typeIconMap: Record<string, React.ElementType> = {
  BetCount: Target,
  WinCount: Trophy,
  Deposit: Coins,
  LoginStreak: Zap,
  Wager: Coins,
  BetPlaced: Target,
  LossCount: Target,
  default: Target,
}

// Get primary progress for a mission
function getPrimaryProgress(mission: MissionDto): NodeProgress | null {
  const progressItems = getMissionProgress(mission)
  return progressItems.length > 0 ? progressItems[0] : null
}

// Skeleton for loading state
function DailyQuestSkeleton() {
  return (
    <div className="space-y-2 animate-pulse">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-secondary" />
        <div className="flex-1 space-y-2">
          <div className="h-3 bg-secondary rounded w-3/4" />
          <div className="h-2 bg-secondary rounded w-1/2" />
        </div>
      </div>
      <div className="h-1.5 bg-secondary rounded" />
    </div>
  )
}

export function DailySidebar({ missions = [], totalActive = 0, totalCompleted = 0, loading }: DailySidebarProps) {
  // Get the first 3-5 missions to show in sidebar
  const displayMissions = missions.slice(0, 5)
  const completedCount = displayMissions.filter(m => m.isComplete).length
  
  return (
    <div className="space-y-3 sm:space-y-4">
      {/* Daily Quests */}
      <Card className="p-4 sm:p-5 border shadow-none space-y-3 sm:space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg sm:text-xl font-bold font-display">Active Quests</h3>
          <Badge variant="secondary" className="text-xs">
            {loading ? '...' : `${totalCompleted} / ${totalActive + totalCompleted}`}
          </Badge>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <DailyQuestSkeleton key={i} />
            ))}
          </div>
        ) : displayMissions.length === 0 ? (
          <div className="text-center py-4">
            <Target className="h-8 w-8 mx-auto text-muted-foreground/50 mb-2" />
            <p className="text-sm text-muted-foreground">No active quests</p>
          </div>
        ) : (
          <div className="space-y-3 sm:space-y-4">
            {displayMissions.map((mission) => {
              const progress = getPrimaryProgress(mission)
              const isComplete = mission.isComplete
              const percentage = calculateMissionProgressPercent(mission)
              
              // Get icon based on node type or default
              const nodeType = progress?.type || 'default'
              const Icon = typeIconMap[nodeType] || typeIconMap.default

              return (
                <div key={mission.promotionId} className="space-y-2">
                  <div className="flex items-center gap-2 sm:gap-3">
                    <div
                      className={`p-1.5 sm:p-2 rounded-lg shrink-0 ${
                        isComplete 
                          ? "bg-green-500/20 text-green-600" 
                          : "bg-primary/10 text-primary"
                      }`}
                    >
                      {isComplete ? (
                        <CheckCircle2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                      ) : (
                        <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs sm:text-sm font-medium truncate">{mission.title}</p>
                      {progress ? (
                        <p className="text-xs text-muted-foreground">
                          {progress.current.toLocaleString()} / {progress.required.toLocaleString()} {progress.unitLabel}
                        </p>
                      ) : (
                        <p className="text-xs text-muted-foreground">
                          {isComplete ? 'Completed!' : 'In progress'}
                        </p>
                      )}
                    </div>
                  </div>
                  <Progress 
                    value={isComplete ? 100 : percentage} 
                    className={`h-1.5 sm:h-2 ${isComplete ? '[&>div]:bg-green-500' : ''}`}
                  />
                </div>
              )
            })}
          </div>
        )}
        
        {/* View all link */}
        {!loading && missions.length > 5 && (
          <Link 
            href="/quests" 
            className="block text-center text-sm text-primary hover:underline mt-2"
          >
            View all {totalActive} quests →
          </Link>
        )}
      </Card>

      {/* Daily Bonus */}
      <Card className="p-4 sm:p-5 border shadow-none">
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="p-2 sm:p-3 rounded-xl bg-orange-500/10 shrink-0">
            <Gift className="h-6 w-6 sm:h-8 sm:w-8 text-orange-500" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-sm sm:text-base">Daily Bonus</h3>
            <p className="text-xs sm:text-sm text-muted-foreground">Spin the wheel</p>
          </div>
        </div>
        <Button 
          asChild
          className="w-full mt-3 sm:mt-4 font-bold cursor-pointer text-sm sm:text-base h-9 sm:h-10 bg-gradient-to-r from-orange-500 to-yellow-500 hover:from-orange-600 hover:to-yellow-600 text-white dark:bg-none dark:bg-transparent dark:border dark:border-orange-500 dark:text-orange-500 dark:hover:bg-orange-500/10"
        >
          <Link href="/wheel">Claim Reward</Link>
        </Button>
      </Card>

      {/* Invite Friends */}
      <Card className="p-4 sm:p-5 border shadow-none">
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="p-2 sm:p-3 rounded-xl bg-green-500/10 shrink-0">
            <Users className="h-6 w-6 sm:h-8 sm:w-8 text-green-600" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-sm sm:text-base">Invite Friends</h3>
            <p className="text-xs sm:text-sm text-muted-foreground">Earn bonus coins</p>
          </div>
        </div>
        <Button variant="outline" className="w-full mt-3 sm:mt-4 font-bold cursor-pointer text-sm sm:text-base h-9 sm:h-10">
          Share Link
        </Button>
      </Card>

      {/* Community */}
      <Card className="p-4 sm:p-5 border shadow-none">
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="p-2 sm:p-3 rounded-xl bg-indigo-500/10 shrink-0">
            <MessageCircle className="h-6 w-6 sm:h-8 sm:w-8 text-indigo-600" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-sm sm:text-base">Join Facebook Group</h3>
            <p className="text-xs sm:text-sm text-muted-foreground truncate">Chat with players</p>
          </div>
        </div>
        <Button variant="outline" className="w-full mt-3 sm:mt-4 font-bold cursor-pointer text-sm sm:text-base h-9 sm:h-10">
          Join Facebook
        </Button>
      </Card>
    </div>
  )
}
