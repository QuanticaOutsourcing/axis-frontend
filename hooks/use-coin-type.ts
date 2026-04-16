import { useState, useEffect } from "react"

type CoinType = "GC" | "SC"

const COIN_TYPE_KEY = "cool-casino-coin-type"

// Custom event for cross-component synchronization
const COIN_TYPE_EVENT = "coin-type-change"

export function useCoinType() {
  const [coinType, setCoinTypeState] = useState<CoinType>(() => {
    // Initialize from localStorage on mount
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem(COIN_TYPE_KEY)
      return (stored as CoinType) || "GC"
    }
    return "GC"
  })

  // Listen for changes from other components
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === COIN_TYPE_KEY && e.newValue) {
        setCoinTypeState(e.newValue as CoinType)
      }
    }

    const handleCustomEvent = (e: Event) => {
      const customEvent = e as CustomEvent<CoinType>
      setCoinTypeState(customEvent.detail)
    }

    window.addEventListener("storage", handleStorageChange)
    window.addEventListener(COIN_TYPE_EVENT, handleCustomEvent)

    return () => {
      window.removeEventListener("storage", handleStorageChange)
      window.removeEventListener(COIN_TYPE_EVENT, handleCustomEvent)
    }
  }, [])

  const setCoinType = (newCoinType: CoinType) => {
    setCoinTypeState(newCoinType)
    localStorage.setItem(COIN_TYPE_KEY, newCoinType)
    
    // Dispatch custom event to sync across components in the same tab
    window.dispatchEvent(
      new CustomEvent(COIN_TYPE_EVENT, { detail: newCoinType })
    )
  }

  return [coinType, setCoinType] as const
}

