"use client"

import { useMemo } from "react"
import Link from "next/link"
import Image from "next/image"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { TrendingUp, Gift, Sparkles, Check, Lock } from "lucide-react"
import PageHeaderSimple from "@/app/(shared)/components/PageHeaderSimple"
import { useVipData } from "@/hooks/use-vip"
import { useAuth } from "@/lib/auth-context"
import { LoginRequiredScreen } from "@/components/login-required-screen"
import { LoadingScreen } from "@/components/loading-screen"
import { Button } from "@/components/ui/button"

// Perk display component - as per the guide
function PerkValue({ value }: { value: string }) {
  const lowerValue = value.toLowerCase()
  
  if (lowerValue === 'true') {
    return <Check className="h-5 w-5 text-green-500 mx-auto" />
  } else if (lowerValue === 'false') {
    return <Lock className="h-4 w-4 text-muted-foreground/50 mx-auto" />
  } else {
    // Custom value (percentage, number, text)
    return <span className="font-bold text-green-500">{value}</span>
  }
}

// Color mapping for VIP levels
const levelColors: Record<number, { text: string; gradient: string; bg: string }> = {
  0: { text: "text-orange-600 dark:text-orange-500", gradient: "from-orange-400 to-orange-600", bg: "bg-orange-500/10" },
  1: { text: "text-gray-500 dark:text-gray-400", gradient: "from-gray-300 to-gray-500", bg: "bg-gray-500/10" },
  2: { text: "text-yellow-500 dark:text-yellow-400", gradient: "from-yellow-300 to-yellow-600", bg: "bg-yellow-500/10" },
  3: { text: "text-purple-500 dark:text-purple-400", gradient: "from-purple-400 to-purple-600", bg: "bg-purple-500/10" },
  4: { text: "text-cyan-500 dark:text-cyan-400", gradient: "from-cyan-300 to-cyan-600", bg: "bg-cyan-500/10" },
  5: { text: "text-pink-500 dark:text-pink-400", gradient: "from-pink-400 to-pink-600", bg: "bg-pink-500/10" },
  6: { text: "text-red-500 dark:text-red-400", gradient: "from-red-400 to-red-600", bg: "bg-red-500/10" },
  7: { text: "text-emerald-500 dark:text-emerald-400", gradient: "from-emerald-400 to-emerald-600", bg: "bg-emerald-500/10" },
}

function getLevelColor(index: number) {
  return levelColors[index % Object.keys(levelColors).length] || levelColors[0]
}

export default function VIPPage() {
  const { isAuthenticated, isLoading: authLoading } = useAuth()
  
  const {
    vipLevels,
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
    refetch
  } = useVipData()

  // Get visible perk definitions from first level (assuming all levels have same perk structure)
  // Using perkValues as per the guide
  const perkDefinitions = useMemo(() => {
    if (vipLevels.length === 0) return []
    const firstLevel = vipLevels[0]
    return (firstLevel.perkValues || [])
      .filter(p => p.visible !== false)
  }, [vipLevels])

  // Current level display
  const currentLevelDisplay = useMemo(() => {
    if (currentLevelData) return currentLevelData
    if (currentLevelIndex >= 0 && vipLevels[currentLevelIndex]) return vipLevels[currentLevelIndex]
    if (vipLevels.length > 0) return vipLevels[0]
    return null
  }, [currentLevelData, currentLevelIndex, vipLevels])

  // Next level display
  const nextLevelDisplay = useMemo(() => {
    // Use userStatus.nextVipLevel if available
    if (userStatus?.nextVipLevel) {
      return userStatus.nextVipLevel
    }
    // Fallback to next in array
    if (currentLevelIndex >= 0 && currentLevelIndex < vipLevels.length - 1) {
      return vipLevels[currentLevelIndex + 1]
    }
    return null
  }, [userStatus, currentLevelIndex, vipLevels])

  // Points needed for next level
  const nextLevelPoints = useMemo(() => {
    if (nextSublevel) {
      return parseInt(nextSublevel.requiredPoints) || 0
    }
    if (nextLevelDisplay) {
      return nextLevelDisplay.pointsNeeded || 0
    }
    return currentPoints
  }, [nextSublevel, nextLevelDisplay, currentPoints])

  // Show loading state
  if (authLoading || loading) {
    return <LoadingScreen />
  }

  // Show error state
  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <p className="text-red-500">{error}</p>
        <Button onClick={refetch} variant="outline">Try Again</Button>
      </div>
    )
  }

  // Show login screen if not authenticated
  if (!isAuthenticated) {
    return (
      <LoginRequiredScreen 
        title="Join VIP Loyalty Rewards!"
        description="Login or sign up to track your VIP status and unlock exclusive rewards."
      />
    )
  }

  const currentColor = getLevelColor(currentLevelIndex >= 0 ? currentLevelIndex : 0)
  const nextColor = getLevelColor(currentLevelIndex >= 0 ? currentLevelIndex + 1 : 1)

  return (
    <div className="space-y-8 max-w-5xl mx-auto relative">
      <PageHeaderSimple
        title="VIP Loyalty Rewards"
        breadcrumbs={[{ label: "VIP Loyalty Rewards" }]}
      />

      <div className="relative mt-20">
        {/* Gradient Background */}
        <div className="absolute left-[2.5%] rounded-2xl -top-[24px] bg-[image:var(--primary-gradient)] w-[95%] mx-auto h-56 opacity-90" />

        <div className="absolute right-20 -top-32 hidden lg:block pointer-events-none z-0">
          <img 
            src="https://cdn.builder.io/api/v1/image/assets%2Fa990e2f6684a4892a18e785fc204107d%2F3393717dc47a4036a2205b5604a20b7a"
            alt=""
            className="w-48 h-auto"
          />
        </div>

        <div className="relative space-y-8">
          {/* Status Card - Shows SUBLEVELS, not levels */}
          <Card className="border-2 py-0 shadow-lg rounded-2xl relative overflow-hidden">
            <div className="bg-gradient-to-r from-accent/5 via-transparent to-accent/5 p-6">
              <div className="space-y-6">
                {/* Status Header - Using sublevels */}
                <div className="flex items-baseline justify-between pb-4 border-b border-border/50">
                  <div className="flex items-center gap-3">
                    {(currentSublevel?.image || currentLevelDisplay?.image) && (
                      <Image
                        src={currentSublevel?.image || currentLevelDisplay?.image || ''}
                        alt={currentSublevel?.name || currentLevelDisplay?.name || 'VIP'}
                        width={48}
                        height={48}
                        className="rounded-lg"
                      />
                    )}
                    <div>
                      <span className="text-sm text-muted-foreground">Your Status: </span>
                      <span className={`text-3xl font-bold font-display uppercase ${currentColor.text} drop-shadow-sm`}>
                        {currentSublevel?.name || currentVipLevelName || currentLevelDisplay?.name || 'Member'}
                      </span>
                    </div>
                  </div>
                  {(nextSublevel || nextLevelDisplay) && (
                    <div className="text-right flex items-center gap-3">
                      <div>
                        <span className="text-sm text-muted-foreground">Next Status: </span>
                        <span className={`text-3xl font-bold font-display uppercase ${nextColor.text} drop-shadow-sm`}>
                          {nextSublevel?.name || nextLevelDisplay?.name}
                        </span>
                      </div>
                      {(nextSublevel?.image || nextLevelDisplay?.image) && (
                        <Image
                          src={nextSublevel?.image || nextLevelDisplay?.image || ''}
                          alt={nextSublevel?.name || nextLevelDisplay?.name || 'Next'}
                          width={48}
                          height={48}
                          className="rounded-lg opacity-70"
                        />
                      )}
                    </div>
                  )}
                </div>

                {/* Progress Bar */}
                <div className="space-y-5">
                  <div className="relative">
                    <Progress 
                      value={progressPercentage} 
                      showPercentage={true}
                      className="h-14 shadow-inner"
                    />
                    <div className="absolute right-4 top-1/2 -translate-y-1/2">
                      <span className="text-lg font-bold text-foreground/80">{nextLevelPoints.toLocaleString()}</span>
                    </div>
                  </div>
                  
                  {/* Stats Below Progress Bar */}
                  <div className="grid grid-cols-2 gap-4 pt-2">
                    <div className="bg-card/50 backdrop-blur-sm rounded-lg p-3 border border-border/30">
                      <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                        Your VIP Points
                      </div>
                      <div className="text-2xl font-bold text-primary">{currentPoints.toLocaleString()}</div>
                    </div>
                    {(nextSublevel || nextLevelDisplay) && (
                      <div className="bg-card/50 backdrop-blur-sm rounded-lg p-3 border border-border/30 text-right">
                        <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                          Needed for {nextSublevel?.name || nextLevelDisplay?.name}
                        </div>
                        <div className="text-2xl font-bold text-primary">{pointsToNextSublevel.toLocaleString()}</div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </Card>

          {/* User Sublevels Progress */}
          {userSublevels.length > 0 && (
            <Card className="border shadow-none bg-gradient-to-br from-muted/20 to-transparent rounded-2xl">
              <CardHeader className="border-b border-border/50">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <TrendingUp className="h-5 w-5 text-primary" />
                  </div>
                  <CardTitle className="text-2xl font-display font-semibold tracking-tight">Your Progress</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                  {userSublevels.map((sublevel) => (
                    <div 
                      key={sublevel.id}
                      className={`relative p-4 rounded-xl border transition-all ${
                        sublevel.current 
                          ? 'border-primary bg-primary/10 ring-2 ring-primary/30' 
                          : sublevel.achieved 
                            ? 'border-green-500/50 bg-green-500/5' 
                            : 'border-border/50 bg-muted/30 opacity-60'
                      }`}
                    >
                      {sublevel.current && (
                        <Badge className="absolute -top-2 -right-2 bg-primary text-primary-foreground text-xs">
                          Current
                        </Badge>
                      )}
                      {sublevel.achieved && !sublevel.current && (
                        <div className="absolute -top-2 -right-2 bg-green-500 rounded-full p-1">
                          <Check className="h-3 w-3 text-white" />
                        </div>
                      )}
                      <div className="flex flex-col items-center text-center gap-2">
                        {sublevel.image && (
                          <Image
                            src={sublevel.image}
                            alt={sublevel.name}
                            width={48}
                            height={48}
                            className={`rounded-lg ${!sublevel.achieved && !sublevel.current ? 'grayscale' : ''}`}
                          />
                        )}
                        <p className="font-semibold text-sm truncate w-full">{sublevel.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {parseInt(sublevel.requiredPoints).toLocaleString()} pts
                        </p>
                        {sublevel.current && (
                          <div className="w-full bg-primary/20 rounded-full h-1.5 mt-1">
                            <div 
                              className="bg-primary h-1.5 rounded-full" 
                              style={{ width: `${Math.min(100, (sublevel.progress || 0) * 100)}%` }}
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* All VIP Levels & Benefits Table - Using perkValues as per the guide */}
          {vipLevels.length > 0 && perkDefinitions.length > 0 && (
            <Card className="border shadow-none bg-gradient-to-br from-muted/20 to-transparent rounded-2xl">
              <CardHeader className="border-b border-border/50">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <Sparkles className="h-5 w-5 text-primary" />
                  </div>
                  <CardTitle className="text-2xl font-display font-semibold tracking-tight">VIP Tiers & Benefits</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="pt-0 -mt-6">
                <div className="overflow-x-auto rounded-lg border border-border/50">
                  <Table>
                    <TableHeader>
                      <TableRow className="border-b-2 border-primary/20 bg-muted/30">
                        <TableHead className="min-w-[160px] font-display font-bold text-base">BENEFIT</TableHead>
                        {vipLevels.map((level, idx) => {
                          const color = getLevelColor(idx)
                          const isCurrentLevel = idx === currentLevelIndex
                          return (
                            <TableHead key={level.id} className={`text-center min-w-[100px] ${isCurrentLevel ? 'bg-primary/10' : ''}`}>
                              <div className="flex flex-col items-center gap-1 py-3">
                                {level.image && (
                                  <Image
                                    src={level.image}
                                    alt={level.name || 'VIP'}
                                    width={32}
                                    height={32}
                                    className="rounded-md"
                                  />
                                )}
                                <span className={`${color.text} font-display font-bold text-sm drop-shadow-sm`}>
                                  {level.name?.toUpperCase() || `TIER ${idx + 1}`}
                                </span>
                                {level.pointsNeeded > 0 && (
                                  <span className="text-xs text-muted-foreground font-normal">
                                    {level.pointsNeeded.toLocaleString()} pts
                                  </span>
                                )}
                                {isCurrentLevel && (
                                  <Badge variant="outline" className="text-xs border-primary text-primary">
                                    My Rank
                                  </Badge>
                                )}
                              </div>
                            </TableHead>
                          )
                        })}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {/* All perk rows from perkValues - fully dynamic */}
                      {perkDefinitions.map((perkDef) => (
                        <TableRow key={perkDef.id} className="hover:bg-muted/30 transition-colors">
                          <TableCell className="font-medium">
                            <div className="flex items-center gap-2 py-3">
                              <Gift className="h-5 w-5 text-primary" />
                              <span>{perkDef.perkTitle}</span>
                            </div>
                          </TableCell>
                          {vipLevels.map((level, idx) => {
                            // Find the perk value for this level using perkId
                            const levelPerk = level.perkValues?.find(p => p.perkId === perkDef.perkId)
                            const isCurrentLevel = idx === currentLevelIndex
                            return (
                              <TableCell 
                                key={level.id} 
                                className={`text-center transition-colors ${isCurrentLevel ? 'bg-primary/10' : ''}`}
                              >
                                {levelPerk ? (
                                  <PerkValue value={levelPerk.value} />
                                ) : (
                                  <Lock className="h-4 w-4 mx-auto text-muted-foreground/30" />
                                )}
                              </TableCell>
                            )
                          })}
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
                <div className="flex items-center justify-center gap-2 mt-4">
                  <div className="w-3 h-3 rounded-sm bg-primary/10" />
                  <p className="text-xs text-muted-foreground">Your current tier is highlighted</p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* How to Earn */}
          <Card className="border shadow-none bg-gradient-to-br from-accent/5 to-muted/20 relative overflow-hidden rounded-2xl">
            <div className="absolute right-8 bottom-0 hidden lg:block pointer-events-none">
              <img 
                src="https://cdn.builder.io/api/v1/image/assets%2Fa990e2f6684a4892a18e785fc204107d%2F5a3aa19a086346d49fec03f75acd85f3"
                alt=""
                className="w-48 h-auto"
              />
            </div>
            
            <CardContent className="pt-0 relative rounded-2xl z-10">
              <div className="space-y-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <TrendingUp className="h-5 w-5 text-primary" />
                  </div>
                  <h3 className="text-xl font-display font-semibold tracking-tight">How to Earn VIP Points</h3>
                </div>
                
                <div className="grid gap-3 max-w-xl">
                  <div className="flex items-start gap-3 p-3 rounded-lg bg-card/50 border border-border/30 backdrop-blur-sm">
                    <div className="mt-1 h-6 w-6 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                      <div className="h-2 w-2 rounded-full bg-primary" />
                    </div>
                    <span className="text-base leading-relaxed">Receive VIP points for every Level up.</span>
                  </div>
                  <div className="flex items-start gap-3 p-3 rounded-lg bg-card/50 border border-border/30 backdrop-blur-sm">
                    <div className="mt-1 h-6 w-6 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                      <div className="h-2 w-2 rounded-full bg-primary" />
                    </div>
                    <span className="text-base leading-relaxed">Even more VIP points with any purchase.</span>
                  </div>
                  <div className="flex items-start gap-3 p-3 rounded-lg bg-card/50 border border-border/30 backdrop-blur-sm">
                    <div className="mt-1 h-6 w-6 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                      <div className="h-2 w-2 rounded-full bg-primary" />
                    </div>
                    <span className="text-base leading-relaxed">Play games to earn Space Gems.</span>
                  </div>
                  <div className="flex items-start gap-3 p-3 rounded-lg bg-card/50 border border-border/30 backdrop-blur-sm">
                    <div className="mt-1 h-6 w-6 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                      <div className="h-2 w-2 rounded-full bg-primary" />
                    </div>
                    <span className="text-base leading-relaxed">Refer a friend and earn bonus points.</span>
                  </div>
                </div>

                <div className="pt-2 border-t max-w-2xl border-border/50">
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    VIP Loyalty Rewards is FREE to join for all players! Membership is automatic. As your VIP status increases, you&apos;ll enjoy the best deals on all your Purchases with big multipliers on both Gold Coins and VIP Points to super-charge your experience!{" "}
                    <Link href="/terms-of-use" className="text-primary hover:underline font-medium transition-colors">
                      See Terms of Use
                    </Link>
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
