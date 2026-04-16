# WebSocket Integration Guide — Frontend

## Connection URL

```
wss://orchestrator.aurion.life/ws
```

Nginx proxya `/ws` verso il WebSocket server interno (porta 8081). Non serve aprire porte aggiuntive.

---

## Environment Variable (Next.js)

```env
# .env.local
NEXT_PUBLIC_AGGREGATOR_WS_URL=wss://orchestrator.aurion.life/ws
```

---

## Protocollo

### Step 1 — Connessione e Registrazione

Appena il WebSocket si apre, invia un messaggio `register` entro **30 secondi**:

```json
{
  "type": "register",
  "payload": {
    "userId": "192d7dc9-c73a-4512-8f66-5ec7633acb00"
  }
}
```

Il server risponde con:

```json
{ "type": "register_ack", "payload": { "ok": true } }
```

Se non registri entro 30s, il server chiude la connessione con:

```json
{ "type": "error", "payload": { "code": "REGISTER_TIMEOUT", "message": "Registration timeout (30s)" } }
```

### Step 2 — Ricevi aggiornamenti real-time (Server → Client)

Dopo la registrazione, il server pusha automaticamente questi messaggi:

#### `wallet_update`

Inviato dopo ogni bet, win, o rollback:

```json
{
  "type": "wallet_update",
  "payload": {
    "event": "bet",
    "currency": "GC",
    "balance_cents": 99000,
    "balance": 990.0,
    "balance_before_cents": 100000,
    "balance_before": 1000.0,
    "transaction_id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "timestamp": "2026-02-11T14:30:00Z"
  }
}
```

| Campo                  | Tipo     | Descrizione                                |
| ---------------------- | -------- | ------------------------------------------ |
| `event`                | `string` | `"bet"`, `"win"`, oppure `"rollback"`      |
| `currency`             | `string` | Codice interno: `GC` (Gold), `FC` (Sweep)  |
| `balance_cents`        | `number` | Bilancio dopo l'operazione (in centesimi)  |
| `balance`              | `number` | Bilancio dopo l'operazione (decimale)      |
| `balance_before_cents` | `number` | Bilancio prima dell'operazione (centesimi) |
| `balance_before`       | `number` | Bilancio prima dell'operazione (decimale)  |
| `transaction_id`       | `string` | UUID della transazione                     |
| `timestamp`            | `string` | ISO 8601 timestamp                         |

#### `notification`

Notifiche generiche (promozioni, messaggi di sistema):

```json
{
  "type": "notification",
  "payload": { /* dati notifica */ }
}
```

#### `my_wallets`

Risposta alla richiesta `get_my_wallets`:

```json
{
  "type": "my_wallets",
  "payload": {
    "wallets": [ /* wallet data */ ],
    "wallet_values": [ /* wallet value data */ ]
  }
}
```

#### `connection_replaced`

Inviato alle connessioni precedenti quando un nuovo WebSocket si registra per lo stesso utente:

```json
{
  "type": "connection_replaced",
  "payload": {
    "message": "Another connection opened",
    "reason": "ANOTHER_CONNECTION",
    "timestamp": "2026-02-11T14:30:00Z"
  }
}
```

#### `error`

```json
{
  "type": "error",
  "payload": {
    "code": "MAX_CONNECTIONS",
    "message": "Max connections per user exceeded"
  }
}
```

### Step 3 — Messaggi che puoi inviare (Client → Server)

```json
// Richiedi bilanci wallet
{ "type": "get_my_wallets" }

// Richiedi conteggio notifiche non lette
{ "type": "get_unseen_notifications_count" }

// Segna una notifica come letta
{ "type": "mark_as_seen", "payload": { "notificationId": "uuid-here" } }

// Segna tutte come lette
{ "type": "mark_all_as_seen" }

// Richiedi classifica torneo
{
  "type": "get_tournament_leaderboard",
  "payload": {
    "tournamentId": "uuid-here",
    "limit": 50,
    "offset": 0
  }
}
```

---

## React Hook

```typescript
// hooks/useAggregatorSocket.ts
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
  onConnect?: () => void;
  onDisconnect?: () => void;
}

export function useAggregatorSocket({
  userId,
  onWalletUpdate,
  onNotification,
  onConnect,
  onDisconnect,
}: UseAggregatorSocketOptions) {
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout>>();
  const reconnectAttemptsRef = useRef(0);
  const [isConnected, setIsConnected] = useState(false);

  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) return;

    const ws = new WebSocket(WS_URL);
    wsRef.current = ws;

    ws.onopen = () => {
      reconnectAttemptsRef.current = 0;
      ws.send(JSON.stringify({
        type: 'register',
        payload: { userId },
      }));
    };

    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        switch (msg.type) {
          case 'register_ack':
            setIsConnected(true);
            onConnect?.();
            break;
          case 'wallet_update':
            onWalletUpdate?.(msg.payload);
            break;
          case 'notification':
            onNotification?.(msg.payload);
            break;
          case 'connection_replaced':
            console.warn('[WS] Connection replaced by another tab');
            break;
          case 'error':
            console.error('[WS] Server error:', msg.payload);
            break;
          default:
            console.log('[WS] Unknown message:', msg.type, msg.payload);
        }
      } catch (e) {
        console.error('[WS] Parse error:', e);
      }
    };

    ws.onclose = () => {
      setIsConnected(false);
      onDisconnect?.();
      // Exponential backoff: 1s, 2s, 4s, 8s, max 30s
      const delay = Math.min(1000 * Math.pow(2, reconnectAttemptsRef.current), 30000);
      reconnectAttemptsRef.current++;
      reconnectTimeoutRef.current = setTimeout(connect, delay);
    };

    ws.onerror = (err) => {
      console.error('[WS] Connection error:', err);
      ws.close();
    };
  }, [userId, onWalletUpdate, onNotification, onConnect, onDisconnect]);

  useEffect(() => {
    if (!userId) return;
    connect();
    return () => {
      clearTimeout(reconnectTimeoutRef.current);
      wsRef.current?.close();
    };
  }, [userId, connect]);

  const requestWallets = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'get_my_wallets' }));
    }
  }, []);

  return { isConnected, requestWallets };
}
```

---

## Componente Wallet Balance

```tsx
// components/WalletBalance.tsx
'use client';

import { useState, useCallback } from 'react';
import { useAggregatorSocket, WalletUpdate } from '@/hooks/useAggregatorSocket';

interface Props {
  userId: string;
  initialBalanceGC?: number;
  initialBalanceSC?: number;
}

export default function WalletBalance({
  userId,
  initialBalanceGC = 0,
  initialBalanceSC = 0,
}: Props) {
  const [balanceGC, setBalanceGC] = useState(initialBalanceGC);
  const [balanceSC, setBalanceSC] = useState(initialBalanceSC);

  const handleWalletUpdate = useCallback((update: WalletUpdate) => {
    console.log(`[Wallet] ${update.event}: ${update.balance} ${update.currency}`);
    if (update.currency === 'GC') {
      setBalanceGC(update.balance);
    } else if (update.currency === 'FC' || update.currency === 'SC') {
      setBalanceSC(update.balance);
    }
  }, []);

  const { isConnected } = useAggregatorSocket({
    userId,
    onWalletUpdate: handleWalletUpdate,
    onConnect: () => console.log('[WS] Connected'),
    onDisconnect: () => console.log('[WS] Disconnected'),
  });

  return (
    <div className="flex items-center gap-4">
      <div className="flex items-center gap-1">
        <span className="text-yellow-500 font-bold">GC</span>
        <span>{balanceGC.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
      </div>
      <div className="flex items-center gap-1">
        <span className="text-green-500 font-bold">SC</span>
        <span>{balanceSC.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
      </div>
      <span
        className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}
        title={isConnected ? 'Connected' : 'Disconnected'}
      />
    </div>
  );
}
```

---

## Quick Test (Console del Browser)

Per testare senza integrare nel frontend, apri la console e incolla:

```javascript
const ws = new WebSocket('wss://orchestrator.aurion.life/ws');

ws.onopen = () => {
  console.log('Connected, registering...');
  ws.send(JSON.stringify({
    type: 'register',
    payload: { userId: '192d7dc9-c73a-4512-8f66-5ec7633acb00' } // <-- il tuo user id
  }));
};

ws.onmessage = (e) => {
  const msg = JSON.parse(e.data);
  console.log(`[${msg.type}]`, msg.payload);
};

ws.onclose = () => console.log('Disconnected');
ws.onerror = (e) => console.error('Error:', e);
```

Poi apri il gioco Spadegaming, piazza una bet, e dovresti vedere:

```
Connected, registering...
[register_ack] { ok: true }
[wallet_update] { event: "bet", currency: "GC", balance: 990.0, ... }
[wallet_update] { event: "win", currency: "GC", balance: 1050.0, ... }
```

Per richiedere i wallet manualmente:

```javascript
ws.send(JSON.stringify({ type: 'get_my_wallets' }));
```

---

## Currency Mapping

Il WebSocket usa i codici **interni** del database, non quelli di Spadegaming:

| Codice WS | Codice Spadegaming | Display     |
| --------- | ------------------ | ----------- |
| `GC`      | `GCC`              | Gold Coins  |
| `FC`      | `SCC`              | Sweep Coins |

---

## Limiti e Comportamento

| Parametro                   | Valore                         |
| --------------------------- | ------------------------------ |
| Max connessioni per utente  | 5                              |
| Timeout registrazione       | 30 secondi                     |
| Reconnect automatico (hook) | Exponential backoff (1s → 30s) |
| Keep-alive                  | Ping/Pong nativo WebSocket     |
| Proxy timeout (Nginx)       | 86400s (24h)                   |

---

## Architettura

```
Browser
  │
  ├── HTTPS (443) ──> Nginx ──> Rust HTTP API (127.0.0.1:8080)
  │                     │
  └── WSS /ws (443) ──> Nginx ──> Rust WS Server (127.0.0.1:8081)
                                     │
                                     ├── register → register_ack
                                     ├── wallet_update (after bet/win/rollback)
                                     ├── notification
                                     └── my_wallets (on request)
```

---

## Checklist Integrazione

- [ ] Aggiungi `NEXT_PUBLIC_AGGREGATOR_WS_URL=wss://orchestrator.aurion.life/ws` a `.env.local`
- [ ] Crea `hooks/useAggregatorSocket.ts`
- [ ] Crea componente `WalletBalance` con aggiornamenti real-time
- [ ] Testa dalla console del browser con lo snippet sopra
- [ ] Verifica `register_ack` ricevuto
- [ ] Verifica `wallet_update` ricevuto durante il gioco
- [ ] Gestisci `connection_replaced` per multi-tab