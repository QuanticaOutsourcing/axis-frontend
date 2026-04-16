"use client"

import { useEffect } from "react"
import { cn } from "@/lib/utils"
import { Coins, Banknote } from "lucide-react"
import { useCoinType } from "@/hooks/use-coin-type"
import { useAppSelector } from "@/lib/redux/hooks"
import { selectGCAmount, selectSCAmount } from "@/lib/redux/slices/walletSlice"

interface CurrencySwitcherProps {
  onCurrencyChange?: (currency: "gold" | "sweepstake") => void
  className?: string
}

export function CurrencySwitcher({
  onCurrencyChange,
  className,
}: CurrencySwitcherProps) {
  const [coinType, setCoinType] = useCoinType()
  const activeCurrency = coinType === "GC" ? "gold" : "sweepstake"
  
  // Get wallet balances from Redux store
  const goldBalance = useAppSelector(selectGCAmount)
  const sweepstakeBalance = useAppSelector(selectSCAmount)
  
  useEffect(() => {
    onCurrencyChange?.(activeCurrency)
  }, [activeCurrency, onCurrencyChange])

  const handleToggle = () => {
    const newCoinType = coinType === "GC" ? "SC" : "GC"
    setCoinType(newCoinType)
  }

  return (
    <div
      className={cn(
        "flex items-center gap-2 mr-2 rounded-lg border border-border/70 dark:border-border bg-card px-2 py-[1px] my-auto shadow-none transition-all duration-200 hover:shadow-md",
        className,
      )}
    >
      {/* Currency balances stacked vertically */}
      <div className="flex flex-col gap-0">
        {/* Gold Coins */}
        <button
          onClick={() => setCoinType("GC")}
          className={cn(
            "flex items-center gap-1.5 rounded px-1 py-0 transition-all duration-200",
            activeCurrency === "gold" ? "bg-amber-500/15 dark:bg-amber-950/30" : "opacity-60 hover:opacity-100",
          )}
        >
          <Coins
            className={cn(
              "h-3 w-3 text-amber-500 transition-transform duration-200",
              activeCurrency === "gold" && "scale-110",
            )}
          />
          <span className="text-[11px] font-medium tabular-nums">GC {goldBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
        </button>

        {/* Sweepstake Coins */}
        <button
          onClick={() => setCoinType("SC")}
          className={cn(
            "flex items-center gap-1.5 rounded px-1 py-0 transition-all duration-200",
            activeCurrency === "sweepstake" ? "bg-emerald-500/12 dark:bg-emerald-950/30" : "opacity-60 hover:opacity-100",
          )}
        >
          <Banknote
            className={cn(
              "h-3 w-3 text-emerald-500 transition-transform duration-200",
              activeCurrency === "sweepstake" && "scale-110",
            )}
          />
          <span className="text-[11px] font-medium tabular-nums">SC {sweepstakeBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
        </button>
      </div>

      <div className="relative flex h-full items-center">
        <button
          onClick={handleToggle}
          className={cn(
            "relative h-7 w-3.5 rounded-full transition-colors duration-300",
            activeCurrency === "gold" ? "bg-amber-200 dark:bg-amber-900/50" : "bg-emerald-200 dark:bg-emerald-900/50",
          )}
          aria-label={`Switch to ${activeCurrency === "gold" ? "sweepstake" : "gold"} coins`}
        >
          <div
            className={cn(
              "absolute left-0.5 h-2.5 w-2.5 rounded-full shadow-sm transition-all duration-300 ease-in-out",
              activeCurrency === "gold" ? "top-0.5 bg-amber-500" : "top-[1rem] bg-emerald-500",
            )}
          />
        </button>
      </div>
    </div>
  )
}

