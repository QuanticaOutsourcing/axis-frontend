'use client';

import { useEffect, useRef } from 'react';
import { toast } from 'sonner';
import { useAppDispatch } from '@/lib/redux/hooks';
import { setGCAmount, setSCAmount, setWalletBalances } from '@/lib/redux/slices/walletSlice';
import { addNotification, setUnseenCount, setConnectionStatus } from '@/lib/redux/slices/notificationSlice';
import {
  addPromotion,
  updatePromotion,
  setRealtimeCampaign,
  type UserPromotion,
  type CampaignMessage,
} from '@/lib/redux/slices/promotionSlice';
import {
  useRealtime,
  useRealtimeWalletUpdates,
  useRealtimeMyWallets,
  useRealtimeNotifications,
  useRealtimeUnseenCount,
  useRealtimeRaw,
} from 'corebridge/realtime';

/**
 * RealtimeBridge - Connects WebSocket events to Redux store
 * This is an invisible component that syncs realtime updates with Redux
 */
export function RealtimeBridge() {
  const dispatch = useAppDispatch();
  const { client, isConnected, requestMyWallets, requestUnseen } = useRealtime();
  const prevConnected = useRef<boolean | null>(null);

  // Track connection status in Redux with detailed logging
  useEffect(() => {
    // Log connection state changes
    if (prevConnected.current !== isConnected) {
      if (isConnected) {
        console.log('[RealtimeBridge] ✅ WebSocket CONNECTED');
        console.log('[RealtimeBridge] → Client:', client ? 'available' : 'null');
        console.log('[RealtimeBridge] → Socket ID:', (client as any)?.id || 'unknown');
      } else {
        if (prevConnected.current === true) {
          console.log('[RealtimeBridge] ❌ WebSocket DISCONNECTED');
        } else {
          console.log('[RealtimeBridge] ⏳ WebSocket not connected yet...');
        }
      }
      prevConnected.current = isConnected;
    }

    dispatch(setConnectionStatus(isConnected));
    
    // When connected, request initial data
    if (isConnected && client) {
      console.log('[RealtimeBridge] 📡 Requesting initial data...');
      console.log('[RealtimeBridge] → requestMyWallets()');
      requestMyWallets();
      console.log('[RealtimeBridge] → requestUnseen()');
      requestUnseen();
    }
  }, [isConnected, client, dispatch, requestMyWallets, requestUnseen]);

  // Log client events when available
  useEffect(() => {
    if (!client) {
      console.log('[RealtimeBridge] 🔄 Waiting for WebSocket client...');
      return;
    }

    console.log('[RealtimeBridge] 🎯 WebSocket client ready, setting up event listeners...');

    const socket = client as any;
    
    // Connection events
    const onConnect = () => {
      console.log('[RealtimeBridge] 🟢 Socket.IO: connect event');
      console.log('[RealtimeBridge] → Socket ID:', socket.id);
    };

    const onDisconnect = (reason: string) => {
      console.log('[RealtimeBridge] 🔴 Socket.IO: disconnect event');
      console.log('[RealtimeBridge] → Reason:', reason);
    };

    const onConnectError = (error: Error) => {
      console.error('[RealtimeBridge] ⚠️ Socket.IO: connect_error');
      console.error('[RealtimeBridge] → Error:', error.message);
      console.error('[RealtimeBridge] → Full error:', error);
    };

    const onReconnect = (attemptNumber: number) => {
      console.log('[RealtimeBridge] 🔄 Socket.IO: reconnect');
      console.log('[RealtimeBridge] → Attempt:', attemptNumber);
    };

    const onReconnectAttempt = (attemptNumber: number) => {
      console.log('[RealtimeBridge] 🔄 Socket.IO: reconnect_attempt #', attemptNumber);
    };

    const onReconnectError = (error: Error) => {
      console.error('[RealtimeBridge] ⚠️ Socket.IO: reconnect_error');
      console.error('[RealtimeBridge] → Error:', error.message);
    };

    const onReconnectFailed = () => {
      console.error('[RealtimeBridge] 💀 Socket.IO: reconnect_failed - giving up');
    };

    // Attach listeners
    if (socket.on) {
      socket.on('connect', onConnect);
      socket.on('disconnect', onDisconnect);
      socket.on('connect_error', onConnectError);
      socket.on('reconnect', onReconnect);
      socket.on('reconnect_attempt', onReconnectAttempt);
      socket.on('reconnect_error', onReconnectError);
      socket.on('reconnect_failed', onReconnectFailed);

      // Cleanup
      return () => {
        socket.off('connect', onConnect);
        socket.off('disconnect', onDisconnect);
        socket.off('connect_error', onConnectError);
        socket.off('reconnect', onReconnect);
        socket.off('reconnect_attempt', onReconnectAttempt);
        socket.off('reconnect_error', onReconnectError);
        socket.off('reconnect_failed', onReconnectFailed);
      };
    }
  }, [client]);

  // === WALLET UPDATES (singoli aggiornamenti) ===
  useRealtimeWalletUpdates((w) => {
    console.log('[RealtimeBridge] Wallet update:', w);
    
    if (w.currencyName === 'GC') {
      dispatch(setGCAmount(w.newBalance));
    } else if (w.currencyName === 'FC' || w.currencyName === 'SC') {
      dispatch(setSCAmount(w.newBalance));
    }

    // Show toast for balance changes
    if (w.change && w.change > 0) {
      toast.success(`+${w.change.toLocaleString()} ${w.currencyName}!`);
    }
  }, [dispatch]);

  // === MY WALLETS (snapshot completo) ===
  useRealtimeMyWallets((payload) => {
    console.log('[RealtimeBridge] My wallets snapshot:', payload);
    
    const gcWallet = payload.wallet_values.find(
      (wv) => wv.currency?.name === 'GC'
    );
    const scWallet = payload.wallet_values.find(
      (wv) => wv.currency?.name === 'FC' || wv.currency?.name === 'SC'
    );

    // Sum available + redeemable for total balance
    const gcAmount = (gcWallet?.value || 0) + (gcWallet?.redeemable || 0);
    const scAmount = (scWallet?.value || 0) + (scWallet?.redeemable || 0);

    console.log('[RealtimeBridge] Setting wallet balances:', { gc: gcAmount, sc: scAmount });
    dispatch(setWalletBalances({ gc: gcAmount, sc: scAmount }));
  }, [dispatch]);

  // === NOTIFICATIONS ===
  useRealtimeNotifications((notification) => {
    console.log('[RealtimeBridge] Notification:', notification);
    
    dispatch(addNotification({
      id: notification.id,
      title: notification.title,
      message: notification.message,
      type: (notification.type as 'info' | 'success' | 'warning' | 'error') || 'info',
      timestamp: notification.createdAt,
      data: notification.data,
    }));
    
    // Show toast for important notifications
    if (notification.type === 'success') {
      toast.success(notification.message);
    } else if (notification.type === 'error') {
      toast.error(notification.message);
    } else if (notification.type === 'warning') {
      toast.warning(notification.message);
    }
  }, [dispatch]);

  // === UNSEEN COUNT ===
  useRealtimeUnseenCount((count) => {
    const unseenCount = typeof count === 'number' ? count : (count as any).count || 0;
    dispatch(setUnseenCount(unseenCount));
  }, [dispatch]);

  // === PROMOTION / CAMPAIGN EVENTS ===
  // The backend pushes promotion events as raw messages with specific types.
  // We intercept them here and dispatch to the promotion slice.
  useRealtimeRaw((message) => {
    const type = (message as any).type;
    const payload = (message as any).payload;

    if (type === 'promotion_granted' && payload) {
      console.log('[RealtimeBridge] Promotion granted:', payload);
      const promo: UserPromotion = {
        id: payload.id || payload.userPromotionId,
        promotionId: payload.promotionId,
        title: payload.title || 'New Promotion',
        subtitle: payload.subtitle || null,
        description: payload.description || null,
        image: payload.image || null,
        type: payload.type || 'STANDARD',
        givenAt: payload.givenAt || new Date().toISOString(),
        seenAt: null,
        acceptedAt: null,
        expiresAt: payload.expiresAt || null,
        redeemedAt: null,
        isExpired: false,
        grantNode: payload.grantNode,
        ctaText: payload.ctaText || null,
        ctaHref: payload.ctaHref || null,
      };
      dispatch(addPromotion(promo));
    }

    if (type === 'promotion_updated' && payload) {
      console.log('[RealtimeBridge] Promotion updated:', payload);
      dispatch(updatePromotion({
        id: payload.id || payload.userPromotionId,
        changes: payload.changes || {},
      }));
    }

    if (type === 'campaign_delivered' && payload) {
      console.log('[RealtimeBridge] Campaign delivered:', payload);
      const campaign: CampaignMessage = {
        id: payload.id || payload.campaignId || crypto.randomUUID(),
        title: payload.title || 'Special Offer',
        body: payload.body || payload.message || '',
        ctaText: payload.ctaText,
        ctaHref: payload.ctaHref,
        image: payload.image,
        timestamp: payload.timestamp || new Date().toISOString(),
      };
      dispatch(setRealtimeCampaign(campaign));
    }
  }, [dispatch]);

  return null; // Invisible component
}
