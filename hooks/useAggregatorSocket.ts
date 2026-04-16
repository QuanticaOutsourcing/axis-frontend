'use client';

import { useEffect, useRef, useCallback, useState } from 'react';

const WS_URL = process.env.NEXT_PUBLIC_AGGREGATOR_WS_URL || 'wss://orchestrator.aurion.life/ws';

export interface WalletUpdate {
  event: 'bet' | 'win' | 'rollback';
  currency: string;
  balance_cents: number;
  balance: number;
  balance_before_cents: number;
  balance_before: number;
  transaction_id: string;
  timestamp: string;
}

interface UseAggregatorSocketOptions {
  userId: string;
  onWalletUpdate?: (update: WalletUpdate) => void;
  onNotification?: (notification: any) => void;
  onWallets?: (payload: any) => void;
  onConnect?: () => void;
  onDisconnect?: () => void;
  onConnectionReplaced?: () => void;
}

export function useAggregatorSocket({
  userId,
  onWalletUpdate,
  onNotification,
  onWallets,
  onConnect,
  onDisconnect,
  onConnectionReplaced,
}: UseAggregatorSocketOptions) {
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout>>();
  const reconnectAttemptsRef = useRef(0);
  const [isConnected, setIsConnected] = useState(false);

  // Store callbacks in refs to avoid reconnect on callback change
  const callbacksRef = useRef({
    onWalletUpdate,
    onNotification,
    onWallets,
    onConnect,
    onDisconnect,
    onConnectionReplaced,
  });
  callbacksRef.current = {
    onWalletUpdate,
    onNotification,
    onWallets,
    onConnect,
    onDisconnect,
    onConnectionReplaced,
  };

  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) return;

    console.log('[AggregatorWS] Connecting to', WS_URL);
    const ws = new WebSocket(WS_URL);
    wsRef.current = ws;

    ws.onopen = () => {
      console.log('[AggregatorWS] Connected, registering userId:', userId);
      reconnectAttemptsRef.current = 0;
      ws.send(JSON.stringify({
        type: 'register',
        payload: { userId },
      }));
    };

    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        const cb = callbacksRef.current;

        switch (msg.type) {
          case 'register_ack':
            console.log('[AggregatorWS] Registered');
            setIsConnected(true);
            cb.onConnect?.();
            break;

          case 'wallet_update':
            cb.onWalletUpdate?.(msg.payload);
            break;

          case 'my_wallets':
            cb.onWallets?.(msg.payload);
            break;

          case 'notification':
            cb.onNotification?.(msg.payload);
            break;

          case 'connection_replaced':
            console.warn('[AggregatorWS] Connection replaced by another tab');
            cb.onConnectionReplaced?.();
            break;

          case 'error':
            console.error('[AggregatorWS] Server error:', msg.payload);
            break;

          default:
            console.log('[AggregatorWS] Message:', msg.type, msg.payload);
        }
      } catch (e) {
        console.error('[AggregatorWS] Parse error:', e);
      }
    };

    ws.onclose = () => {
      setIsConnected(false);
      callbacksRef.current.onDisconnect?.();
      // Exponential backoff: 1s, 2s, 4s, 8s, max 30s
      const delay = Math.min(1000 * Math.pow(2, reconnectAttemptsRef.current), 30000);
      reconnectAttemptsRef.current++;
      console.log(`[AggregatorWS] Disconnected, reconnecting in ${delay}ms`);
      reconnectTimeoutRef.current = setTimeout(connect, delay);
    };

    ws.onerror = (err) => {
      console.error('[AggregatorWS] Error:', err);
      ws.close();
    };
  }, [userId]);

  // Connect when userId is available, cleanup on unmount
  useEffect(() => {
    if (!userId) return;
    connect();
    return () => {
      clearTimeout(reconnectTimeoutRef.current);
      wsRef.current?.close();
      wsRef.current = null;
    };
  }, [userId, connect]);

  // Send: request wallet balances
  const requestWallets = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'get_my_wallets' }));
    }
  }, []);

  // Send: request unseen notifications count
  const requestUnseenCount = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'get_unseen_notifications_count' }));
    }
  }, []);

  // Send: mark notification as seen
  const markAsSeen = useCallback((notificationId: string) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: 'mark_as_seen',
        payload: { notificationId },
      }));
    }
  }, []);

  // Send: mark all notifications as seen
  const markAllAsSeen = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'mark_all_as_seen' }));
    }
  }, []);

  // Send: get tournament leaderboard
  const requestLeaderboard = useCallback((tournamentId: string, limit = 50, offset = 0) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: 'get_tournament_leaderboard',
        payload: { tournamentId, limit, offset },
      }));
    }
  }, []);

  return {
    isConnected,
    requestWallets,
    requestUnseenCount,
    markAsSeen,
    markAllAsSeen,
    requestLeaderboard,
  };
}
