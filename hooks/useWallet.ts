'use client';

import { useCallback, useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '@/lib/redux/hooks';
import { 
  selectGCAmount, 
  selectSCAmount, 
  selectWallet,
  setGCAmount,
  setSCAmount,
  setWalletBalances,
  setError 
} from '@/lib/redux/slices/walletSlice';
import { WalletValuesApi } from 'corebridge';

export function useWallet() {
  const dispatch = useAppDispatch();
  const gcAmount = useAppSelector(selectGCAmount);
  const scAmount = useAppSelector(selectSCAmount);
  const wallet = useAppSelector(selectWallet);
  const [isLoading, setIsLoading] = useState(false);

  // Load wallet balances from API
  const loadWallet = useCallback(async () => {
    setIsLoading(true);
    try {
      const walletValues = await WalletValuesApi.findMyWalletValues();
      
      // Find GC (Gold Coins)
      const gcWallet = walletValues.find(v => v.currency?.name === 'GC');
      const gcBalance = (gcWallet?.value || 0) + (gcWallet?.redeemable || 0);
      
      // Find SC/FC (Sweep Coins)
      const scWallet = walletValues.find(v => v.currency?.name === 'FC' || v.currency?.name === 'SC');
      const scBalance = (scWallet?.value || 0) + (scWallet?.redeemable || 0);
      
      dispatch(setWalletBalances({ gc: gcBalance, sc: scBalance }));
      dispatch(setError(null));
    } catch (error) {
      console.error('Failed to load wallet balances:', error);
      dispatch(setError('Failed to load wallet'));
    } finally {
      setIsLoading(false);
    }
  }, [dispatch]);

  return {
    gcAmount,
    scAmount,
    wallet,
    isLoading,
    loadWallet,
  };
}
