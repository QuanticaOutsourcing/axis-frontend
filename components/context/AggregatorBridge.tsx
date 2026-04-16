'use client';

import { useCallback } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useAppDispatch } from '@/lib/redux/hooks';
import { setGCAmount, setSCAmount } from '@/lib/redux/slices/walletSlice';
import { useAggregatorSocket, WalletUpdate } from '@/hooks/useAggregatorSocket';
import { toast } from 'sonner';

/**
 * AggregatorBridge
 * 
 * Connects the Rust aggregator WebSocket to Redux.
 * Receives real-time wallet_update events (bet/win/rollback) during gameplay
 * and updates GC/SC balances in the Redux store.
 * 
 * Mount this once inside AppProviders (within ReduxProvider + AuthProvider).
 */
export function AggregatorBridge() {
  const { user, isAuthenticated } = useAuth();
  const dispatch = useAppDispatch();

  const userId = isAuthenticated && user?.id ? String(user.id) : '';

  // wallet_update → Redux
  const handleWalletUpdate = useCallback((update: WalletUpdate) => {
    console.log(`[AggregatorBridge] ${update.event}: ${update.balance} ${update.currency}`);

    if (update.currency === 'GC') {
      dispatch(setGCAmount(update.balance));
    } else if (update.currency === 'FC' || update.currency === 'SC') {
      dispatch(setSCAmount(update.balance));
    }
  }, [dispatch]);

  // my_wallets response → Redux (sum available + redeemable)
  const handleWallets = useCallback((payload: any) => {
    if (!payload?.wallet_values) return;

    for (const wv of payload.wallet_values) {
      const total = (wv.available ?? 0) + (wv.redeemable ?? 0);
      const amount = total > 0 ? total : (wv.balance ?? 0);

      if (wv.currency === 'GC' || wv.currency === 'GCC') {
        dispatch(setGCAmount(amount));
      } else if (wv.currency === 'FC' || wv.currency === 'SC' || wv.currency === 'SCC') {
        dispatch(setSCAmount(amount));
      }
    }
  }, [dispatch]);

  // connection_replaced → notify user
  const handleConnectionReplaced = useCallback(() => {
    toast.warning('Session active in another tab', {
      description: 'Real-time updates moved to the other tab.',
      duration: 5000,
    });
  }, []);

  useAggregatorSocket({
    userId,
    onWalletUpdate: handleWalletUpdate,
    onWallets: handleWallets,
    onConnectionReplaced: handleConnectionReplaced,
  });

  // No UI — this is a pure bridge
  return null;
}
