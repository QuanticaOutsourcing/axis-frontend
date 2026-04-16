import { APIClient } from 'corebridge';

export interface TrackingEvent {
  eventName: string;
  params: Record<string, unknown>;
  timestamp: string;
  userId?: string;
}

const EVENTS_ENDPOINT = 'optimove/events';
const BATCH_INTERVAL_MS = 2000;
const MAX_BATCH_SIZE = 20;

class OptimoveTrackingService {
  private static instance: OptimoveTrackingService;
  private queue: TrackingEvent[] = [];
  private flushTimer: ReturnType<typeof setTimeout> | null = null;
  private userId: string | null = null;

  private constructor() {}

  static getInstance(): OptimoveTrackingService {
    if (!OptimoveTrackingService.instance) {
      OptimoveTrackingService.instance = new OptimoveTrackingService();
    }
    return OptimoveTrackingService.instance;
  }

  setUserId(userId: string | null): void {
    this.userId = userId;
  }

  trackPageView(pageName: string, metadata?: Record<string, unknown>): void {
    this.enqueue('page_view', { page: pageName, ...metadata });
  }

  trackGameLaunch(gameId: string, provider: string, gameType: string): void {
    this.enqueue('game_launch', { gameId, provider, gameType });
  }

  trackDeposit(amount: number, currency: string, method: string): void {
    this.enqueue('deposit', { amount, currency, method });
  }

  trackRegistration(userId: string): void {
    this.enqueue('registration', { userId });
  }

  trackLogin(userId: string): void {
    this.enqueue('login', { userId });
  }

  trackLogout(): void {
    this.enqueue('logout', {});
  }

  trackPromotionView(promotionId: string, title: string): void {
    this.enqueue('promotion_view', { promotionId, title });
  }

  trackPromotionClaim(promotionId: string, title: string): void {
    this.enqueue('promotion_claim', { promotionId, title });
  }

  trackCustomEvent(eventName: string, params: Record<string, unknown>): void {
    this.enqueue(eventName, params);
  }

  private enqueue(eventName: string, params: Record<string, unknown>): void {
    const event: TrackingEvent = {
      eventName,
      params,
      timestamp: new Date().toISOString(),
      userId: this.userId || undefined,
    };

    this.queue.push(event);

    if (this.queue.length >= MAX_BATCH_SIZE) {
      this.flush();
      return;
    }

    if (!this.flushTimer) {
      this.flushTimer = setTimeout(() => this.flush(), BATCH_INTERVAL_MS);
    }
  }

  private async flush(): Promise<void> {
    if (this.flushTimer) {
      clearTimeout(this.flushTimer);
      this.flushTimer = null;
    }

    if (this.queue.length === 0) return;

    const batch = this.queue.splice(0, MAX_BATCH_SIZE);

    try {
      await APIClient.request(EVENTS_ENDPOINT, {
        method: 'POST',
        body: { events: batch },
      });
    } catch (error) {
      console.error('[OptimoveTracking] Failed to send events, re-queuing:', error);
      this.queue.unshift(...batch);
    }
  }
}

export const optimoveTracking = OptimoveTrackingService.getInstance();
