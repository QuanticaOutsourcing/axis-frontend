"use client"

import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { 
  Coins, 
  Dices, 
  Spade, 
  Diamond, 
  Heart, 
  Trophy, 
  Zap, 
  Target,
  Gift,
  Star,
  CheckCircle2,
  LucideIcon
} from "lucide-react"
import { MissionDto, FolderResponseDto } from 'corebridge'
import { 
  getMissionProgress, 
  calculateMissionProgressPercent, 
  NodeProgress 
} from '@/hooks/useMissions'

interface QuestGridProps {
  missions: MissionDto[]
  folders?: FolderResponseDto[]
  onFolderClick?: (folder: FolderResponseDto) => void
  loading?: boolean
}

// Map mission types to icons
const typeIconMap: Record<string, LucideIcon> = {
  BetCount: Dices,
  WinCount: Trophy,
  Deposit: Coins,
  LoginStreak: Zap,
  Wager: Spade,
  BetPlaced: Diamond,
  LossCount: Heart,
  default: Target,
}

// Get icon for a mission based on its trackable nodes
function getMissionIcon(mission: MissionDto): LucideIcon {
  if (!mission.path?.nodes) return Target
  
  for (const nodeId in mission.path.nodes) {
    const node = mission.path.nodes[nodeId]
    if (typeIconMap[node.type]) {
      return typeIconMap[node.type]
    }
  }
  
  return Target
}

// Get category/badge from mission data
function getMissionCategory(mission: MissionDto): string {
  // Try to use folder name or promotion subtitle
  if (mission.promotion?.subtitle) {
    return mission.promotion.subtitle
  }
  return 'Quest'
}

// Category colors for badges
const categoryColors: Record<string, string> = {
  Slots: "bg-primary/70 text-white border-primary/30",
  Blackjack: "bg-green-500/70 text-white border-green-500/30",
  Craps: "bg-blue-500/70 text-white border-blue-500/30",
  Poker: "bg-purple-500/70 text-white border-purple-500/30",
  Roulette: "bg-red-500/70 text-white border-red-500/30",
  Quest: "bg-indigo-500/70 text-white border-indigo-500/30",
  Daily: "bg-orange-500/70 text-white border-orange-500/30",
  Weekly: "bg-cyan-500/70 text-white border-cyan-500/30",
}

// Format reward text from mission data
function getRewardText(mission: MissionDto): string | null {
  // Check promotion subtitle for reward info
  if (mission.promotion?.subtitle) {
    return mission.promotion.subtitle
  }
  
  // Check for grant nodes to determine reward
  if (mission.path?.nodes) {
    for (const nodeId in mission.path.nodes) {
      const node = mission.path.nodes[nodeId]
      if (node.grant) {
        const { type, details } = node.grant
        if (type === 'currency' && details.currency) {
          const gc = details.currency.currency_1
          const sc = details.currency.currency_2
          if (gc && gc > 0) return `GC ${gc.toLocaleString()}`
          if (sc && sc > 0) return `SC ${sc.toLocaleString()}`
        }
        if (type === 'vipPoints' && details.vipPoints) {
          return `${details.vipPoints.toLocaleString()} VIP Points`
        }
        if (type === 'freeSpins' && details.freeSpins) {
          return `${details.freeSpins.spins} Free Spins`
        }
      }
    }
  }
  
  return null
}

// Skeleton loader for mission cards
function MissionCardSkeleton() {
  return (
    <Card className="overflow-hidden border pt-0 pb-0 shadow-none animate-pulse">
      <div className="h-32 sm:h-40 bg-secondary" />
      <div className="p-3 sm:p-4 space-y-3">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-secondary" />
          <div className="flex-1 space-y-2">
            <div className="h-4 bg-secondary rounded w-3/4" />
            <div className="h-3 bg-secondary rounded w-1/2" />
          </div>
        </div>
        <div className="h-2 bg-secondary rounded" />
      </div>
    </Card>
  )
}

export function QuestGrid({ missions, folders, onFolderClick, loading }: QuestGridProps) {
  if (loading) {
    return (
      <div className="space-y-4 sm:space-y-6 mt-4 sm:mt-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl sm:text-2xl font-bold font-display">Available Quests</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-3 sm:gap-4">
          {[1, 2, 3, 4].map((i) => (
            <MissionCardSkeleton key={i} />
          ))}
        </div>
      </div>
    )
  }

  const hasMissions = missions.length > 0
  const hasFolders = folders && folders.length > 0

  return (
    <div className="space-y-4 sm:space-y-6 mt-4 sm:mt-6">
      {/* Folders section */}
      {hasFolders && (
        <>
          <div className="flex items-center justify-between">
            <h2 className="text-xl sm:text-2xl font-bold font-display">Quest Collections</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-3 sm:gap-4">
            {folders.map((folder) => (
              <Card
                key={folder.id}
                className="group overflow-hidden border pt-0 pb-0 shadow-none hover:border-primary/50 transition-all duration-300 cursor-pointer"
                onClick={() => onFolderClick?.(folder)}
              >
                <div className="relative h-24 sm:h-32 overflow-hidden bg-secondary">
                  {folder.image ? (
                    <img
                      src={folder.image}
                      alt={folder.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/20 to-primary/5">
                      <Gift className="h-12 w-12 text-primary/50" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
                  <div className="absolute bottom-2 left-3 right-3">
                    <h3 className="font-bold text-white text-base sm:text-lg">{folder.name}</h3>
                    <p className="text-xs text-white/80">
                      {folder.mission_count || folder.promotion_count || 0} quests
                    </p>
                  </div>
                  <Badge className="absolute top-2 right-2 bg-primary/80 text-white border-primary/30 text-xs">
                    {folder.type === 'CALENDAR' ? 'Calendar' : 'Collection'}
                  </Badge>
                </div>
              </Card>
            ))}
          </div>
        </>
      )}

      {/* Missions section */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl sm:text-2xl font-bold font-display">
          {hasFolders ? 'Standalone Quests' : 'Available Quests'}
        </h2>
      </div>

      {!hasMissions ? (
        <Card className="p-8 text-center border shadow-none">
          <Star className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
          <h3 className="text-lg font-semibold mb-2">No Quests Available</h3>
          <p className="text-muted-foreground text-sm">
            Check back later for new quests and challenges!
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-3 sm:gap-4">
          {missions.map((mission) => {
            const Icon = getMissionIcon(mission)
            const category = getMissionCategory(mission)
            const rewardText = getRewardText(mission)
            const progressItems = getMissionProgress(mission)
            const progressPercent = calculateMissionProgressPercent(mission)
            const isComplete = mission.isComplete
            const hasProgress = progressItems.length > 0
            
            // Get image from promotion or use placeholder
            const imageUrl = mission.promotion?.image || '/placeholder.svg'
            
            return (
              <Card
                key={mission.promotionId}
                className={`group overflow-hidden gap-3 border pt-0 pb-0 shadow-none transition-all duration-300 cursor-pointer ${
                  isComplete 
                    ? 'border-green-500/50 bg-green-500/5' 
                    : 'hover:border-primary/50'
                }`}
              >
                <div className="relative h-32 sm:h-40 overflow-hidden bg-secondary">
                  <img
                    src={imageUrl}
                    alt={mission.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-primary/30 via-primary/20 to-primary/5" />
                  
                  {/* Category badge */}
                  <Badge 
                    className={`absolute top-2 sm:top-3 right-2 sm:right-3 text-xs border ${
                      categoryColors[category] || categoryColors.Quest
                    }`}
                  >
                    {category}
                  </Badge>
                  
                  {/* Completion overlay */}
                  {isComplete && (
                    <div className="absolute inset-0 bg-green-500/20 flex items-center justify-center">
                      <div className="bg-green-500 rounded-full p-2">
                        <CheckCircle2 className="h-8 w-8 text-white" />
                      </div>
                    </div>
                  )}
                </div>

                <div className="p-3 sm:p-4 pt-0 -mt-2 sm:-mt-3 space-y-2 sm:space-y-3">
                  <div className="flex items-start gap-2 sm:gap-3">
                    <div className={`p-1.5 sm:p-2 rounded-lg shrink-0 ${
                      isComplete ? 'bg-green-500/20' : 'bg-secondary'
                    }`}>
                      <Icon className={`h-4 w-4 sm:h-5 sm:w-5 ${
                        isComplete ? 'text-green-600' : 'text-foreground'
                      }`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-base sm:text-lg leading-tight">{mission.title}</h3>
                      <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 sm:mt-1 line-clamp-2">
                        {mission.description}
                      </p>
                    </div>
                  </div>

                  {/* Progress bar(s) */}
                  {hasProgress && !isComplete && (
                    <div className="space-y-2">
                      {progressItems.slice(0, 2).map((progress, idx) => (
                        <div key={idx} className="space-y-1">
                          <div className="flex justify-between text-xs text-muted-foreground">
                            <span>{progress.unitLabel}</span>
                            <span>
                              {progress.current.toLocaleString()} / {progress.required.toLocaleString()}
                            </span>
                          </div>
                          <Progress 
                            value={Math.min(100, (progress.current / progress.required) * 100)} 
                            className="h-1.5"
                          />
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-2 border-t border-border gap-2">
                    {rewardText ? (
                      <div className="flex items-center gap-1 sm:gap-1.5">
                        <Gift className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-yellow-500 shrink-0" />
                        <span className="font-bold text-foreground/80 text-xs sm:text-xs">
                          {rewardText}
                        </span>
                      </div>
                    ) : (
                      <div />
                    )}
                    
                    {mission.cta_href ? (
                      <Button 
                        size="sm" 
                        variant={isComplete ? "secondary" : "outline"} 
                        className="font-bold cursor-pointer text-xs sm:text-sm h-7 sm:h-8 px-2 sm:px-3"
                        asChild
                      >
                        <a href={mission.cta_href}>
                          {mission.cta_text || (isComplete ? 'Completed' : 'Start Quest')}
                        </a>
                      </Button>
                    ) : (
                      <Button 
                        size="sm" 
                        variant={isComplete ? "secondary" : "outline"} 
                        className="font-bold cursor-pointer text-xs sm:text-sm h-7 sm:h-8 px-2 sm:px-3"
                        disabled={isComplete}
                      >
                        {mission.cta_text || (isComplete ? 'Completed' : 'View Details')}
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
