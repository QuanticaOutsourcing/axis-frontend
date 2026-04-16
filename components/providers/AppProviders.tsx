'use client';

import { ReactNode, useEffect } from 'react';
import { ThemeProvider } from '@/components/theme-provider';
import { AuthProvider } from '@/lib/auth-context';
import { ReduxProvider } from './ReduxProvider';
import { RealtimeWrapper } from './RealtimeWrapper';
import { RealtimeBridge } from '@/components/context/RealtimeBridge';
import { AggregatorBridge } from '@/components/context/AggregatorBridge';
import { ZendeskWidget } from '@/components/zendesk/ZendeskWidget';
import { SpinWheelPopupManager } from '@/components/spin-wheel';
import { PromotionPopupManager } from '@/components/promotions/PromotionPopupManager';
import { PageViewTracker } from '@/components/tracking/PageViewTracker';
import { GameLaunchTracker } from '@/components/tracking/GameLaunchTracker';
import { Toaster } from 'sonner';
import { APIClient } from 'corebridge';

interface AppProvidersProps {
  children: ReactNode;
}

// Initialize CoreBridge APIClient with the backend URL
function initializeAPIClient() {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
  APIClient.setBaseUrl(apiUrl);
  // Enable logging in development
  if (process.env.NODE_ENV === 'development') {
    APIClient.enableLogging(true);
  }
}

// Call initialization immediately on module load
if (typeof window !== 'undefined') {
  initializeAPIClient();
}

export function AppProviders({ children }: AppProvidersProps) {
  // Also initialize on mount to ensure it's set
  useEffect(() => {
    initializeAPIClient();
  }, []);

  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <ReduxProvider>
        <AuthProvider>
          <RealtimeWrapper>
            {/* RealtimeBridge syncs CoreBridge WebSocket to Redux */}
            <RealtimeBridge />
            {/* AggregatorBridge syncs Rust aggregator WS (wallet updates during gameplay) to Redux */}
            <AggregatorBridge />
            {children}
            {/* Tracking: page views and game launches to Optimove */}
            <PageViewTracker />
            <GameLaunchTracker />
            {/* Spin Wheel Popup Manager for auto-showing available spins */}
            <SpinWheelPopupManager />
            {/* Promotion Popup Manager for Optimove campaign delivery */}
            <PromotionPopupManager />
            {/* Zendesk Web Widget for customer support */}
            <ZendeskWidget />
          </RealtimeWrapper>
        </AuthProvider>
      </ReduxProvider>
      <Toaster richColors position="top-right" />
    </ThemeProvider>
  );
}
