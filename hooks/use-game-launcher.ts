"use client"

import { useCallback, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { useCoinType } from "@/hooks/use-coin-type"
import { UserRewardsApi } from "corebridge"
import { useAppDispatch } from "@/lib/redux/hooks"
import { setActiveGame } from "@/lib/redux/slices/gameSlice"

export type GameType = "slots" | "table" | "arcade"

interface FreeSpinModalState {
  isOpen: boolean
  gameName: string
  onConfirm: () => void
}

function getGameRoute(gameId: string, type?: GameType): string {
  switch (type) {
    case "table":
      return `/table-games/${gameId}`
    case "arcade":
      return `/arcade/${gameId}`
    default:
      return `/slots/${gameId}`
  }
}

export function useGameLauncher() {
  const router = useRouter()
  const { user, isAuthenticated } = useAuth()
  const [coinType, setCoinType] = useCoinType()
  const dispatch = useAppDispatch()
  const [modalState, setModalState] = useState<FreeSpinModalState>({
    isOpen: false,
    gameName: "",
    onConfirm: () => {},
  })

  const openGame = useCallback(
    (gameId: string, gameName?: string, trackingCurrencyOverride?: string, provider?: string, imageUrl?: string, type?: GameType) => {
      dispatch(setActiveGame({
        id: gameId,
        title: gameName || gameId,
        provider: provider || 'unknown',
        imageUrl: imageUrl,
        type: type,
      }))

      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("casino:close-panels"))
      }

      router.push(getGameRoute(gameId, type))
    },
    [router, dispatch]
  )

  const launchGame = useCallback(
    async (gameId: string, gameName?: string, provider?: string, imageUrl?: string, type?: GameType) => {
      if (!isAuthenticated || !user) {
        openGame(gameId, gameName, undefined, provider, imageUrl, type)
        return
      }

      if (coinType === "FC") {
        openGame(gameId, gameName, undefined, provider, imageUrl, type)
        return
      }

      try {
        const freeSpinsRewards = await UserRewardsApi.getMyAvailableFreeSpins()

        const freeSpins =
          freeSpinsRewards?.map((reward) => ({
            gameGuid: reward.game_guid,
            gameId: reward.reward_data?.game_id,
            gameName: reward.game_name,
            remainingSpins: reward.remaining_spins || 0,
          })) || []

        const matchingFs = freeSpins?.find(
          (fs) =>
            fs.remainingSpins > 0 &&
            (fs.gameGuid === gameId || fs.gameId === gameId)
        )

        if (matchingFs) {
          setModalState({
            isOpen: true,
            gameName: gameName || matchingFs.gameName || "this game",
            onConfirm: () => {
              setCoinType("FC")
              openGame(gameId, gameName, "FC", provider, imageUrl, type)
              setModalState((prev) => ({ ...prev, isOpen: false }))
            },
          })
          return
        }

        openGame(gameId, gameName, undefined, provider, imageUrl, type)
      } catch (error) {
        console.error("Error checking free spins:", error)
        openGame(gameId, gameName, undefined, provider, imageUrl, type)
      }
    },
    [isAuthenticated, user, coinType, openGame, setCoinType]
  )

  const closeModal = useCallback(() => {
    setModalState((prev) => ({ ...prev, isOpen: false }))
  }, [])

  return {
    launchGame,
    openGame,
    modalState,
    closeModal,
  }
}
