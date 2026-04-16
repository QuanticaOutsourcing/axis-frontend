# Frontend Integration Guide — Sweep Orchestrator

## Overview

The Sweep Orchestrator (Rust aggregator) handles game provider integration, wallet operations, and session authentication. The frontend (Next.js) communicates with it via a **reverse proxy** to avoid CORS issues and keep cookies flowing correctly.

## Architecture

```
Browser ──cookie──> Next.js ──proxy──> Rust Aggregator ──> Spadegaming / Hub88 / etc.
                    (port 3000)        (stage.aurion.life)
```

---

## 1. Next.js Reverse Proxy Setup

### Option A — `next.config.js` rewrites (simplest)

```js
// next.config.js
/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return [
      {
        source: '/aggregator/:path*',
        destination: 'https://stage.aurion.life/:path*',
      },
    ];
  },
};

module.exports = nextConfig;
```

> Cookies are forwarded automatically. All calls to `/aggregator/...` are proxied to the aggregator.

### Option B — API Route handler (more control)

Create `app/api/aggregator/[...path]/route.ts`:

```ts
// app/api/aggregator/[...path]/route.ts
import { NextRequest, NextResponse } from 'next/server';

const AGGREGATOR_URL = process.env.AGGREGATOR_URL || 'https://stage.aurion.life';

export async function POST(
  request: NextRequest,
  { params }: { params: { path: string[] } }
) {
  const path = params.path.join('/');
  const body = await request.text();

  const response = await fetch(`${AGGREGATOR_URL}/${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      // Forward the session cookie
      Cookie: request.headers.get('cookie') || '',
    },
    body,
  });

  const data = await response.json();
  return NextResponse.json(data, { status: response.status });
}

export async function GET(
  request: NextRequest,
  { params }: { params: { path: string[] } }
) {
  const path = params.path.join('/');

  const response = await fetch(`${AGGREGATOR_URL}/${path}`, {
    headers: {
      Cookie: request.headers.get('cookie') || '',
    },
  });

  const data = await response.json();
  return NextResponse.json(data, { status: response.status });
}
```

### Environment Variable

```env
# .env.local
AGGREGATOR_URL=https://stage.aurion.life
```

---

## 2. Authentication

L'aggregator autentica le richieste tramite il cookie `session_id` che il browser invia automaticamente.

| Metodo       | Header / Cookie                      |
| ------------ | ------------------------------------ |
| **Cookie**   | `Cookie: session_id=<session_id>`    |
| **Bearer**   | `Authorization: Bearer <session_id>` |

Il cookie viene settato da NestJS al login. L'aggregator lo legge e risolve la sessione (Redis cache → Aurora DB fallback).

**Errori di autenticazione:**

| Status | Significato              |
| ------ | ------------------------ |
| 401    | Sessione mancante/scaduta |
| 403    | Account bloccato/sospeso  |

---

## 3. Endpoints

### 3.1 Game URL — Genera il link per aprire un gioco

```
POST /api/v1/game/url
```

**Richiede autenticazione** (cookie `session_id`).

**Request body:**

```json
{
  "provider_id": "spadegaming",
  "game_code": "S-FS02",
  "currency": "GCC",
  "language": "en_US"
}
```

| Campo         | Tipo     | Required | Descrizione                              |
| ------------- | -------- | -------- | ---------------------------------------- |
| `provider_id` | `string` | si       | ID del provider (`spadegaming`, `hub88`)  |
| `game_code`   | `string` | si       | Codice del gioco                         |
| `currency`    | `string` | si       | Codice valuta (`GCC`, `FC`)              |
| `language`    | `string` | no       | Locale (`en_US`, `it_IT`). Default `en_US` |

> `user_id` e `session_token` **non vanno passati** — vengono presi automaticamente dalla sessione autenticata.

**Response (200):**

```json
{
  "url": "https://game-server.spadecasino777.com/...",
  "user_id": "abc-123-def"
}
```

**Errori:**

| Status | Body                                  | Causa                           |
| ------ | ------------------------------------- | ------------------------------- |
| 401    | `{ "message": "Authentication required..." }` | Cookie mancante / sessione scaduta |
| 404    | `{ "message": "Provider not found" }` | `provider_id` non valido        |
| 500    | `{ "message": "Internal server error" }` | Errore dal provider esterno     |

---

### 3.2 Provider List

```
GET /api/v1/providers
```

**Non richiede autenticazione.**

**Response:**

```json
{
  "providers": ["hub88", "spadegaming"]
}
```

---

### 3.3 Health Check

```
GET /health
```

**Response:**

```json
{
  "status": "healthy",
  "mode": "direct_aurora_db",
  "uptime_seconds": 3600,
  "providers": ["hub88", "spadegaming"],
  "provider_count": 2
}
```

---

## 4. Frontend Implementation

### 4.1 API Client

```ts
// lib/aggregator.ts

const BASE = '/aggregator'; // proxied via next.config.js rewrites

export interface GameUrlRequest {
  provider_id: string;
  game_code: string;
  currency: string;
  language?: string;
}

export interface GameUrlResponse {
  url: string;
  user_id: string;
}

export async function getGameUrl(params: GameUrlRequest): Promise<GameUrlResponse> {
  const res = await fetch(`${BASE}/api/v1/game/url`, {
    method: 'POST',
    credentials: 'include', // importante: invia i cookie
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: 'Unknown error' }));
    throw new Error(error.message || `HTTP ${res.status}`);
  }

  return res.json();
}

export async function getProviders(): Promise<string[]> {
  const res = await fetch(`${BASE}/api/v1/providers`, {
    credentials: 'include',
  });
  const data = await res.json();
  return data.providers;
}
```

### 4.2 Game Launcher Component

```tsx
// components/GameLauncher.tsx
'use client';

import { useState } from 'react';
import { getGameUrl } from '@/lib/aggregator';

interface Props {
  providerID: string;
  gameCode: string;
  currency: string;
}

export default function GameLauncher({ providerID, gameCode, currency }: Props) {
  const [gameUrl, setGameUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const launchGame = async () => {
    setLoading(true);
    setError(null);
    try {
      const { url } = await getGameUrl({
        provider_id: providerID,
        game_code: gameCode,
        currency,
        language: 'en_US',
      });
      setGameUrl(url);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (gameUrl) {
    return (
      <div className="w-full aspect-video relative">
        <iframe
          src={gameUrl}
          className="absolute inset-0 w-full h-full border-0 rounded-lg"
          allow="autoplay; fullscreen"
          sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
        />
        <button
          onClick={() => setGameUrl(null)}
          className="absolute top-2 right-2 bg-black/50 text-white px-3 py-1 rounded"
        >
          Chiudi
        </button>
      </div>
    );
  }

  return (
    <div>
      <button
        onClick={launchGame}
        disabled={loading}
        className="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 disabled:opacity-50"
      >
        {loading ? 'Caricamento...' : 'Gioca'}
      </button>
      {error && <p className="text-red-500 mt-2">{error}</p>}
    </div>
  );
}
```

### 4.3 Utilizzo

```tsx
<GameLauncher
  providerID="spadegaming"
  gameCode="S-FS02"
  currency="GCC"
/>
```

---

## 5. Test rapido (Console del browser)

Se sei autenticato sul sito (cookie `session_id` presente):

```js
fetch('/aggregator/api/v1/game/url', {
  method: 'POST',
  credentials: 'include',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    provider_id: 'spadegaming',
    game_code: 'S-FS02',
    currency: 'GCC',
    language: 'en_US'
  })
}).then(r => r.json()).then(console.log).catch(console.error)
```

---

## 6. Provider Callbacks (Spadegaming → Aggregator)

Spadegaming chiama l'aggregator direttamente (non passa dal frontend):

| Callback     | URL                                                    |
| ------------ | ------------------------------------------------------ |
| getBalance   | `POST https://stage.aurion.life/providers/spadegaming`  |
| transfer     | `POST https://stage.aurion.life/providers/spadegaming`  |

Questi endpoint **non richiedono** il cookie utente — sono autenticati con MD5 digest da Spadegaming.

---

## 7. Checklist Integrazione

- [ ] Aggiungere `AGGREGATOR_URL` in `.env.local`
- [ ] Configurare il reverse proxy in `next.config.js` (rewrites)
- [ ] Creare `lib/aggregator.ts` con le funzioni API
- [ ] Creare il componente `GameLauncher` con iframe
- [ ] Verificare che il cookie `session_id` venga inviato (DevTools → Network → Cookie header)
- [ ] Testare con la fetch dalla console del browser