"use client"

import { useState } from "react"
import { cn } from "@/lib/utils"
import { Coins, Banknote } from "lucide-react"

type CoinType = "GC" | "SC"

interface CoinBalanceSwitchProps {
  gcBalance?: number
  scBalance?: number
  className?: string
  onCoinTypeChange?: (coinType: CoinType) => void
}

export function CoinBalanceSwitch({ 
  gcBalance = 5000, 
  scBalance = 2.00,
  className,
  onCoinTypeChange
}: CoinBalanceSwitchProps) {
  const [selectedCoin, setSelectedCoin] = useState<CoinType>("GC")

  const handleCoinSelect = (coinType: CoinType) => {
    setSelectedCoin(coinType)
    onCoinTypeChange?.(coinType)
  }

  return (
    <div className={cn("flex items-center gap-2", className)}>
      {/* GC Balance */}
      <button
        onClick={() => handleCoinSelect("GC")}
        className={cn(
          "flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 transition-all",
          "hover:scale-105 active:scale-95",
          selectedCoin === "GC"
            ? "bg-amber-500/20 dark:bg-amber-500/20 border-2 border-amber-500/50 shadow-sm"
            : "bg-muted/30 dark:bg-muted/20 border border-border/30 grayscale opacity-40 hover:grayscale-0 hover:opacity-70"
        )}
        aria-label="Select Gold Coins"
      >
        <Coins className="w-4 h-4 shrink-0" />
        <div className="flex items-baseline gap-1 leading-none">
          <span className={cn(
            "text-xs font-bold",
            selectedCoin === "GC" 
              ? "text-amber-700 dark:text-amber-400" 
              : "text-muted-foreground"
          )}>
            GC
          </span>
          <span className={cn(
            "text-sm font-bold font-mono",
            selectedCoin === "GC"
              ? "text-amber-800 dark:text-amber-300"
              : "text-muted-foreground"
          )}>
            {gcBalance.toLocaleString('en-US', { 
              minimumFractionDigits: 0,
              maximumFractionDigits: 0 
            })}
          </span>
        </div>
      </button>

      {/* SC Balance */}
      <button
        onClick={() => handleCoinSelect("SC")}
        className={cn(
          "flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 transition-all",
          "hover:scale-105 active:scale-95",
          selectedCoin === "SC"
            ? "bg-emerald-500/20 dark:bg-emerald-500/20 border-2 border-emerald-500/50 shadow-sm"
            : "bg-muted/30 dark:bg-muted/20 border border-border/30 grayscale opacity-40 hover:grayscale-0 hover:opacity-70"
        )}
        aria-label="Select Sweepstake Coins"
      >
        <Banknote className="w-4 h-4 shrink-0" />
        <div className="flex items-baseline gap-1 leading-none">
          <span className={cn(
            "text-xs font-bold",
            selectedCoin === "SC" 
              ? "text-emerald-700 dark:text-emerald-400" 
              : "text-muted-foreground"
          )}>
            SC
          </span>
          <span className={cn(
            "text-sm font-bold font-mono",
            selectedCoin === "SC"
              ? "text-emerald-800 dark:text-emerald-300"
              : "text-muted-foreground"
          )}>
            {scBalance.toLocaleString('en-US', { 
              minimumFractionDigits: 2,
              maximumFractionDigits: 2 
            })}
          </span>
        </div>
      </button>
    </div>
  )
}

