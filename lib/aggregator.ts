/**
 * Aggregator API Client
 * 
 * Comunicates with the Sweep Orchestrator (Rust aggregator) through the Next.js reverse proxy.
 * All requests to /aggregator/* are proxied to the aggregator URL configured in AGGREGATOR_URL.
 */

const BASE = '/aggregator';

// ==================== Types ====================

export interface GameUrlRequest {
  /** Game code from the provider */
  game_code: string;
  /** Currency code ('GCC' for Gold Coins, 'FC' for Fun Coins) */
  currency: 'GCC' | 'FC' | string;
  /** Locale (e.g., 'en_US', 'it_IT'). Defaults to 'en_US' */
  language?: string;
}

export interface GameUrlResponse {
  /** The URL to load in the iframe to play the game */
  url: string;
  /** User ID associated with the session */
  user_id: string;
}

export interface ProviderListResponse {
  providers: string[];
}

export interface HealthResponse {
  status: 'healthy' | 'unhealthy';
  mode: string;
  uptime_seconds: number;
  providers: string[];
  provider_count: number;
}

export interface AggregatorError {
  message: string;
  status: number;
}

// ==================== Error Handling ====================

export class GameLaunchError extends Error {
  status: number;
  
  constructor(message: string, status: number) {
    super(message);
    this.name = 'GameLaunchError';
    this.status = status;
  }
  
  get isAuthError(): boolean {
    return this.status === 401;
  }
  
  get isBlockedError(): boolean {
    return this.status === 403;
  }
  
  get isNotFoundError(): boolean {
    return this.status === 404;
  }
}

// ==================== API Functions ====================

/**
 * Get a game URL to launch a game in an iframe
 * 
 * Requires authentication (session_id cookie must be present).
 * The cookie is automatically forwarded by the browser with `credentials: 'include'`.
 * 
 * @param params - Game launch parameters
 * @returns The game URL and user ID
 * @throws GameLaunchError if the request fails
 * 
 * @example
 * ```ts
 * const { url } = await getGameUrl({
 *   provider_id: 'spadegaming',
 *   game_code: 'S-FS02',
 *   currency: 'GCC',
 *   language: 'en_US',
 * });
 * // Use url in an iframe
 * ```
 */
export async function getGameUrl(params: GameUrlRequest): Promise<GameUrlResponse> {
  const res = await fetch(`${BASE}/api/v1/game/url`, {
    method: 'POST',
    credentials: 'include', // Important: sends session_id cookie
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: 'Unknown error' }));
    throw new GameLaunchError(
      error.message || `Failed to get game URL (HTTP ${res.status})`,
      res.status
    );
  }

  return res.json();
}

/**
 * Get the list of available game providers
 * 
 * Does not require authentication.
 * 
 * @returns Array of provider IDs
 * 
 * @example
 * ```ts
 * const providers = await getProviders();
 * // ['hub88', 'spadegaming']
 * ```
 */
export async function getProviders(): Promise<string[]> {
  const res = await fetch(`${BASE}/api/v1/providers`, {
    credentials: 'include',
  });

  if (!res.ok) {
    throw new GameLaunchError(
      `Failed to get providers (HTTP ${res.status})`,
      res.status
    );
  }

  const data: ProviderListResponse = await res.json();
  return data.providers;
}

/**
 * Check the health status of the aggregator
 * 
 * Does not require authentication.
 * 
 * @returns Health status information
 */
export async function getAggregatorHealth(): Promise<HealthResponse> {
  const res = await fetch(`${BASE}/health`, {
    credentials: 'include',
  });

  if (!res.ok) {
    throw new GameLaunchError(
      `Aggregator health check failed (HTTP ${res.status})`,
      res.status
    );
  }

  return res.json();
}

// ==================== Helper Functions ====================

/**
 * Map internal currency codes to aggregator currency codes
 */
export function mapCurrency(currency: 'GC' | 'SC' | string): string {
  switch (currency) {
    case 'GC':
      return 'GCC'; // Gold Coins
    case 'SC':
      return 'FC';  // Sweep/Fun Coins
    default:
      return currency;
  }
}

/**
 * Get browser locale for game language
 */
export function getBrowserLocale(): string {
  if (typeof navigator !== 'undefined') {
    const lang = navigator.language || 'en-US';
    // Convert browser locale (en-US) to game locale format (en_US)
    return lang.replace('-', '_');
  }
  return 'en_US';
}
