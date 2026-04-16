'use client';

import { useAppSelector } from '@/lib/redux/hooks';
import { selectGCAmount, selectSCAmount } from '@/lib/redux/slices/walletSlice';
import Image from 'next/image';

interface WalletDisplayProps {
  showGC?: boolean;
  showSC?: boolean;
  className?: string;
  compact?: boolean;
}

export function WalletDisplay({ 
  showGC = true, 
  showSC = true, 
  className = '',
  compact = false 
}: WalletDisplayProps) {
  const gcAmount = useAppSelector(selectGCAmount);
  const scAmount = useAppSelector(selectSCAmount);

  const formatAmount = (amount: number) => {
    if (amount >= 1000000) {
      return `${(amount / 1000000).toFixed(1)}M`;
    }
    if (amount >= 1000) {
      return `${(amount / 1000).toFixed(1)}K`;
    }
    return amount.toLocaleString();
  };

  if (compact) {
    return (
      <div className={`flex items-center gap-3 ${className}`}>
        {showGC && (
          <div className="flex items-center gap-1">
            <Image src="/gold-coin.svg" alt="GC" width={20} height={20} />
            <span className="font-semibold text-sm">{formatAmount(gcAmount)}</span>
          </div>
        )}
        {showSC && (
          <div className="flex items-center gap-1">
            <Image src="/sweeps-coin.svg" alt="SC" width={20} height={20} />
            <span className="font-semibold text-sm">{formatAmount(scAmount)}</span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={`flex items-center gap-4 ${className}`}>
      {showGC && (
        <div className="flex items-center gap-2 bg-yellow-500/10 rounded-full px-3 py-1.5">
          <Image src="/gold-coin.svg" alt="Gold Coins" width={24} height={24} />
          <div className="flex flex-col">
            <span className="text-xs text-muted-foreground">GC</span>
            <span className="font-bold text-yellow-500">{formatAmount(gcAmount)}</span>
          </div>
        </div>
      )}
      {showSC && (
        <div className="flex items-center gap-2 bg-green-500/10 rounded-full px-3 py-1.5">
          <Image src="/sweeps-coin.svg" alt="Sweep Coins" width={24} height={24} />
          <div className="flex flex-col">
            <span className="text-xs text-muted-foreground">SC</span>
            <span className="font-bold text-green-500">{formatAmount(scAmount)}</span>
          </div>
        </div>
      )}
    </div>
  );
}
