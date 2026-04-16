"use client"

import React, { useState, useEffect } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Loader2, Trophy, Coins, AlertCircle, CheckCircle2 } from 'lucide-react'
import {
  TournamentResponseDto,
  TournamentsApi,
  EntryFeeEstimateResponse,
  JoinTournamentDto,
} from 'corebridge'

interface JoinTournamentDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  tournament: TournamentResponseDto | null
  onConfirm: (id: string, joinData: JoinTournamentDto) => Promise<boolean>
}

export function JoinTournamentDialog({
  open,
  onOpenChange,
  tournament,
  onConfirm,
}: JoinTournamentDialogProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [isJoining, setIsJoining] = useState(false)
  const [entryFee, setEntryFee] = useState<EntryFeeEstimateResponse | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  // Fetch entry fee when dialog opens
  useEffect(() => {
    if (open && tournament) {
      setIsLoading(true)
      setError(null)
      setSuccess(false)
      
      TournamentsApi.getEntryFeeEstimate(tournament.id)
        .then((fee) => {
          setEntryFee(fee)
          setIsLoading(false)
        })
        .catch((err) => {
          console.error('[JoinTournamentDialog] Error fetching entry fee:', err)
          setError(err.message || 'Failed to load entry fee information')
          setIsLoading(false)
        })
    }
  }, [open, tournament])

  // Reset state when dialog closes
  useEffect(() => {
    if (!open) {
      setEntryFee(null)
      setError(null)
      setSuccess(false)
      setIsJoining(false)
    }
  }, [open])

  const handleJoin = async () => {
    if (!tournament || !entryFee) return

    setIsJoining(true)
    setError(null)

    try {
      const joinData: JoinTournamentDto = {}
      
      if (entryFee.requiresPayment) {
        joinData.entryPayment = {
          goldCoins: entryFee.breakdown.goldCoins || 0,
          sweepCoins: entryFee.breakdown.sweepCoins || 0,
        }
      }

      const result = await onConfirm(tournament.id, joinData)
      
      if (result) {
        setSuccess(true)
        // Close dialog after short delay
        setTimeout(() => {
          onOpenChange(false)
        }, 1500)
      }
    } catch (err: any) {
      console.error('[JoinTournamentDialog] Error joining tournament:', err)
      
      // Parse error message
      const message = err.message || 'Failed to join tournament'
      if (message.includes('insufficient') || message.includes('balance')) {
        setError('Insufficient balance to join this tournament')
      } else if (message.includes('already joined') || message.includes('already participating')) {
        setError('You are already participating in this tournament')
      } else if (message.includes('full')) {
        setError('Tournament is full, cannot join')
      } else if (message.includes('not accepting')) {
        setError('Tournament is not accepting new participants')
      } else {
        setError(message)
      }
    } finally {
      setIsJoining(false)
    }
  }

  if (!tournament) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-yellow-500" />
            Join Tournament
          </DialogTitle>
          <DialogDescription>
            {tournament.title}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Loading State */}
          {isLoading && (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <span className="ml-2 text-muted-foreground">Loading entry fee...</span>
            </div>
          )}

          {/* Error State */}
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription className="ml-2">{error}</AlertDescription>
            </Alert>
          )}

          {/* Success State */}
          {success && (
            <Alert className="bg-green-500/10 border-green-500/20">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              <AlertDescription className="ml-2 text-green-600 font-semibold">
                Successfully joined the tournament!
              </AlertDescription>
            </Alert>
          )}

          {/* Entry Fee Display */}
          {!isLoading && entryFee && !success && (
            <div className="space-y-4">
              {/* Entry Cost */}
              <div className="bg-muted/50 rounded-lg p-4">
                <h4 className="text-sm font-medium mb-3">Entry Cost</h4>
                
                {!entryFee.requiresPayment ? (
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="text-lg py-1 px-3">
                      FREE ENTRY
                    </Badge>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {entryFee.breakdown.goldCoins > 0 && (
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-2">
                          <Coins className="h-4 w-4 text-yellow-500" />
                          Gold Coins
                        </span>
                        <span className="font-bold text-yellow-600">
                          {entryFee.breakdown.goldCoins.toLocaleString()} GC
                        </span>
                      </div>
                    )}
                    {entryFee.breakdown.sweepCoins > 0 && (
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-2">
                          <Coins className="h-4 w-4 text-green-500" />
                          Sweep Coins
                        </span>
                        <span className="font-bold text-green-600">
                          {entryFee.breakdown.sweepCoins.toLocaleString()} SC
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Prize Pool Preview */}
              {tournament.prizePoolSummary && (
                <div className="bg-muted/50 rounded-lg p-4">
                  <h4 className="text-sm font-medium mb-3">Prize Pool</h4>
                  <div className="space-y-2">
                    {tournament.prizePoolSummary.totalGoldCoins > 0 && (
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Gold Coins</span>
                        <span className="font-bold text-yellow-600">
                          {tournament.prizePoolSummary.totalGoldCoins.toLocaleString()} GC
                        </span>
                      </div>
                    )}
                    {tournament.prizePoolSummary.totalSweepCoins > 0 && (
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Sweep Coins</span>
                        <span className="font-bold text-green-600">
                          {tournament.prizePoolSummary.totalSweepCoins.toLocaleString()} SC
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Participants */}
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Current Participants</span>
                <span>
                  {tournament.currentParticipants}
                  {tournament.maxParticipants ? ` / ${tournament.maxParticipants}` : ''}
                </span>
              </div>
            </div>
          )}
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isJoining}>
            Cancel
          </Button>
          <Button
            onClick={handleJoin}
            disabled={isLoading || isJoining || success || !!error}
          >
            {isJoining ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Joining...
              </>
            ) : success ? (
              <>
                <CheckCircle2 className="mr-2 h-4 w-4" />
                Joined!
              </>
            ) : (
              'Confirm & Join'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default JoinTournamentDialog
