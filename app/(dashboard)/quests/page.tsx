"use client"

import { useState, useCallback } from "react"
import { PageHeader } from "@/app/(shared)/components/PageHeader"
import { QuestGrid } from "@/components/quest-grid"
import { DailySidebar } from "@/components/daily-sidebar"
import { Coins, Sparkles, ArrowLeft, RefreshCw } from "lucide-react"
import { useAuth } from "@/lib/auth-context"
import { LoginRequiredScreen } from "@/components/login-required-screen"
import { LoadingScreen } from "@/components/loading-screen"
import { useMissions } from "@/hooks/useMissions"
import { useAppSelector } from "@/lib/redux/hooks"
import { selectGCAmount } from "@/lib/redux/slices/walletSlice"
import { Button } from "@/components/ui/button"
import { FolderResponseDto, MissionDto, FolderMissionProgressResponseDto } from "corebridge"

export default function QuestsPage() {
  const { isAuthenticated, isLoading: authLoading } = useAuth()
  const gcBalance = useAppSelector(selectGCAmount)
  
  // Mission data
  const { 
    standaloneMissions, 
    folders, 
    totalActiveMissions, 
    totalCompletedMissions,
    loading: missionsLoading, 
    error,
    refetch,
    getFolderMissions
  } = useMissions()
  
  // Folder drill-down state
  const [selectedFolder, setSelectedFolder] = useState<FolderResponseDto | null>(null)
  const [folderMissions, setFolderMissions] = useState<MissionDto[]>([])
  const [folderLoading, setFolderLoading] = useState(false)
  
  // Handle folder click - load folder missions
  const handleFolderClick = useCallback(async (folder: FolderResponseDto) => {
    setSelectedFolder(folder)
    setFolderLoading(true)
    
    try {
      const response = await getFolderMissions(folder.id)
      if (response && response.missions) {
        setFolderMissions(response.missions)
      } else {
        setFolderMissions([])
      }
    } catch (err) {
      console.error('[QuestsPage] Failed to load folder missions:', err)
      setFolderMissions([])
    } finally {
      setFolderLoading(false)
    }
  }, [getFolderMissions])
  
  // Handle back from folder view
  const handleBackClick = useCallback(() => {
    setSelectedFolder(null)
    setFolderMissions([])
  }, [])

  // Show loading state while checking authentication
  if (authLoading) {
    return <LoadingScreen />
  }

  // Show login screen if not authenticated
  if (!isAuthenticated) {
    return (
      <LoginRequiredScreen 
        title="Please Login or Register!"
        description="You are currently logged out! To participate in quests and earn rewards - please login or sign up to Cool Casino.com!"
      />
    )
  }
  
  // Determine which missions to show
  const displayMissions = selectedFolder ? folderMissions : standaloneMissions
  const isLoading = selectedFolder ? folderLoading : missionsLoading
  
  // Build breadcrumbs
  const breadcrumbs = selectedFolder 
    ? [
        { label: "Quests", href: "/quests" },
        { label: selectedFolder.name }
      ]
    : [{ label: "Quests" }]

  return (
    <div className="min-h-screen -mx-4 md:-mx-6">
      {/* Header */}
      <div className="border-b border-border bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-3 sm:px-4 py-3 sm:py-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            {selectedFolder && (
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={handleBackClick}
                className="shrink-0"
              >
                <ArrowLeft className="h-5 w-5" />
              </Button>
            )}
            <div className="flex items-center gap-1.5 sm:gap-2">
              <Sparkles className="h-5 w-5 sm:h-6 sm:w-6 text-primary shrink-0" />
              <h1 className="text-lg sm:text-xl md:text-2xl font-bold font-display truncate">
                {selectedFolder ? selectedFolder.name : "Casino Quests"}
              </h1>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <Button 
              variant="ghost" 
              size="icon"
              onClick={() => refetch()}
              disabled={missionsLoading}
              className="shrink-0"
            >
              <RefreshCw className={`h-4 w-4 ${missionsLoading ? 'animate-spin' : ''}`} />
            </Button>
            <div className="flex items-center gap-1.5 sm:gap-2 bg-secondary px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-lg shrink-0">
              <Coins className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
              <span className="font-bold text-sm sm:text-base">
                {typeof gcBalance === 'number' ? gcBalance.toLocaleString() : '0'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Breadcrumbs */}
      <div className="container mx-auto px-3 sm:px-4">
        <PageHeader 
          title="" 
          description=""
          breadcrumbs={breadcrumbs}
        />
      </div>

      {/* Error state */}
      {error && !isLoading && (
        <div className="container mx-auto px-3 sm:px-4 py-4">
          <div className="bg-destructive/10 border border-destructive/30 rounded-lg p-4 text-center">
            <p className="text-destructive">{error}</p>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => refetch()} 
              className="mt-2"
            >
              Retry
            </Button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="container mx-auto px-3 sm:px-4 pb-6 sm:pb-8">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] xl:grid-cols-[1fr_380px] gap-4 sm:gap-6">
          {/* Left: Quest Grid */}
          <QuestGrid 
            missions={displayMissions}
            folders={selectedFolder ? undefined : folders}
            onFolderClick={handleFolderClick}
            loading={isLoading}
          />

          {/* Right: Daily Sidebar */}
          <DailySidebar 
            missions={standaloneMissions}
            totalActive={totalActiveMissions}
            totalCompleted={totalCompletedMissions}
            loading={missionsLoading}
          />
        </div>
      </div>
    </div>
  )
}
